import { NextResponse } from "next/server";
import { createExperienceSession } from "@/lib/experience-session";

export const runtime = "nodejs";

export async function POST() {
  try {
    const session = await createExperienceSession("the-unfiltered-you");
    return NextResponse.json({ ok: true, expiresAt: session.expires_at }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "We couldn't start your session. Please try again." },
      { status: 503 }
    );
  }
}
