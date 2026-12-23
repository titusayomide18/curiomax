import { NextRequest, NextResponse } from "next/server";
import {
  readJsonBody,
  RequestBodyTooLargeError
} from "@/lib/api-protection";
import {
  verifyAndRecordFlutterwavePayment,
  verifyFlutterwaveWebhookHash
} from "@/lib/flutterwave";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    if (!verifyFlutterwaveWebhookHash(request.headers.get("verif-hash"))) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }

    let event: unknown;
    try {
      event = await readJsonBody(request, 16_384);
    } catch (error) {
      if (error instanceof RequestBodyTooLargeError) {
        return NextResponse.json({ ok: false, error: "Webhook payload is too large." }, { status: 413 });
      }
      return NextResponse.json({ ok: false, error: "Invalid webhook payload." }, { status: 400 });
    }

    if (!event || typeof event !== "object") return NextResponse.json({ ok: true });
    const data = "data" in event ? (event as { data: unknown }).data : null;
    if (!data || typeof data !== "object") return NextResponse.json({ ok: true });

    const eventStatus = "status" in data ? (data as { status: unknown }).status : null;
    // Flutterwave can notify for failed payment attempts as well. Those events
    // do not grant value and should not be retried as server errors.
    if (eventStatus !== "successful") return NextResponse.json({ ok: true });

    const rawId = "id" in data ? (data as { id: unknown }).id : null;
    const reference = "tx_ref" in data ? (data as { tx_ref: unknown }).tx_ref : null;
    const transactionId = typeof rawId === "number" && Number.isSafeInteger(rawId) && rawId > 0
      ? String(rawId)
      : typeof rawId === "string" && /^[0-9]{1,20}$/.test(rawId) ? rawId : null;

    if (transactionId && typeof reference === "string" && /^cmx_[a-f0-9]{32}$/.test(reference)) {
      await verifyAndRecordFlutterwavePayment(reference, transactionId);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
