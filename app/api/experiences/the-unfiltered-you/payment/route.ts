import { NextResponse } from "next/server";
import { startFlutterwaveCheckout } from "@/lib/flutterwave";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const email = body && typeof body === "object" && "email" in body
      ? (body as { email: unknown }).email : null;
    if (typeof email !== "string" || email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return NextResponse.json({ ok: false, error: "Enter a valid email address for your payment receipt." }, { status: 400 });
    }
    const checkout = await startFlutterwaveCheckout(email.trim().toLowerCase());
    return NextResponse.json({ ok: true, ...checkout });
  } catch (error) {
    return NextResponse.json({
      ok: false,
      error: error instanceof Error ? error.message : "We couldn't start checkout. Please try again."
    }, { status: 400 });
  }
}
