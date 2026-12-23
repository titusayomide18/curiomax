import "server-only";

import { createHmac } from "node:crypto";
import { isIP } from "node:net";

type LimitRule = { limit: number; windowSeconds: number };

type LimitResult = {
  allowed: boolean;
  retry_after_seconds: number;
  current_count: number;
};

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Rate limiting is not configured.");
  return { url, key };
}

function getClientAddress(request: Request) {
  const candidates = [
    request.headers.get("x-real-ip"),
    request.headers.get("x-vercel-forwarded-for"),
    request.headers.get("x-forwarded-for")?.split(",")[0]
  ];

  const address = candidates
    .map((candidate) => candidate?.trim() ?? "")
    .find((candidate) => candidate.length <= 64 && isIP(candidate) !== 0);

  if (address) return address;
  if (process.env.NODE_ENV !== "production") return "local-development";
  throw new Error("The request source could not be identified.");
}

function bucketKey(scope: string, identity: string) {
  const { key } = getSupabaseConfig();
  return createHmac("sha256", key)
    .update(`${scope}:${identity}`)
    .digest("hex");
}

async function consumeBucket(scope: string, identity: string, rule: LimitRule) {
  const { url, key } = getSupabaseConfig();
  const response = await fetch(`${url}/rest/v1/rpc/check_rate_limit`, {
    method: "POST",
    cache: "no-store",
    headers: {
      apikey: key,
      ...(key.startsWith("sb_secret_") ? {} : { Authorization: `Bearer ${key}` }),
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      p_bucket_key: bucketKey(scope, identity),
      p_limit: rule.limit,
      p_window_seconds: rule.windowSeconds
    })
  });

  if (!response.ok) {
    await response.text();
    throw new Error("The request protection service is unavailable.");
  }

  const rows = await response.json() as LimitResult[];
  const result = rows[0];
  if (!result || typeof result.allowed !== "boolean") {
    throw new Error("The request protection service returned an invalid response.");
  }
  return result;
}

export async function enforceApiRateLimit(
  request: Request,
  options: {
    scope: string;
    ipLimit?: LimitRule;
    sessionId?: string;
    sessionLimit?: LimitRule;
  }
) {
  const checks: Promise<LimitResult>[] = [];
  if (options.ipLimit) {
    checks.push(consumeBucket(
      `${options.scope}:ip`,
      getClientAddress(request),
      options.ipLimit
    ));
  }
  if (options.sessionId && options.sessionLimit) {
    checks.push(consumeBucket(
      `${options.scope}:session`,
      options.sessionId,
      options.sessionLimit
    ));
  }

  const results = await Promise.all(checks);
  const denied = results.filter((result) => !result.allowed);
  return {
    allowed: denied.length === 0,
    retryAfterSeconds: denied.length
      ? Math.max(...denied.map((result) => result.retry_after_seconds))
      : 0
  };
}

export function rateLimitResponse(retryAfterSeconds: number) {
  return Response.json(
    { ok: false, error: "Too many requests. Please wait a moment and try again." },
    {
      status: 429,
      headers: {
        "Retry-After": String(Math.max(1, retryAfterSeconds)),
        "Cache-Control": "no-store"
      }
    }
  );
}

export class RequestBodyTooLargeError extends Error {
  constructor() {
    super("Request body is too large.");
    this.name = "RequestBodyTooLargeError";
  }
}

export async function readJsonBody(request: Request, maxBytes: number): Promise<unknown> {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > maxBytes) throw new RequestBodyTooLargeError();

  const reader = request.body?.getReader();
  if (!reader) throw new Error("A JSON request body is required.");

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        throw new RequestBodyTooLargeError();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return JSON.parse(new TextDecoder().decode(body)) as unknown;
}
