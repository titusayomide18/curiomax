import { NextResponse } from "next/server";
import {
  enforceApiRateLimit,
  rateLimitResponse,
  readJsonBody,
  RequestBodyTooLargeError
} from "@/lib/api-protection";
import { getExperienceSession } from "@/lib/experience-session";
import { CheckoutConflictError, startFlutterwaveCheckout } from "@/lib/flutterwave";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const ipLimit = await enforceApiRateLimit(request, {
      scope: "checkout",
      ipLimit: { limit: 5, windowSeconds: 900 }
    });
    if (!ipLimit.allowed) return rateLimitResponse(ipLimit.retryAfterSeconds);

    let body: unknown;
    try {
      body = await readJsonBody(request, 2_048);
    } catch (error) {
      if (error instanceof RequestBodyTooLargeError) {
        return NextResponse.json({ ok: false, error: "Request is too large." }, { status: 413 });
      }
      return NextResponse.json({ ok: false, error: "Invalid JSON request body." }, { status: 400 });
    }

    const email = body && typeof body === "object" && "email" in body
      ? (body as { email: unknown }).email : null;
    if (typeof email !== "string" || email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return NextResponse.json({ ok: false, error: "Enter a valid email address for your payment receipt." }, { status: 400 });
    }

    const session = await getExperienceSession("the-unfiltered-you");
    if (!session) {
      return NextResponse.json({ ok: false, error: "Your assessment session has expired. Please restart the experience." }, { status: 401 });
    }

    const sessionLimit = await enforceApiRateLimit(request, {
      scope: "checkout",
      sessionId: session.id,
      sessionLimit: { limit: 3, windowSeconds: 900 }
    });
    if (!sessionLimit.allowed) return rateLimitResponse(sessionLimit.retryAfterSeconds);

    const checkout = await startFlutterwaveCheckout(email.trim().toLowerCase());
    return NextResponse.json({ ok: true, ...checkout }, {
      headers: { "Cache-Control": "no-store" }
    });
  } catch (error) {
    if (error instanceof CheckoutConflictError) {
      return NextResponse.json({
        ok: false,
        error: error.message
      }, { status: 409, headers: { "Cache-Control": "no-store" } });
    }
    return NextResponse.json({
      ok: false,
      error: "We couldn't start checkout. Please check your session and try again."
    }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
