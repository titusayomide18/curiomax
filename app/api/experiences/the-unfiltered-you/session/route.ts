import { NextResponse } from "next/server";
import { enforceApiRateLimit, rateLimitResponse } from "@/lib/api-protection";
import { createExperienceSession } from "@/lib/experience-session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const limit = await enforceApiRateLimit(request, {
      scope: "session-create",
      ipLimit: { limit: 8, windowSeconds: 600 }
    });
    if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

    const session = await createExperienceSession("the-unfiltered-you");
    return NextResponse.json({ ok: true, expiresAt: session.expires_at }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "We couldn't start your session. Please try again." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
