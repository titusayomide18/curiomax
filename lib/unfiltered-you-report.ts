import "server-only";

import { calculateResult, dimensions, questions, type Dimension } from "@/products/unfiltered-you";

export type UnfilteredYouPaidReportContent = {
  schemaVersion: "1.0";
  corePattern: { heading: string; narrative: string };
  communication: {
    narrative: string;
    helpfulApproach: string;
    possibleMisread: string;
    practicalAdjustment: string;
  };
  decisionMaking: { narrative: string; balancingQuestion: string };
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
  identityCard: { atYourBestWhen: string; remember: string };
};

export type UnfilteredYouPaidReport = UnfilteredYouPaidReportContent & {
  identity: {
    title: string;
    subtitle: string;
    dimensions: Array<{
      key: Dimension;
      low: string;
      high: string;
      score: number;
      description: string;
    }>;
  };
};

const MODEL_DEFAULT = "openai/gpt-oss-120b";
const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const MAX_COMPLETION_TOKENS = 6_000;

const reportJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "schemaVersion",
    "corePattern",
    "communication",
    "decisionMaking",
    "strengthsInPractice",
    "frictionPoints",
    "playbook",
    "identityCard"
  ],
  properties: {
    schemaVersion: { type: "string", enum: ["1.0"] },
    corePattern: {
      type: "object",
      additionalProperties: false,
      required: ["heading", "narrative"],
      properties: { heading: { type: "string" }, narrative: { type: "string" } }
    },
    communication: {
      type: "object",
      additionalProperties: false,
      required: ["narrative", "helpfulApproach", "possibleMisread", "practicalAdjustment"],
      properties: {
        narrative: { type: "string" },
        helpfulApproach: { type: "string" },
        possibleMisread: { type: "string" },
        practicalAdjustment: { type: "string" }
      }
    },
    decisionMaking: {
      type: "object",
      additionalProperties: false,
      required: ["narrative", "balancingQuestion"],
      properties: {
        narrative: { type: "string" },
        balancingQuestion: { type: "string" }
      }
    },
    strengthsInPractice: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["strength", "explanation", "everydayIllustration", "overuseRisk"],
        properties: {
          strength: { type: "string" },
          explanation: { type: "string" },
          everydayIllustration: { type: "string" },
          overuseRisk: { type: "string" }
        }
      }
    },
    frictionPoints: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["pattern", "whyItMayAppear", "counterMove"],
        properties: {
          pattern: { type: "string" },
          whyItMayAppear: { type: "string" },
          counterMove: { type: "string" }
        }
      }
    },
    playbook: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["area", "action", "reason"],
        properties: {
          area: { type: "string", enum: ["communication", "relationships", "decisions", "planning"] },
          action: { type: "string" },
          reason: { type: "string" }
        }
      }
    },
    identityCard: {
      type: "object",
      additionalProperties: false,
      required: ["atYourBestWhen", "remember"],
      properties: {
        atYourBestWhen: { type: "string" },
        remember: { type: "string" }
      }
    }
  }
} as const;

const SYSTEM_PROMPT = `You write thoughtful, specific self-reflection reports for curioMax's "The Unfiltered You".

This is an entertainment and self-reflection questionnaire, not a psychological test, diagnosis, clinical assessment, or scientifically validated personality inventory.

NON-NEGOTIABLE RULES
- Base every interpretation only on the supplied 12 answers, their wording, the supplied dimension scores, and the deterministic archetype.
- Never invent personal history, childhood experiences, trauma, relationships, motives, health information, identity attributes, or events.
- Never diagnose, label a disorder, infer sensitive attributes, or claim scientific validity.
- Scores are directional reflections from this questionnaire only. They are not percentiles, rankings, or validated scales.
- Use calibrated language such as "your answers suggest", "you may tend to", and "one possibility is".
- Treat close or mixed scores as nuance. Never frame one end of a dimension as better.
- Do not repeat the free snapshot as filler. Explain how multiple dimensions may interact.
- Everyday examples must be hypothetical illustrations, never claims that an event happened to the reader.
- Be warm, candid, natural and concrete. Avoid generic AI filler, repetitive caveats and inflated praise.
- Suggestions must be practical, low-risk and directly connected to the supplied answer pattern.
- Keep the complete report concise: target approximately 400–550 words across all sections, excluding labels. Prioritise the most useful observations; do not fill space or repeat the same insight.
- Keep the core pattern to 70–100 words; communication to 60–85 words plus three short practical lines; decision-making to 50–75 words plus one short question.
- Keep each strength explanation to 25–40 words, each illustration to one short sentence, and each overuse risk to one short sentence.
- Keep each friction point to 25–45 words plus one concise counter-move. Keep each playbook action and reason to one or two short sentences.
- Use short paragraphs and plain language. The reader should be able to understand the main takeaways in a few minutes.
- Return only the JSON object matching the supplied schema. No markdown fences or commentary.

CONTENT REQUIREMENTS
1. corePattern: synthesize all four dimensions and the archetype; explain useful combinations and tensions.
2. communication: cover entering conversations, listening/expressing, private/aloud processing, and disagreement only to the extent supported by answers. Include helpful approach, possible misread, and practical adjustment.
3. decisionMaking: interpret people-aware/principle-led and planful/spontaneous tendencies alongside other scores; include one balancing question.
4. strengthsInPractice: exactly three answer-grounded strengths, each with an explanation, a clearly hypothetical everyday illustration, and a balanced overuse risk.
5. frictionPoints: two or three non-shaming patterns to notice, each connected to the answers and paired with a constructive counter-move.
6. playbook: exactly four actionable entries, one each for communication, relationships, decisions and planning. Each action must be specific and its reason must trace to the answers.
7. identityCard: two concise, memorable lines. The server attaches archetype and dimension values separately; do not invent or restate scores.`;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(
  value: unknown,
  path: string,
  maxLength: number,
  errors: string[]
): string {
  if (typeof value !== "string" || value.trim().length === 0 || value.length > maxLength) {
    errors.push(path + " must be a non-empty string no longer than " + maxLength + " characters");
    return "";
  }
  return value.trim();
}

function validateReport(value: unknown): { report: UnfilteredYouPaidReportContent | null; errors: string[] } {
  const errors: string[] = [];
  if (!isRecord(value)) return { report: null, errors: ["root must be an object"] };

  if (value.schemaVersion !== "1.0") errors.push("schemaVersion must equal 1.0");

  const core = isRecord(value.corePattern) ? value.corePattern : {};
  const communication = isRecord(value.communication) ? value.communication : {};
  const decisions = isRecord(value.decisionMaking) ? value.decisionMaking : {};
  const identity = isRecord(value.identityCard) ? value.identityCard : {};

  if (!isRecord(value.corePattern)) errors.push("corePattern must be an object");
  if (!isRecord(value.communication)) errors.push("communication must be an object");
  if (!isRecord(value.decisionMaking)) errors.push("decisionMaking must be an object");
  if (!isRecord(value.identityCard)) errors.push("identityCard must be an object");

  const strengthsRaw = Array.isArray(value.strengthsInPractice) ? value.strengthsInPractice : [];
  const frictionRaw = Array.isArray(value.frictionPoints) ? value.frictionPoints : [];
  const playbookRaw = Array.isArray(value.playbook) ? value.playbook : [];
  if (!Array.isArray(value.strengthsInPractice) || strengthsRaw.length !== 3) errors.push("strengthsInPractice must contain exactly three entries");
  if (!Array.isArray(value.frictionPoints) || frictionRaw.length < 2 || frictionRaw.length > 3) errors.push("frictionPoints must contain two or three entries");
  if (!Array.isArray(value.playbook) || playbookRaw.length !== 4) errors.push("playbook must contain exactly four entries");

  const strengths = strengthsRaw.map((item, index) => {
    const row = isRecord(item) ? item : {};
    if (!isRecord(item)) errors.push("strengthsInPractice[" + index + "] must be an object");
    return {
      strength: readString(row.strength, "strengthsInPractice[" + index + "].strength", 100, errors),
      explanation: readString(row.explanation, "strengthsInPractice[" + index + "].explanation", 320, errors),
      everydayIllustration: readString(row.everydayIllustration, "strengthsInPractice[" + index + "].everydayIllustration", 220, errors),
      overuseRisk: readString(row.overuseRisk, "strengthsInPractice[" + index + "].overuseRisk", 220, errors)
    };
  });

  const frictionPoints = frictionRaw.map((item, index) => {
    const row = isRecord(item) ? item : {};
    if (!isRecord(item)) errors.push("frictionPoints[" + index + "] must be an object");
    return {
      pattern: readString(row.pattern, "frictionPoints[" + index + "].pattern", 160, errors),
      whyItMayAppear: readString(row.whyItMayAppear, "frictionPoints[" + index + "].whyItMayAppear", 320, errors),
      counterMove: readString(row.counterMove, "frictionPoints[" + index + "].counterMove", 220, errors)
    };
  });

  const allowedAreas = ["communication", "relationships", "decisions", "planning"] as const;
  const playbook = playbookRaw.map((item, index) => {
    const row = isRecord(item) ? item : {};
    if (!isRecord(item)) errors.push("playbook[" + index + "] must be an object");
    const area = row.area;
    if (typeof area !== "string" || !allowedAreas.includes(area as typeof allowedAreas[number])) {
      errors.push("playbook[" + index + "].area is invalid");
    }
    return {
      area: (typeof area === "string" && allowedAreas.includes(area as typeof allowedAreas[number]) ? area : "communication") as UnfilteredYouPaidReportContent["playbook"][number]["area"],
      action: readString(row.action, "playbook[" + index + "].action", 240, errors),
      reason: readString(row.reason, "playbook[" + index + "].reason", 240, errors)
    };
  });
  if (new Set(playbook.map((item) => item.area)).size !== 4 ||
      !allowedAreas.every((area) => playbook.some((item) => item.area === area))) {
    errors.push("playbook must contain each area exactly once");
  }

  const report: UnfilteredYouPaidReportContent = {
    schemaVersion: "1.0",
    corePattern: {
      heading: readString(core.heading, "corePattern.heading", 120, errors),
      narrative: readString(core.narrative, "corePattern.narrative", 1_200, errors)
    },
    communication: {
      narrative: readString(communication.narrative, "communication.narrative", 850, errors),
      helpfulApproach: readString(communication.helpfulApproach, "communication.helpfulApproach", 300, errors),
      possibleMisread: readString(communication.possibleMisread, "communication.possibleMisread", 300, errors),
      practicalAdjustment: readString(communication.practicalAdjustment, "communication.practicalAdjustment", 300, errors)
    },
    decisionMaking: {
      narrative: readString(decisions.narrative, "decisionMaking.narrative", 700, errors),
      balancingQuestion: readString(decisions.balancingQuestion, "decisionMaking.balancingQuestion", 300, errors)
    },
    strengthsInPractice: strengths,
    frictionPoints,
    playbook,
    identityCard: {
      atYourBestWhen: readString(identity.atYourBestWhen, "identityCard.atYourBestWhen", 180, errors),
      remember: readString(identity.remember, "identityCard.remember", 180, errors)
    }
  };

  return { report: errors.length === 0 ? report : null, errors };
}

function buildInput(answers: Record<string, number>) {
  const orderedAnswers = questions.map((question) => {
    const score = answers[question.id];
    if (!Number.isInteger(score) || score < 0 || score > 3) {
      throw new Error("A complete set of valid answers is required to generate this report.");
    }
    const option = question.options.find((item) => item.score === score);
    if (!option) throw new Error("An answer option could not be resolved.");
    return {
      questionId: question.id,
      dimension: question.dimension,
      question: question.prompt,
      selectedScore: score,
      selectedAnswer: option.label
    };
  });

  const result = calculateResult(orderedAnswers.map((answer) => answer.selectedScore));
  const dimensionScores = (Object.keys(dimensions) as Dimension[]).map((key) => ({
    key,
    score: result.dimensions[key],
    low: dimensions[key].low,
    high: dimensions[key].high,
    description: dimensions[key].description
  }));

  return {
    schemaVersion: "1.0",
    productSlug: "the-unfiltered-you",
    instruction: "Use only these answers and deterministic results. Do not infer anything else about the person.",
    answers: orderedAnswers,
    deterministicResult: {
      archetype: result.title,
      subtitle: result.subtitle,
      freeSummary: result.summary,
      strengths: result.strengths,
      watchFor: result.watchFor,
      dimensions: dimensionScores
    }
  };
}

async function requestCompletion(apiKey: string, model: string, input: unknown, repair?: string) {
  const response = await fetch(GROQ_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + apiKey,
      "Content-Type": "application/json"
    },
    signal: AbortSignal.timeout(90_000),
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: JSON.stringify({
            assessment: input,
            ...(repair ? { correction: repair } : {})
          })
        }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "unfiltered_you_paid_report",
          strict: true,
          schema: reportJsonSchema
        }
      },
      max_completion_tokens: MAX_COMPLETION_TOKENS,
      reasoning_effort: "low",
      temperature: 0.6
    })
  });

  if (!response.ok) {
    console.error("Groq report request failed with status", response.status);
    throw new Error("The report service is temporarily unavailable. Your purchase remains valid; please retry shortly.");
  }

  const payload: unknown = await response.json();
  if (!isRecord(payload) || !Array.isArray(payload.choices) || !isRecord(payload.choices[0])) {
    throw new Error("The report service returned an unexpected response.");
  }
  const message = payload.choices[0].message;
  if (!isRecord(message) || typeof message.content !== "string") {
    throw new Error("The report service did not return report content.");
  }
  return JSON.parse(message.content) as unknown;
}

/**
 * Server-only generator. Call only after the linked payment attempt has been
 * verified as paid. Persist the returned report before showing it to a client.
 */
export async function generateUnfilteredYouPaidReport(
  answers: Record<string, number>
): Promise<UnfilteredYouPaidReport> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("The Groq server environment is not configured.");

  const model = process.env.GROQ_MODEL || MODEL_DEFAULT;
  const input = buildInput(answers);
  let generated = await requestCompletion(apiKey, model, input);
  let validation = validateReport(generated);

  if (!validation.report) {
    generated = await requestCompletion(
      apiKey,
      model,
      input,
      "Your previous response failed application validation: " +
        validation.errors.join("; ") +
        ". Return a corrected complete report. Do not omit any required section."
    );
    validation = validateReport(generated);
  }

  if (!validation.report) {
    console.error("Groq report failed application validation after one repair attempt.");
    throw new Error("The report could not be prepared right now. Your purchase remains valid; please retry.");
  }

  const result = calculateResult(questions.map((question) => answers[question.id]));
  return {
    ...validation.report,
    identity: {
      title: result.title,
      subtitle: result.subtitle,
      dimensions: (Object.keys(dimensions) as Dimension[]).map((key) => ({
        key,
        low: dimensions[key].low,
        high: dimensions[key].high,
        score: result.dimensions[key],
        description: dimensions[key].description
      }))
    }
  };
}
