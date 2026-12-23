import { NextResponse } from "next/server";
import { enforceApiRateLimit, rateLimitResponse } from "@/lib/api-protection";
import {
  deleteExperienceSessionData,
  getExperienceSessionForDataDeletion
} from "@/lib/experience-session";
import {
  CheckoutConflictError,
  prepareSessionForDataDeletion
} from "@/lib/flutterwave";

export const runtime = "nodejs";

export async function DELETE(request: Request) {
  try {
    const ipLimit = await enforceApiRateLimit(request, {
      scope: "data-delete",
      ipLimit: { limit: 3, windowSeconds: 600 }
    });
    if (!ipLimit.allowed) return rateLimitResponse(ipLimit.retryAfterSeconds);

    const session = await getExperienceSessionForDataDeletion();
    if (session) {
      const sessionLimit = await enforceApiRateLimit(request, {
        scope: "data-delete",
        sessionId: session.id,
        sessionLimit: { limit: 2, windowSeconds: 600 }
      });
      if (!sessionLimit.allowed) return rateLimitResponse(sessionLimit.retryAfterSeconds);

      // Do not remove the session while a provider transaction is unresolved.
      // A verified payment is recorded first, then its report can be deleted.
      await prepareSessionForDataDeletion(session.id);
    }

    await deleteExperienceSessionData();
    return NextResponse.json(
      { ok: true, message: "Your assessment data and report have been deleted." },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof CheckoutConflictError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 409, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { ok: false, error: "We couldn't delete your data right now. Please try again." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
