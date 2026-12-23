import { NextRequest, NextResponse } from "next/server";
import {
  verifyAndRecordFlutterwavePayment,
  verifyFlutterwaveWebhookHash
} from "@/lib/flutterwave";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!verifyFlutterwaveWebhookHash(request.headers.get("verif-hash"))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  try {
    const event: unknown = await request.json();
    if (!event || typeof event !== "object") return NextResponse.json({ ok: true });
    const data = "data" in event ? (event as { data: unknown }).data : null;
    if (!data || typeof data !== "object") return NextResponse.json({ ok: true });
    const transactionId = "id" in data ? String((data as { id: unknown }).id) : "";
    const reference = "tx_ref" in data ? (data as { tx_ref: unknown }).tx_ref : "";
    if (transactionId && typeof reference === "string") {
      await verifyAndRecordFlutterwavePayment(reference, transactionId);
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
