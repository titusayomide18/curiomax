"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Sparkles } from "lucide-react";
import { calculateResult, dimensions, questions, type Dimension } from "@/products/unfiltered-you";

type Stage = "intro" | "quiz" | "result";

const dimensionOrder: Dimension[] = ["socialEnergy", "decisionStyle", "processingStyle", "adaptability"];

export default function UnfilteredYou() {
  const [stage, setStage] = useState<Stage>("intro");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const result = useMemo(() => answers.length === questions.length ? calculateResult(answers) : null, [answers]);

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

  function next() {
    if (selected === undefined) return;
    if (current === questions.length - 1) {
      setStage("result");
      return;
    }
    setCurrent((value) => value + 1);
  }

  function back() {
    if (current === 0) {
      setStage("intro");
      return;
    }
    setCurrent((value) => value - 1);
  }

  function restart() {
    setAnswers([]);
    setCurrent(0);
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
            <button className="assessment-primary" onClick={() => setStage("quiz")}>Start the experience <ArrowRight size={16} /></button>
            <div className="privacy-note">No account needed. Your answers stay in this browser for this experience.</div>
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
            <div className="question-footer">
              <button className="assessment-back" onClick={back}><ArrowLeft size={15} /> Back</button>
              <button className="assessment-primary" onClick={next} disabled={selected === undefined}>
                {current === questions.length - 1 ? "Reveal my snapshot" : "Continue"} <ArrowRight size={16} />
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
              <div className="preview-note"><strong>This is your free snapshot.</strong> A deeper personalised report is planned for the full curioMax experience. Payment and extended reports are not available yet.</div>
            </div>

            <div className="result-actions">
              <button className="assessment-back" onClick={restart}><RotateCcw size={15} /> Retake experience</button>
              <Link href="/" className="assessment-primary">Explore curioMax <ArrowRight size={16} /></Link>
            </div>
          </section>
        )}
        <footer className="assessment-disclaimer">For self-reflection and entertainment. Not a clinical or psychological assessment.</footer>
      </div>
    </main>
  );
}
