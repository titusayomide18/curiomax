import { NextRequest, NextResponse } from "next/server";
import { enforceApiRateLimit, rateLimitResponse } from "@/lib/api-protection";
import { getExperienceSession } from "@/lib/experience-session";
import { verifyFlutterwavePaymentByReference } from "@/lib/flutterwave";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const limit = await enforceApiRateLimit(request, {
      scope: "payment-callback",
      ipLimit: { limit: 10, windowSeconds: 300 }
    });
    if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payment verification is temporarily unavailable." },
      { status: 503 }
    );
  }

  const reference = request.nextUrl.searchParams.get("tx_ref");
  const destination = new URL("/experiences/the-unfiltered-you", request.url);

  if (reference && /^cmx_[a-f0-9]{32}$/.test(reference)) {
    try {
      const session = await getExperienceSession("the-unfiltered-you");
      if (!session) throw new Error("Session not found.");

      // Always verify against Flutterwave, including cancelled callbacks.
      // The provider-confirmed state controls whether a checkout can close.
      const result = await verifyFlutterwavePaymentByReference(reference, session.id);
      destination.searchParams.set("payment", result.status);
    } catch {
      destination.searchParams.set("payment", "pending");
    }
  } else {
    const status = request.nextUrl.searchParams.get("status");
    destination.searchParams.set(
      "payment",
      status === "cancelled" ? "cancelled" : "unverified"
    );
  }

  return NextResponse.redirect(destination);
}