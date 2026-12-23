import "server-only";

import { randomUUID, timingSafeEqual } from "node:crypto";
import {
  getExperienceSession,
  readExperienceResponse
} from "@/lib/experience-session";
import { experiences } from "@/products/catalog";

const PRODUCT_SLUG = "the-unfiltered-you";
const FLUTTERWAVE_API = "https://api.flutterwave.com/v3";

export class CheckoutConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CheckoutConflictError";
  }
}

type PaymentAttempt = {
  id: string;
  session_id: string | null;
  product_slug: string;
  provider_reference: string;
  provider_transaction_id: string | null;
  amount: string | number;
  currency: string;
  status: "pending" | "paid" | "failed" | "cancelled" | "expired";
  checkout_url: string | null;
  customer_email: string | null;
};

type ReportRow = {
  id: string;
  status: "pending" | "generating" | "completed" | "failed";
  content: unknown;
  payment_attempt_id: string;
};

function config() {
  const secret = process.env.FLW_SECRET_KEY;
  const webhookHash = process.env.FLW_SECRET_HASH;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  if (!secret || !webhookHash || !appUrl) throw new Error("Flutterwave is not configured.");
  return { secret, webhookHash, appUrl };
}

async function db<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Database is not configured.");
  const response = await fetch(`${url.replace(/\/$/, "")}/rest/v1/${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      apikey: key,
      ...(key.startsWith("sb_secret_") ? {} : { Authorization: `Bearer ${key}` }),
      "Content-Type": "application/json",
      ...init.headers
    }
  });
  const body = await response.text();
  if (!response.ok) {
    console.error("Payment database request failed", response.status);
    throw new Error("Payment storage is temporarily unavailable.");
  }
  return body ? JSON.parse(body) as T : undefined as T;
}

async function disableFlutterwavePaymentLink(link: string) {
  const { secret } = config();
  const response = await fetch(`${FLUTTERWAVE_API}/payments/link/disable`, {
    method: "POST",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ link }),
    signal: AbortSignal.timeout(25_000)
  });
  const payload = await response.json() as {
    status?: string;
    message?: string;
    data?: boolean | null;
  };

  if (response.ok && payload.status === "success" && payload.data === true) return;
  // Flutterwave returns 400 when a link is already inactive. That is the
  // desired terminal state, so treat it as successfully disabled.
  if (/currently inactive/i.test(payload.message ?? "")) return;
  throw new Error("The previous checkout link could not be confirmed closed.");
}

async function flutterwave<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { secret } = config();
  const response = await fetch(`${FLUTTERWAVE_API}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
      ...init.headers
    },
    signal: AbortSignal.timeout(25_000)
  });
  const payload = await response.json() as { status?: string; message?: string; data?: T };
  if (!response.ok || payload.status !== "success" || payload.data === undefined) {
    console.error("Flutterwave API request failed", response.status);
    throw new Error("The payment provider is temporarily unavailable. Please try again.");
  }
  return payload.data;
}

export async function startFlutterwaveCheckout(email: string) {
  const session = await getExperienceSession(PRODUCT_SLUG);
  if (!session) throw new Error("Your assessment session has expired. Please restart the experience.");
  const saved = await readExperienceResponse(session.id);
  if (!saved?.is_complete || !saved.answers) throw new Error("Complete the assessment before checkout.");

  const product = experiences.find((item) => item.slug === PRODUCT_SLUG);
  if (!product) throw new Error("This experience is unavailable.");
  const { appUrl } = config();

  const paidReport = await readPaidReport(session.id);
  if (paidReport) {
    throw new CheckoutConflictError("Your report is already unlocked. Refresh the page to view it.");
  }

  const paidAttempts = await db<PaymentAttempt[]>(
    `payment_attempts?session_id=eq.${session.id}&product_slug=eq.${PRODUCT_SLUG}&status=eq.paid&select=id&limit=1`
  );
  if (paidAttempts.length) {
    throw new CheckoutConflictError("A payment is already confirmed for this session. Refresh the page to view your report.");
  }

  const existing = await db<PaymentAttempt[]>(
    `payment_attempts?session_id=eq.${session.id}&product_slug=eq.${PRODUCT_SLUG}&status=eq.pending&select=*&order=created_at.desc&limit=1`
  );
  if (existing[0]?.checkout_url) {
    return { checkoutUrl: existing[0].checkout_url, reference: existing[0].provider_reference };
  }
  if (existing[0]) {
    // The previous create-link request may have timed out after Flutterwave
    // accepted it. Reconcile the same reference; never create a replacement
    // merely because our database does not yet contain the hosted URL.
    try {
      const reconciliation = await verifyFlutterwavePaymentByReference(
        existing[0].provider_reference,
        session.id
      );
      if (reconciliation.status === "verified") {
        throw new CheckoutConflictError("Your payment is already confirmed. Refresh the page to view your report.");
      }
      if (reconciliation.status === "pending") {
        throw new CheckoutConflictError("Your checkout is still being confirmed. Please wait and try again shortly.");
      }
      // Explicit provider failure/cancellation has been confirmed and the
      // attempt is now closed. A fresh attempt may be created below.
    } catch (error) {
      const remaining = await db<PaymentAttempt[]>(
        `payment_attempts?id=eq.${existing[0].id}&status=eq.pending&select=id&limit=1`
      ).catch(() => [existing[0]]);
      if (remaining.length) {
        if (error instanceof Error && error.message.includes("already confirmed")) throw error;
        throw new CheckoutConflictError("Your previous checkout is still being confirmed. Please wait before trying again.");
      }
    }
  }

  const reconciledReport = await readPaidReport(session.id);
  if (reconciledReport) {
    throw new CheckoutConflictError("Your payment is already confirmed. Refresh the page to view your report.");
  }
  const reconciledPaidAttempts = await db<PaymentAttempt[]>(
    `payment_attempts?session_id=eq.${session.id}&product_slug=eq.${PRODUCT_SLUG}&status=eq.paid&select=id&limit=1`
  );
  if (reconciledPaidAttempts.length) {
    throw new CheckoutConflictError("A payment is already confirmed for this session. Refresh the page to view your report.");
  }

  const reference = `cmx_${randomUUID().replace(/-/g, "")}`;
  const attempts = await db<PaymentAttempt[]>("payment_attempts", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      session_id: session.id,
      product_slug: PRODUCT_SLUG,
      provider: "flutterwave",
      provider_reference: reference,
      amount: product.price,
      currency: product.currency,
      status: "pending",
      customer_email: email
    })
  });
  const attempt = attempts[0];
  if (!attempt) throw new Error("Unable to create a payment attempt.");

  try {
    const checkout = await flutterwave<{ link: string }>("/payments", {
      method: "POST",
      body: JSON.stringify({
        tx_ref: reference,
        amount: product.price,
        currency: product.currency,
        redirect_url: `${appUrl}/api/experiences/the-unfiltered-you/payment/callback`,
        customer: { email },
        customizations: {
          title: "curioMax — The Unfiltered You",
          description: "Your personalised self-reflection report"
        },
        meta: { product_slug: PRODUCT_SLUG, payment_attempt_id: attempt.id },
        configurations: {
          session_duration: 30,
          max_retry_attempt: 3
        }
      })
    });
    await db("payment_attempts?id=eq." + attempt.id, {
      method: "PATCH",
      body: JSON.stringify({ checkout_url: checkout.link, updated_at: new Date().toISOString() })
    });
    return { checkoutUrl: checkout.link, reference };
  } catch (error) {
    // A timeout or lost response is ambiguous: Flutterwave may have created
    // the hosted checkout. Keep this attempt pending so a retry cannot create
    // a second reference/charge. Reconcile it by tx_ref before replacing it.
    console.error("Flutterwave checkout creation did not complete");
    throw error;
  }
}

export function verifyFlutterwaveWebhookHash(received: string | null) {
  const { webhookHash } = config();
  if (!received) return false;
  const a = Buffer.from(received);
  const b = Buffer.from(webhookHash);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function verifyFlutterwavePaymentByReference(reference: string, expectedSessionId?: string) {
  const attempts = await db<PaymentAttempt[]>(
    `payment_attempts?provider_reference=eq.${encodeURIComponent(reference)}&select=id,session_id,status&limit=1`
  );
  const attempt = attempts[0];
  if (!attempt) throw new Error("Payment reference not found.");
  if (expectedSessionId && attempt.session_id !== expectedSessionId) {
    throw new Error("Payment does not belong to this session.");
  }

  const result = await flutterwave<{
    id: number;
    tx_ref: string;
    status: string;
  }>(`/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`);

  if (result.tx_ref !== reference) {
    throw new Error("The payment reference did not match.");
  }

  if (result.status !== "successful") {
    if (result.status === "cancelled" || result.status === "failed") {
      const fullAttempt = await db<PaymentAttempt[]>(
        `payment_attempts?provider_reference=eq.${encodeURIComponent(reference)}&session_id=eq.${encodeURIComponent(attempt.session_id)}&select=*&limit=1`
      );
      const checkoutUrl = fullAttempt[0]?.checkout_url;
      if (checkoutUrl) {
        // Do not permit a replacement checkout until the previous hosted link
        // has been explicitly disabled at the provider.
        await disableFlutterwavePaymentLink(checkoutUrl);
      }
      await db(
        `payment_attempts?provider_reference=eq.${encodeURIComponent(reference)}&session_id=eq.${encodeURIComponent(attempt.session_id)}&status=eq.pending`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: result.status === "cancelled" ? "cancelled" : "failed",
            updated_at: new Date().toISOString()
          })
        }
      );
      return { status: result.status as "cancelled" | "failed" };
    }
    return { status: "pending" as const };
  }

  await verifyAndRecordFlutterwavePayment(reference, String(result.id), expectedSessionId);
  return { status: "verified" as const };
}

export async function verifyAndRecordFlutterwavePayment(reference: string, transactionId: string, expectedSessionId?: string) {
  const rows = await db<PaymentAttempt[]>(
    `payment_attempts?provider_reference=eq.${encodeURIComponent(reference)}&select=*&limit=1`
  );
  const attempt = rows[0];
  if (!attempt) throw new Error("Payment reference not found.");
  if (expectedSessionId && attempt.session_id !== expectedSessionId) throw new Error("Payment does not belong to this session.");

  if (attempt.status === "paid") {
    // A customer may have deleted the assessment after payment. Keep the
    // financial record, but never recreate report data for a deleted session.
    if (attempt.session_id) await ensurePaidReportEntitlement(attempt.id);
    return attempt;
  }

  const transaction = await flutterwave<{
    id: number;
    tx_ref: string;
    status: string;
    amount: number;
    currency: string;
  }>(`/transactions/${encodeURIComponent(transactionId)}/verify`);

  if (
    String(transaction.id) !== String(transactionId) ||
    transaction.tx_ref !== attempt.provider_reference ||
    transaction.status !== "successful" ||
    transaction.currency !== attempt.currency ||
    Number(transaction.amount) < Number(attempt.amount)
  ) {
    throw new Error("The payment could not be verified.");
  }

  const updated = await db<PaymentAttempt[]>(
    `payment_attempts?id=eq.${attempt.id}&status=in.(pending,failed,cancelled,expired)`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        status: "paid",
        provider_transaction_id: String(transaction.id),
        verified_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
    }
  );

  const confirmed = updated[0] ?? (await db<PaymentAttempt[]>(
    `payment_attempts?id=eq.${attempt.id}&status=eq.paid&select=*&limit=1`
  ))[0];

  if (!confirmed || confirmed.status !== "paid") {
    throw new Error("The verified payment could not be recorded.");
  }

  await ensurePaidReportEntitlement(attempt.id);
  return confirmed;
}

async function ensurePaidReportEntitlement(paymentAttemptId: string) {
  const rows = await db<Array<{ id: string; session_id: string; payment_attempt_id: string; status: string }>>(
    "rpc/ensure_paid_report_entitlement",
    {
      method: "POST",
      body: JSON.stringify({ p_payment_attempt_id: paymentAttemptId })
    }
  );
  if (!rows[0]) throw new Error("Paid report entitlement could not be confirmed.");
  return rows[0];
}

export async function readPaidReport(sessionId: string) {
  const rows = await db<ReportRow[]>(
    `paid_reports?session_id=eq.${sessionId}&select=id,status,content,payment_attempt_id&limit=1`
  );
  return rows[0] ?? null;
}

export async function claimReportGeneration(reportId: string) {
  const staleBefore = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  const rows = await db<Array<ReportRow & { generation_attempts: number }>>(
    "rpc/claim_paid_report_generation",
    {
      method: "POST",
      body: JSON.stringify({ p_report_id: reportId, p_stale_before: staleBefore })
    }
  );
  return rows[0] ?? null;
}

export async function finishPaidReport(reportId: string, generationAttempt: number, content: unknown) {
  const rows = await db<Array<{ id: string }>>(
    `paid_reports?id=eq.${reportId}&status=eq.generating&generation_attempts=eq.${generationAttempt}&select=id`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        status: "completed",
        content,
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        last_error_code: null
      })
    }
  );
  if (!rows[0]) throw new Error("This report-generation attempt is no longer current.");
}

export async function failPaidReport(reportId: string, generationAttempt: number) {
  await db(
    `paid_reports?id=eq.${reportId}&status=eq.generating&generation_attempts=eq.${generationAttempt}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        status: "failed",
        last_error_code: "generation_failed",
        updated_at: new Date().toISOString()
      })
    }
  );
}

export async function getPaidReportAnswers(sessionId: string) {
  const rows = await db<Array<{ answers: Record<string, number>; is_complete: boolean }>>(
    `experience_responses?session_id=eq.${sessionId}&select=answers,is_complete&limit=1`
  );
  return rows[0] ?? null;
}


export async function prepareSessionForDataDeletion(sessionId: string) {
  const pending = await db<Array<{
    id: string;
    provider_reference: string;
    checkout_url: string | null;
  }>>(
    `payment_attempts?session_id=eq.${encodeURIComponent(sessionId)}&status=eq.pending&select=id,provider_reference,checkout_url&limit=10`
  );

  for (const attempt of pending) {
    const firstCheck = await verifyFlutterwavePaymentByReference(
      attempt.provider_reference,
      sessionId
    );

    if (firstCheck.status === "verified" ||
      firstCheck.status === "failed" ||
      firstCheck.status === "cancelled") continue;

    if (!attempt.checkout_url) {
      throw new CheckoutConflictError(
        "A checkout is still being reconciled. Please wait a little and try deleting your data again."
      );
    }

    // Close the hosted link before allowing deletion. Re-verify after closure
    // to catch a payment that completed while the checkout was being closed.
    await disableFlutterwavePaymentLink(attempt.checkout_url);
    const finalCheck = await verifyFlutterwavePaymentByReference(
      attempt.provider_reference,
      sessionId
    );

    if (finalCheck.status === "pending") {
      throw new CheckoutConflictError(
        "A payment is still processing. Your data has not been deleted; please try again shortly."
      );
    }
  }
}

export async function markFlutterwavePaymentCancelled(reference: string, sessionId: string) {
  await db(
    `payment_attempts?provider_reference=eq.${encodeURIComponent(reference)}&session_id=eq.${encodeURIComponent(sessionId)}&status=eq.pending`,
    {
      method: "PATCH",
      body: JSON.stringify({ status: "cancelled", updated_at: new Date().toISOString() })
    }
  );
}
