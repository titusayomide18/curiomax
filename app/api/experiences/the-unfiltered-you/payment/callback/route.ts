import { NextRequest, NextResponse } from "next/server";
import { getExperienceSession } from "@/lib/experience-session";
import {
  markFlutterwavePaymentCancelled,
  verifyFlutterwavePaymentByReference
} from "@/lib/flutterwave";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const status = request.nextUrl.searchParams.get("status");
  const reference = request.nextUrl.searchParams.get("tx_ref");
  const destination = new URL("/experiences/the-unfiltered-you", request.url);

  console.info("Flutterwave callback received", {
    status,
    hasReference: Boolean(reference),
    hasTransactionId: Boolean(request.nextUrl.searchParams.get("transaction_id"))
  });

  if (reference && status !== "cancelled") {
    try {
      const session = await getExperienceSession("the-unfiltered-you");
      if (!session) throw new Error("Session not found.");
      const result = await verifyFlutterwavePaymentByReference(reference, session.id);
      destination.searchParams.set("payment", result.status);
    } catch (error) {
      console.error("Flutterwave callback verification failed", error);
      destination.searchParams.set("payment", "pending");
    }
  } else {
    if (status === "cancelled" && reference) {
      await markFlutterwavePaymentCancelled(reference).catch(() => undefined);
    }
    destination.searchParams.set("payment", status === "cancelled" ? "cancelled" : "unverified");
  }

  return NextResponse.redirect(destination);
}
