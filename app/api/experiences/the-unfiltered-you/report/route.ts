import { NextResponse } from "next/server";
import { getExperienceSession } from "@/lib/experience-session";
import { generateUnfilteredYouPaidReport } from "@/lib/unfiltered-you-report";
import {
  claimReportGeneration,
  failPaidReport,
  finishPaidReport,
  getPaidReportAnswers,
  readPaidReport
} from "@/lib/flutterwave";

export const runtime = "nodejs";

export async function GET() {
  try {
    const session = await getExperienceSession("the-unfiltered-you");
    if (!session) return NextResponse.json({ ok: false, error: "Session expired." }, { status: 401 });
    const report = await readPaidReport(session.id);
    if (!report) return NextResponse.json({ ok: false, status: "unpaid" }, { status: 404 });
    return NextResponse.json({ ok: true, status: report.status, report: report.status === "completed" ? report.content : null });
  } catch {
    return NextResponse.json({ ok: false, error: "Unable to load your report." }, { status: 503 });
  }
}

export async function POST() {
  try {
    const session = await getExperienceSession("the-unfiltered-you");
    if (!session) return NextResponse.json({ ok: false, error: "Session expired." }, { status: 401 });
    const report = await readPaidReport(session.id);
    if (!report) return NextResponse.json({ ok: false, error: "No verified purchase was found." }, { status: 402 });
    if (report.status === "completed") return NextResponse.json({ ok: true, status: "completed", report: report.content });
    const claimed = await claimReportGeneration(report.id);
    if (!claimed) {
      const current = await readPaidReport(session.id);
      return NextResponse.json({ ok: true, status: current?.status ?? "pending" });
    }

    try {
      const saved = await getPaidReportAnswers(session.id);
      if (!saved?.is_complete) throw new Error("Completed assessment answers are unavailable.");
      const content = await generateUnfilteredYouPaidReport(saved.answers);
      await finishPaidReport(report.id, claimed.generation_attempts, content);
      return NextResponse.json({ ok: true, status: "completed", report: content });
    } catch {
      await failPaidReport(report.id, claimed.generation_attempts);
      return NextResponse.json({ ok: false, status: "failed", error: "Your purchase is safe. We couldn't prepare the report yet; try again." }, { status: 503 });
    }
  } catch {
    return NextResponse.json({ ok: false, error: "Unable to prepare your report." }, { status: 503 });
  }
}
