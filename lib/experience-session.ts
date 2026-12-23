import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "cmx_experience_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24;

type SessionRow = {
  id: string;
  product_slug: string;
  status: "active" | "revoked";
  expires_at: string;
};

function getConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase server environment is not configured.");
  }

  return { url: url.replace(/\/$/, ""), key };
}

async function supabaseRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { url, key } = getConfig();
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      apikey: key,
      ...(key.startsWith("sb_secret_") ? {} : { Authorization: `Bearer ${key}` }),
      "Content-Type": "application/json",
      ...init.headers
    }
  });

  if (!response.ok) {
    await response.text();
    console.error("Supabase request failed", response.status);
    throw new Error("The session service is temporarily unavailable.");
  }

  const responseBody = await response.text();
  if (!responseBody) return undefined as T;

  try {
    return JSON.parse(responseBody) as T;
  } catch {
    console.error("Supabase returned an invalid JSON response", response.status);
    throw new Error("The session service returned an invalid response.");
  }
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createExperienceSession(productSlug: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();
  const tokenHash = hashToken(token);

  const rows = await supabaseRequest<SessionRow[]>("experience_sessions", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      token_hash: `\\x${tokenHash}`,
      product_slug: productSlug,
      expires_at: expiresAt
    })
  });

  const session = rows[0];
  if (!session) throw new Error("Unable to create an anonymous session.");

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS
  });

  return session;
}

export async function getExperienceSession(productSlug: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const tokenHash = hashToken(token);
  const rows = await supabaseRequest<SessionRow[]>(
    `experience_sessions?token_hash=eq.${encodeURIComponent("\\x" + tokenHash)}&product_slug=eq.${encodeURIComponent(productSlug)}&status=eq.active&expires_at=gt.${encodeURIComponent(new Date().toISOString())}&select=id,product_slug,status,expires_at&limit=1`
  );

  return rows[0] ?? null;
}

export async function getExperienceSessionForDataDeletion() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const tokenHash = hashToken(token);
  const rows = await supabaseRequest<SessionRow[]>(
    `experience_sessions?token_hash=eq.${encodeURIComponent("\\x" + tokenHash)}&product_slug=eq.the-unfiltered-you&status=in.(active,revoked)&select=id,product_slug,status,expires_at&limit=1`
  );
  return rows[0] ?? null;
}

export async function deleteExperienceSessionData() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    cookieStore.delete(COOKIE_NAME);
    return { deleted: false };
  }

  const tokenHash = hashToken(token);
  const sessions = await supabaseRequest<SessionRow[]>(
    `experience_sessions?token_hash=eq.${encodeURIComponent("\\x" + tokenHash)}&product_slug=eq.the-unfiltered-you&status=in.(active,revoked)&select=id&limit=1`
  );
  const session = sessions[0];

  if (!session) {
    cookieStore.delete(COOKIE_NAME);
    return { deleted: false };
  }

  const paidAttempts = await supabaseRequest<Array<{ id: string }>>(
    `payment_attempts?session_id=eq.${encodeURIComponent(session.id)}&status=eq.paid&select=id`
  );

  await supabaseRequest(
    `experience_sessions?id=eq.${encodeURIComponent(session.id)}`,
    { method: "DELETE" }
  );

  // The payment attempt is retained for financial reconciliation, but its
  // session association and customer-facing checkout metadata are removed.
  if (paidAttempts.length) {
    const ids = paidAttempts.map((attempt) => attempt.id).join(",");
    await supabaseRequest(
      `payment_attempts?id=in.(${ids})`,
      {
        method: "PATCH",
        body: JSON.stringify({
          customer_email: null,
          checkout_url: null,
          updated_at: new Date().toISOString()
        })
      }
    );
  }

  cookieStore.delete(COOKIE_NAME);
  return { deleted: true };
}

export async function readExperienceResponse(sessionId: string) {
  const rows = await supabaseRequest<Array<{
    answers: Record<string, number>;
    is_complete: boolean;
    deterministic_result: unknown;
  }>>(
    `experience_responses?session_id=eq.${encodeURIComponent(sessionId)}&select=answers,is_complete,deterministic_result&limit=1`
  );
  return rows[0] ?? null;
}

export async function saveExperienceResponse(input: {
  sessionId: string;
  productSlug: string;
  answers: Record<string, number>;
  result: unknown | null;
  complete: boolean;
}) {
  await supabaseRequest("experience_responses?on_conflict=session_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      session_id: input.sessionId,
      product_slug: input.productSlug,
      schema_version: "1.0",
      answers: input.answers,
      deterministic_result: input.result,
      is_complete: input.complete,
      completed_at: input.complete ? new Date().toISOString() : null,
      updated_at: new Date().toISOString()
    })
  });
}
