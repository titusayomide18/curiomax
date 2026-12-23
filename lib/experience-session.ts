import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "cmx_experience_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24;
const SESSION_COOKIE_TTL_SECONDS = 60 * 60 * 24 * 31;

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
    maxAge: SESSION_COOKIE_TTL_SECONDS
  });

  return session;
}

export async function getExperienceSession(productSlug: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const tokenHash = hashToken(token);
  const rows = await supabaseRequest<SessionRow[]>(
    `experience_sessions?token_hash=eq.${encodeURIComponent("\\x" + tokenHash)}&product_slug=eq.${encodeURIComponent(productSlug)}&status=eq.active&select=id,product_slug,status,expires_at&limit=1`
  );
  const session = rows[0];
  if (!session) return null;

  const now = Date.now();
  if (new Date(session.expires_at).getTime() > now) return session;

  // Free sessions expire after 24 hours. A verified purchaser can continue
  // accessing the report for 30 days after payment without extending unpaid
  // sessions or allowing a client-supplied session ID to authorize access.
  const paidAttempts = await supabaseRequest<Array<{ verified_at: string }>>(
    `payment_attempts?session_id=eq.${encodeURIComponent(session.id)}&status=eq.paid&select=verified_at&order=verified_at.desc&limit=1`
  );
  const verifiedAt = paidAttempts[0]?.verified_at;
  if (!verifiedAt) return null;

  const paidExpiry = new Date(new Date(verifiedAt).getTime() + 30 * 24 * 60 * 60 * 1000);
  if (paidExpiry.getTime() <= now) return null;

  const updated = await supabaseRequest<SessionRow[]>(
    `experience_sessions?id=eq.${encodeURIComponent(session.id)}&status=eq.active`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ expires_at: paidExpiry.toISOString() })
    }
  );
  return updated[0] ?? { ...session, expires_at: paidExpiry.toISOString() };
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

  // One database transaction removes the session, cascaded assessment/report
  // data, and customer-facing metadata while retaining the paid transaction.
  await supabaseRequest<boolean>("rpc/delete_experience_session_data", {
    method: "POST",
    body: JSON.stringify({ p_session_id: session.id })
  });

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
