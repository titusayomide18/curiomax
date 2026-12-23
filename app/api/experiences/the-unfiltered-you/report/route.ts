import { NextResponse } from "next/server";
import { enforceApiRateLimit, rateLimitResponse } from "@/lib/api-protection";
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

export async function GET(request: Request) {
  try {
    const ipLimit = await enforceApiRateLimit(request, {
      scope: "report-read",
      ipLimit: { limit: 60, windowSeconds: 60 }
    });
    if (!ipLimit.allowed) return rateLimitResponse(ipLimit.retryAfterSeconds);

    const session = await getExperienceSession("the-unfiltered-you");
    if (!session) return NextResponse.json({ ok: false, error: "Session expired." }, { status: 401 });

    const sessionLimit = await enforceApiRateLimit(request, {
      scope: "report-read",
      sessionId: session.id,
      sessionLimit: { limit: 30, windowSeconds: 60 }
    });
    if (!sessionLimit.allowed) return rateLimitResponse(sessionLimit.retryAfterSeconds);

    const report = await readPaidReport(session.id);
    if (!report) return NextResponse.json({ ok: false, status: "unpaid" }, { status: 404 });
    return NextResponse.json({
      ok: true,
      status: report.status,
      report: report.status === "completed" ? report.content : null
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ ok: false, error: "Unable to load your report." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const ipLimit = await enforceApiRateLimit(request, {
      scope: "report-generate",
      ipLimit: { limit: 10, windowSeconds: 600 }
    });
    if (!ipLimit.allowed) return rateLimitResponse(ipLimit.retryAfterSeconds);

    const session = await getExperienceSession("the-unfiltered-you");
    if (!session) return NextResponse.json({ ok: false, error: "Session expired." }, { status: 401 });

    const sessionLimit = await enforceApiRateLimit(request, {
      scope: "report-generate",
      sessionId: session.id,
      sessionLimit: { limit: 5, windowSeconds: 600 }
    });
    if (!sessionLimit.allowed) return rateLimitResponse(sessionLimit.retryAfterSeconds);

    const report = await readPaidReport(session.id);
    if (!report) return NextResponse.json({ ok: false, error: "No verified purchase was found." }, { status: 402 });
    if (report.status === "completed") {
      return NextResponse.json({ ok: true, status: "completed", report: report.content }, {
        headers: { "Cache-Control": "no-store" }
      });
    }

    const claimed = await claimReportGeneration(report.id);
    if (!claimed) {
      const current = await readPaidReport(session.id);
      return NextResponse.json({ ok: true, status: current?.status ?? "pending" }, {
        headers: { "Cache-Control": "no-store" }
      });
    }

    try {
      const saved = await getPaidReportAnswers(session.id);
      if (!saved?.is_complete) throw new Error("Completed assessment answers are unavailable.");
      const content = await generateUnfilteredYouPaidReport(saved.answers);
      await finishPaidReport(report.id, claimed.generation_attempts, content);
      return NextResponse.json({ ok: true, status: "completed", report: content }, {
        headers: { "Cache-Control": "no-store" }
      });
    } catch {
      await failPaidReport(report.id, claimed.generation_attempts);
      return NextResponse.json({
        ok: false,
        status: "failed",
        error: "Your purchase is safe. We couldn't prepare the report yet; try again."
      }, { status: 503 });
    }
  } catch {
    return NextResponse.json({ ok: false, error: "Unable to prepare your report." }, { status: 503 });
  }
}
