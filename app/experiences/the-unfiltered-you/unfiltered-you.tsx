"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Sparkles } from "lucide-react";
import { calculateResult, dimensions, questions, type Dimension } from "@/products/unfiltered-you";
import PaidUnlock from "./paid-unlock";
import ShareSnapshot from "./share-snapshot";

type Stage = "intro" | "quiz" | "result";

const dimensionOrder: Dimension[] = ["socialEnergy", "decisionStyle", "processingStyle", "adaptability"];

export default function UnfilteredYou() {
  const [stage, setStage] = useState<Stage>("intro");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [sessionExists, setSessionExists] = useState(false);
  const [hasSavedProgress, setHasSavedProgress] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const result = useMemo(() => answers.length === questions.length ? calculateResult(answers) : null, [answers]);

  useEffect(() => {
    let active = true;
    fetch("/api/experiences/the-unfiltered-you/answers", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return null;
        return response.json() as Promise<{ answers: Record<string, number>; complete: boolean }>;
      })
      .then((saved) => {
        if (!active || !saved) return;
        const restored = questions.map((item) => saved.answers[item.id]).filter((value) => value !== undefined);
        setAnswers(restored);
        setCurrent(Math.min(restored.length, questions.length - 1));
        setSessionExists(true);
        setHasSavedProgress(restored.length > 0);
        if (saved.complete && restored.length === questions.length) setStage("result");
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => { active = false; };
  }, []);

  const question = questions[current];
  const selected = answers[current];
  const progress = stage === "result" ? 100 : stage === "intro" ? 0 : Math.round((current / questions.length) * 100);

  function choose(score: number) {
    setAnswers((previous) => {
      const next = [...previous];
      next[current] = score;
      return next;
    });
  }

  async function startExperience() {
    setError("");
    if (!sessionExists) {
      setSaving(true);
      try {
        const response = await fetch("/api/experiences/the-unfiltered-you/session", { method: "POST" });
        if (!response.ok) throw new Error("We couldn't start your session. Please try again.");
        setSessionExists(true);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to start. Please try again.");
        setSaving(false);
        return;
      }
      setSaving(false);
    }
    setStage("quiz");
  }

  async function next() {
    if (selected === undefined || saving) return;
    const nextAnswers = [...answers];
    nextAnswers[current] = selected;
    const complete = current === questions.length - 1;
    const answerMap = Object.fromEntries(
      questions.flatMap((item, index) => nextAnswers[index] === undefined ? [] : [[item.id, nextAnswers[index]]])
    );

    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/experiences/the-unfiltered-you/answers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: answerMap, complete })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "We couldn't save your answer. Please try again.");
      setAnswers(nextAnswers);
      if (complete) setStage("result");
      else setCurrent((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We couldn't save your answer. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function back() {
    if (current === 0) {
      setStage("intro");
      return;
    }
    setCurrent((value) => value - 1);
  }

  async function deleteMyData() {
    setShowDeleteConfirm(false);
    setDeleting(true);
    setError("");
    try {
      const response = await fetch("/api/experiences/the-unfiltered-you/data", {
        method: "DELETE",
        cache: "no-store"
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "We couldn't delete your data.");
      setAnswers([]);
      setCurrent(0);
      setSessionExists(false);
      setHasSavedProgress(false);
      setStage("intro");
      setError("Your assessment data and report have been deleted. Minimal payment records may be retained for financial reconciliation.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We couldn't delete your data. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  function restart() {
    setAnswers([]);
    setCurrent(0);
    setSessionExists(false);
    setHasSavedProgress(false);
    setError("");
    setStage("intro");
  }

  return (
    <main className="assessment-shell">
      <header className="container assessment-nav">
        <Link href="/" className="brand">curio<span>Max.</span></Link>
        <span className="assessment-nav-label">A LITTLE SELF-DISCOVERY</span>
        <Link href="/" className="exit-link">Exit <span aria-hidden="true">×</span></Link>
      </header>

      <div className="assessment-wrap">
        <div className="assessment-heading">
          <div className="assessment-eyebrow"><span /> THE CURIOUS SELF COLLECTION</div>
          <h1>The Unfiltered <span>You.</span></h1>
          <p>A thoughtful snapshot of how you move through conversations, choices and everyday life.</p>
        </div>

        {stage !== "intro" && (
          <div className="progress-block" aria-label={`Progress: ${progress}%`}>
            <div className="progress-meta"><span>{stage === "result" ? "YOUR SNAPSHOT" : `QUESTION ${current + 1} OF ${questions.length}`}</span><span>{progress}%</span></div>
            <div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
          </div>
        )}

        {stage === "intro" && (
          <section className="assessment-panel intro-panel">
            <div className="panel-orb"><Sparkles size={27} strokeWidth={1.4} /></div>
            <div className="panel-eyebrow">12 QUESTIONS · ABOUT 3 MINUTES</div>
            <h2>Not a test. Just a closer look.</h2>
            <p>There is no perfect answer and no score to chase. Choose what feels most like you on an ordinary day—not who you think you should be.</p>
            <div className="intro-details">
              <div><span className="detail-icon">01</span><span>Answer at your own pace</span></div>
              <div><span className="detail-icon">02</span><span>Go with your first instinct</span></div>
              <div><span className="detail-icon">03</span><span>Get a personal snapshot at the end</span></div>
            </div>
            <button className="assessment-primary" onClick={startExperience} disabled={saving || checkingSession}>
              {checkingSession ? "Checking your progress..." : saving ? "Starting..." : hasSavedProgress ? "Continue your experience" : "Start the experience"} <ArrowRight size={16} />
            </button>
            {error && <p role="status" className="privacy-note">{error}</p>}
            <div className="privacy-note">No account needed. Your anonymous session lasts up to 24 hours. Incomplete data is deleted 7 days after expiry; paid assessment data and reports are deleted after 30 days. You can request deletion at any time. <Link href="/privacy">Read our privacy policy</Link>.</div>
            <button className="assessment-back" type="button" onClick={() => setShowDeleteConfirm(true)} disabled={deleting || saving}>{deleting ? "Deleting..." : "Delete my data"}</button>
          </section>
        )}

        {stage === "quiz" && question && (
          <section className="assessment-panel question-panel">
            <div className="question-context">{question.context}</div>
            <h2>{question.prompt}</h2>
            <div className="answer-list" role="radiogroup" aria-label={question.prompt}>
              {question.options.map((option) => {
                const isSelected = selected === option.score;
                return (
                  <button
                    key={option.score}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`answer-option ${isSelected ? "selected" : ""}`}
                    onClick={() => choose(option.score)}
                  >
                    <span className="answer-indicator">{isSelected && <Check size={14} />}</span>
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
            {error && <p role="alert" className="privacy-note">{error}</p>}
            <div className="question-footer">
              <button className="assessment-back" onClick={back}><ArrowLeft size={15} /> Back</button>
              <button className="assessment-primary" onClick={next} disabled={selected === undefined || saving}>
                {saving ? "Saving..." : current === questions.length - 1 ? "Reveal my snapshot" : "Continue"} <ArrowRight size={16} />
              </button>
            </div>
          </section>
        )}

        {stage === "result" && result && (
          <section className="result-stack">
            <div className="assessment-panel result-panel">
              <div className="result-kicker"><Sparkles size={14} /> YOUR UNFILTERED SNAPSHOT</div>
              <div className="result-orb" />
              <div className="result-label">YOUR CURRENT STYLE</div>
              <h2>{result.title}</h2>
              <p className="result-subtitle">{result.subtitle}</p>
              <p className="result-summary">{result.summary}</p>
              <div className="trait-list">
                {result.strengths.map((strength) => <span key={strength}><Check size={13} /> {strength}</span>)}
              </div>
            </div>

            <div className="assessment-panel dimension-panel">
              <div className="panel-eyebrow">FOUR LENSES, ONE YOU</div>
              <h3>Your tendencies</h3>
              <p className="dimension-intro">These are directional reflections from your answers, not fixed labels or scientific measurements.</p>
              {dimensionOrder.map((dimension) => {
                const score = result.dimensions[dimension];
                const descriptor = dimensions[dimension];
                return (
                  <div className="dimension-row" key={dimension}>
                    <div className="dimension-labels"><span>{descriptor.low}</span><span>{descriptor.high}</span></div>
                    <div className="dimension-track"><div className="dimension-marker" style={{ left: `${score}%` }} /></div>
                    <p>{descriptor.description}</p>
                  </div>
                );
              })}
              <div className="watch-card"><span>ONE THING TO WATCH</span><p>{result.watchFor}</p></div>
              <div className="preview-note"><strong>This is your free snapshot.</strong> Your answers and free snapshot are saved to this anonymous session.</div>
              <PaidUnlock />
            </div>

            <ShareSnapshot />

            <div className="result-actions">
              <button className="assessment-back" onClick={restart}><RotateCcw size={15} /> Retake experience</button>
              <button className="assessment-back" type="button" onClick={() => setShowDeleteConfirm(true)} disabled={deleting}>{deleting ? "Deleting..." : "Delete my data"}</button>
              <Link href="/" className="assessment-primary">Explore curioMax <ArrowRight size={16} /></Link>
            </div>
          </section>
        )}
        {showDeleteConfirm && (
          <div className="delete-dialog-backdrop">
            <section
              className="delete-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-dialog-title"
              aria-describedby="delete-dialog-description"
            >
              <div className="delete-dialog-icon"><span aria-hidden="true">!</span></div>
              <div className="delete-dialog-eyebrow">PRIVACY CONTROL</div>
              <h2 id="delete-dialog-title">Delete your data?</h2>
              <p id="delete-dialog-description">
                This permanently deletes your saved answers, free snapshot and any paid report associated with this session. It cannot be undone.
              </p>
              <p className="delete-dialog-footnote">
                Minimal payment records may still be retained for financial reconciliation and legal obligations.
              </p>
              <div className="delete-dialog-actions">
                <button
                  className="delete-dialog-cancel"
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  autoFocus
                >
                  Keep my data
                </button>
                <button
                  className="delete-dialog-confirm"
                  type="button"
                  onClick={deleteMyData}
                  disabled={deleting}
                >
                  Delete permanently
                </button>
              </div>
            </section>
          </div>
        )}

        <footer className="assessment-disclaimer">For self-reflection and entertainment. Not a clinical or psychological assessment.</footer>
      </div>
    </main>
  );
}
