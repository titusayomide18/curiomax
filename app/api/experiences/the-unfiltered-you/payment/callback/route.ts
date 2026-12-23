import { NextRequest, NextResponse } from "next/server";
import { getExperienceSession } from "@/lib/experience-session";
import { markFlutterwavePaymentCancelled, verifyAndRecordFlutterwavePayment } from "@/lib/flutterwave";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const status = request.nextUrl.searchParams.get("status");
  const reference = request.nextUrl.searchParams.get("tx_ref");
  const transactionId = request.nextUrl.searchParams.get("transaction_id");
  const destination = new URL("/experiences/the-unfiltered-you", request.url);

  if (status === "successful" && reference && transactionId) {
    try {
      const session = await getExperienceSession("the-unfiltered-you");
      if (!session) throw new Error("Session not found.");
      await verifyAndRecordFlutterwavePayment(reference, transactionId, session.id);
      destination.searchParams.set("payment", "verified");
    } catch {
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
