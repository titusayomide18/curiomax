import { NextResponse } from "next/server";
import {
  getExperienceSession,
  readExperienceResponse,
  saveExperienceResponse
} from "@/lib/experience-session";
import { calculateResult, questions } from "@/products/unfiltered-you";

export const runtime = "nodejs";

const PRODUCT_SLUG = "the-unfiltered-you";
const QUESTION_IDS = new Set(questions.map((question) => question.id));

export async function GET() {
  try {
    const session = await getExperienceSession(PRODUCT_SLUG);
    if (!session) {
      return NextResponse.json({ ok: false, error: "No active session." }, { status: 404 });
    }

    const response = await readExperienceResponse(session.id);
    return NextResponse.json({
      ok: true,
      answers: response?.answers ?? {},
      complete: response?.is_complete ?? false
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Unable to load saved answers." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getExperienceSession(PRODUCT_SLUG);
    if (!session) {
      return NextResponse.json({ ok: false, error: "Your session has expired. Please restart." }, { status: 401 });
    }

    const contentLength = Number(request.headers.get("content-length") ?? "0");
    if (contentLength > 8_000) {
      return NextResponse.json({ ok: false, error: "Request is too large." }, { status: 413 });
    }

    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || !("answers" in body)) {
      return NextResponse.json({ ok: false, error: "Invalid answer payload." }, { status: 400 });
    }

    const rawAnswers = (body as { answers: unknown }).answers;
    const complete = (body as { complete?: unknown }).complete === true;

    if (!rawAnswers || typeof rawAnswers !== "object" || Array.isArray(rawAnswers)) {
      return NextResponse.json({ ok: false, error: "Answers must be an object." }, { status: 400 });
    }

    const entries = Object.entries(rawAnswers as Record<string, unknown>);
    if (entries.length > questions.length || entries.some(([id, score]) =>
      !QUESTION_IDS.has(id) || !Number.isInteger(score) || (score as number) < 0 || (score as number) > 3
    )) {
      return NextResponse.json({ ok: false, error: "One or more answers are invalid." }, { status: 400 });
    }

    const answers = Object.fromEntries(entries) as Record<string, number>;
    const orderedAnswers = questions.map((question) => answers[question.id]);
    const isComplete = complete && entries.length === questions.length &&
      orderedAnswers.every((score) => Number.isInteger(score) && score >= 0 && score <= 3);

    if (complete && !isComplete) {
      return NextResponse.json({ ok: false, error: "Please answer every question before continuing." }, { status: 400 });
    }

    const result = isComplete ? calculateResult(orderedAnswers) : null;
    await saveExperienceResponse({
      sessionId: session.id,
      productSlug: PRODUCT_SLUG,
      answers,
      result,
      complete: isComplete
    });

    return NextResponse.json({ ok: true, complete: isComplete });
  } catch {
    return NextResponse.json({ ok: false, error: "We couldn't save your answers. Please try again." }, { status: 503 });
  }
}
