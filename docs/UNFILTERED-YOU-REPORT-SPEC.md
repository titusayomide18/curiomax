# The Unfiltered You — Paid Report Specification

**Status:** Implementation baseline; pricing and retention decisions remain open  
**Milestone:** 3A — paid deliverable definition  
**Product slug:** `the-unfiltered-you`

## 1. Product promise

The paid report turns the free snapshot into a more useful, readable interpretation of the customer's own 12 answers. It should help someone recognise patterns in how they communicate, make decisions, process experiences and respond to structure or change.

It is a reflective entertainment product, not a psychological test, diagnosis, personality inventory or scientifically validated measurement. Scores are directional indicators derived from this questionnaire only.

**The paid value is specificity and practical application**, not a longer version of the same archetype description.

## 2. Free versus paid

The free result remains the immediate payoff:
- One of the four deterministic archetypes.
- Short summary and subtitle.
- Three strengths.
- Four directional dimension indicators.
- One watch-out reflection.

The paid report adds, presented in a concise summary-first layout:
- Interpretation of the customer's combined answer pattern across all four dimensions.
- Communication preferences and possible misunderstandings.
- Decision-making tendencies and trade-offs.
- Contextual strengths and potential friction points.
- A practical personal playbook.
- A concise identity card suitable for saving or sharing.

The paid report must not simply repeat the free summary with extra adjectives.

## 3. Report structure

Target: approximately **400–550 words** across all sections, excluding labels. The first screen should communicate the main takeaway and four practical actions; supporting interpretation should be progressively disclosed in expandable sections. The generated report should be useful and skimmable, not padded to hit a word count.

### A. Your Core Pattern
Explain the customer's overall pattern using the deterministic archetype and all four dimension scores. Describe how dimensions may reinforce or balance one another. Avoid treating any one score as a complete description of the person.

### B. How You Communicate
Describe answer-supported tendencies around entering conversations, listening/expressing, processing aloud or privately, and handling disagreement. Include:
- What may help the person communicate clearly.
- What another person could potentially misunderstand.
- One practical adjustment they can try.

Do not claim to know how the customer behaves in situations the questionnaire did not cover.

### C. How You Make Decisions
Interpret the principle-led/people-aware and planful/spontaneous dimensions alongside the other scores. Describe likely decision-making preferences as possibilities, not facts. Include one useful balancing question the customer can ask themselves before an important decision.

### D. Your Strengths in Practice
Select and explain three strengths grounded in the answer pattern and deterministic result. For each:
- Give a short, everyday example framed as an illustration, not a claim that it happened.
- Explain when the strength is useful.
- Mention how it could be overused, where appropriate.

### E. Friction Points to Watch
Offer two or three balanced, non-shaming potential blind spots. Each must connect to a dimension or answer pattern. Phrase them as things to notice, not flaws, diagnoses or predictions. Include a constructive counter-move for each.

### F. Your Personal Playbook
Give four concise, actionable suggestions:
1. One for communicating with others.
2. One for handling disagreement or relationships.
3. One for making decisions.
4. One for managing plans, change or personal projects.

Recommendations must be specific enough to act on and traceable to the answers. Avoid generic advice such as “believe in yourself” or “be more confident.”

### G. Your Identity Card
A compact, deterministic summary for a visual card:
- Archetype title and subtitle.
- Four dimension labels and percentages.
- One short “at your best when…” line.
- One short “remember…” line.

The archetype, scores and labels must come from the assessment engine. AI may write the two short lines, but they must be supported by the answers and validated for length. Sharing is opt-in and should not expose the full report by default.

## 4. Data contract

The assessment engine remains the sole authority for scoring and archetype selection. The AI receives the answers and deterministic result as context; it must never recalculate, alter or reinterpret the numerical scores.

### Input to report generation

The server-side generation request should contain:
- Schema/version identifier.
- Product slug.
- The 12 question IDs and selected option scores (and, if useful, the exact option labels).
- Deterministic archetype title, subtitle, summary, strengths and watch-out.
- Four dimension scores (0–100) and their low/high labels and descriptions.
- A clear instruction that the result is based only on these answers.

Do not send names, email addresses, phone numbers, precise location, device fingerprints or unrelated personal data. No such data is needed to generate this report.

### Structured output contract

The model must return structured JSON matching this conceptual TypeScript contract:

```ts
export type UnfilteredYouPaidReport = {
  schemaVersion: "1.0";
  corePattern: {
    heading: string;
    narrative: string;
  };
  communication: {
    narrative: string;
    helpfulApproach: string;
    possibleMisread: string;
    practicalAdjustment: string;
  };
  decisionMaking: {
    narrative: string;
    balancingQuestion: string;
  };
  strengthsInPractice: Array<{
    strength: string;
    explanation: string;
    everydayIllustration: string;
    overuseRisk: string;
  }>;
  frictionPoints: Array<{
    pattern: string;
    whyItMayAppear: string;
    counterMove: string;
  }>;
  playbook: Array<{
    area: "communication" | "relationships" | "decisions" | "planning";
    action: string;
    reason: string;
  }>;
  identityCard: {
    atYourBestWhen: string;
    remember: string;
  };
};
```

The server, not the model, attaches the deterministic identity fields (archetype title/subtitle and dimension labels/scores) to the final report response. This prevents generated text from changing the score display.

### Validation requirements

Validate the parsed response server-side before storing or displaying it:
- Exact schema version.
- Required fields and correct primitive types.
- Exactly three strengths, two or three friction points, and exactly four playbook entries with each required area represented once.
- Non-empty strings with sensible maximum lengths.
- Reject extra or malformed structures where practical.
- Reject output that contains diagnostic claims, fabricated certainty, unsupported personal history, or claims that the assessment is scientifically validated.
- If validation fails, retry once with a repair instruction; if it still fails, mark generation failed and allow a safe retry without charging the customer again.

Use runtime validation rather than TypeScript types alone. The current generator uses Groq strict JSON Schema output plus application-level checks for exact array counts, unique playbook areas, non-empty strings and length bounds. TypeScript types do not validate model output at runtime.

## 5. Generation rules and quality bar

The system prompt and product instructions must enforce these rules:
- Ground every interpretation in the supplied answers, scores or deterministic archetype.
- Use calibrated language: “you may tend to”, “your answers suggest”, “one possibility is”.
- Do not invent events, relationships, childhood experiences, motives, trauma, diagnoses or hidden traits.
- Do not infer gender, age, culture, religion, health status or other sensitive attributes.
- Do not present the score as a percentile, clinical scale or comparison with other people.
- Do not describe a high or low score as inherently better.
- Treat mixed or close scores as nuance, not contradiction or certainty.
- Do not make deterministic predictions about relationships, career success or future behaviour.
- Use warm, direct, natural language. Avoid generic AI filler, repetitive caveats and inflated claims.
- Keep suggestions realistic, low-risk and actionable.
- Do not expose internal prompts, provider details or API keys in the report.

## 6. Deterministic versus AI responsibilities

| Responsibility | Owner |
|---|---|
| Validate the 12 answers | Deterministic TypeScript |
| Calculate four dimension scores | Deterministic TypeScript |
| Select archetype | Deterministic TypeScript |
| Supply score labels and free snapshot | Deterministic TypeScript |
| Interpret the combined pattern in prose | AI, constrained by supplied evidence |
| Draft communication and decision reflections | AI, constrained by supplied evidence |
| Draft practical suggestions | AI, constrained by supplied evidence |
| Validate report structure and limits | Server-side runtime validator |
| Attach identity-card scores and archetype | Deterministic server code |
| Confirm payment entitlement | Server-side payment verification |
| Authorize report retrieval | Server-side session ownership check |

## 7. Generation and delivery lifecycle

1. Customer completes the assessment.
2. Server validates and persists the answer set against that customer's anonymous session.
3. Server calculates and stores the deterministic result.
4. Unlock screen explains the exact paid deliverable and price before checkout.
5. Server creates a payment attempt.
6. Provider payment is verified server-side (redirect alone is never proof).
7. Only after verified payment, server creates one report-generation job for that purchase.
8. AI returns structured output; server validates it and stores the completed report.
9. Customer sees the report and can revisit it from the same anonymous session.
10. Refreshing or revisiting a completed report must not trigger another model charge.

Payment verification and report generation must be idempotent. A paid customer must not be charged again because a webhook is delivered twice, a browser refreshes, or a generation request is retried.

## 8. Failure handling

- Payment pending: show a pending state; do not generate.
- Payment failed or unverified: do not unlock or generate.
- Payment verified, generation pending: show a clear processing state.
- Temporary provider/network failure: retry with bounded backoff and an idempotency key.
- Invalid model output: one constrained repair attempt, then safe failure state.
- Permanent generation failure after payment: retain the verified entitlement and provide retry/support handling; never ask the customer to pay again.
- Existing completed report: return the stored report.

## 9. Privacy and retention — decision still required

The report needs only the assessment answers and derived result. Avoid collecting identity data for the first release.

Before implementation, choose and document:
- How long abandoned anonymous sessions and raw answers remain.
- How long completed reports remain retrievable.
- Whether users get a “delete my report and answers” action.
- Whether the report is accessible only in the same browser/session or can be recovered.
- Whether a user can explicitly create a shareable summary link (default should be private).

Do not silently promise a retention period until the storage and cleanup jobs actually enforce it. A practical first-release proposal is short-lived anonymous access with a clear expiry notice and explicit deletion, but the exact period is a product decision.

## 10. Pricing and scope

The catalogue currently contains a starter NGN price. Treat it as a configurable placeholder until pricing, international currency presentation, taxes/fees and payment-provider availability are deliberately finalized.

For the first paid release, ship the seven report sections above with one language and one report layout. Do not add PDF export, cross-device accounts, social sharing links, multiple AI providers or report regeneration controls until the core paid journey is reliable.

## 11. Acceptance criteria for Milestone 3A

- [x] Free and paid value are clearly distinguished.
- [x] Report sections and expected depth are defined.
- [x] AI and deterministic responsibilities are separated.
- [x] Structured output contract is documented.
- [x] Safety, quality and validation rules are documented.
- [x] Payment-to-generation lifecycle and failure states are defined.
- [ ] User approves report content, privacy/retention policy and pricing before implementation.

## 12. Report readability and presentation

- The first view must show the archetype, a short core-pattern summary, the four dimension indicators and the four practical playbook actions.
- Longer explanations (communication, decision-making, strengths and friction points) must be collapsed by default behind accessible disclosure controls.
- The customer should be able to understand the main value in a few minutes without opening every detail.
- The report generator should target 400–550 words and runtime validation must enforce sensible per-field maximums.
- Keep the identity reminder and non-clinical disclaimer visible at the end.

## Next implementation slice

The first paid payment-to-report flow has now been exercised successfully in the Flutterwave sandbox. The next slice is report readability and presentation, followed by payment/report lifecycle hardening, abuse protection, retention/deletion decisions and production configuration. Do not repeat the completed anonymous-session tests unless a code change affects that path.
