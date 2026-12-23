export type Dimension = "socialEnergy" | "decisionStyle" | "processingStyle" | "adaptability";

export type AnswerOption = {
  label: string;
  score: number;
};

export type Question = {
  id: string;
  prompt: string;
  context: string;
  dimension: Dimension;
  options: AnswerOption[];
};

export const dimensions: Record<Dimension, { low: string; high: string; description: string }> = {
  socialEnergy: {
    low: "Quietly observant",
    high: "Socially energised",
    description: "How you tend to engage with people and recharge."
  },
  decisionStyle: {
    low: "Principle-led",
    high: "People-aware",
    description: "What you tend to weigh most when a choice affects others."
  },
  processingStyle: {
    low: "Think it through",
    high: "Work it out aloud",
    description: "How you usually make sense of an experience."
  },
  adaptability: {
    low: "Planful",
    high: "Spontaneous",
    description: "How you approach structure, change and open-ended plans."
  }
};

export const questions: Question[] = [
  {
    id: "recharge",
    prompt: "After a full week, what sounds most restorative?",
    context: "Think about what you naturally choose, not what sounds impressive.",
    dimension: "socialEnergy",
    options: [
      { label: "A quiet day with plenty of space to myself.", score: 0 },
      { label: "One-on-one time with someone I’m comfortable with.", score: 1 },
      { label: "A small gathering with people I enjoy.", score: 2 },
      { label: "Getting out, meeting people and doing something lively.", score: 3 }
    ]
  },
  {
    id: "new-room",
    prompt: "You walk into a room where you know almost nobody. What happens first?",
    context: "Go with your first instinct.",
    dimension: "socialEnergy",
    options: [
      { label: "I take it in before deciding whether to join in.", score: 0 },
      { label: "I look for one familiar or approachable face.", score: 1 },
      { label: "I find a conversation once I get my bearings.", score: 2 },
      { label: "I introduce myself and see where the room takes me.", score: 3 }
    ]
  },
  {
    id: "weekend",
    prompt: "An unexpectedly free Saturday appears. Your ideal response?",
    context: "There is no wrong answer here.",
    dimension: "socialEnergy",
    options: [
      { label: "Protect the free time. I needed that.", score: 0 },
      { label: "Make a simple plan with one person.", score: 1 },
      { label: "See a few people or do something out of the house.", score: 2 },
      { label: "Fill it with something spontaneous and social.", score: 3 }
    ]
  },
  {
    id: "hard-choice",
    prompt: "Two options are equally practical, but one matters more to someone close to you. How do you lean?",
    context: "Choose the factor that usually carries more weight.",
    dimension: "decisionStyle",
    options: [
      { label: "I stick with the option that makes the most sense on its merits.", score: 0 },
      { label: "I consider their feelings, but keep the practical case central.", score: 1 },
      { label: "I try to balance the practical case with the personal impact.", score: 2 },
      { label: "The effect on the person can be the deciding factor.", score: 3 }
    ]
  },
  {
    id: "feedback",
    prompt: "Someone asks for your honest opinion about something they made. You tend to…",
    context: "Imagine someone whose feelings you care about.",
    dimension: "decisionStyle",
    options: [
      { label: "Be direct about what works and what does not.", score: 0 },
      { label: "Focus on useful improvements, even if they are blunt.", score: 1 },
      { label: "Be thoughtful about how I phrase the feedback.", score: 2 },
      { label: "Start with their effort and feelings, then offer suggestions gently.", score: 3 }
    ]
  },
  {
    id: "conflict",
    prompt: "When a disagreement gets uncomfortable, what matters most to you?",
    context: "Think about what you try to protect in that moment.",
    dimension: "decisionStyle",
    options: [
      { label: "Getting to what is accurate and fair.", score: 0 },
      { label: "Making sure the issue is actually resolved.", score: 1 },
      { label: "Resolving it without damaging the relationship.", score: 2 },
      { label: "Making sure everyone feels heard and respected.", score: 3 }
    ]
  },
  {
    id: "big-news",
    prompt: "Something significant happens. What is your first move?",
    context: "Good news, bad news or a big surprise.",
    dimension: "processingStyle",
    options: [
      { label: "Sit with it privately before telling anyone.", score: 0 },
      { label: "Think it through, then tell someone I trust.", score: 1 },
      { label: "Talk it over while I am still processing.", score: 2 },
      { label: "Reach out straight away; talking helps me understand it.", score: 3 }
    ]
  },
  {
    id: "problem",
    prompt: "You hit a problem you have never faced before. What helps you most?",
    context: "Picture your first few minutes with it.",
    dimension: "processingStyle",
    options: [
      { label: "Time alone to map out what is happening.", score: 0 },
      { label: "Research and a little time to form my own view.", score: 1 },
      { label: "Bouncing ideas off someone while I think.", score: 2 },
      { label: "A conversation that helps me find the shape of the problem.", score: 3 }
    ]
  },
  {
    id: "silence",
    prompt: "In a conversation, a long pause appears. You usually…",
    context: "Assume nobody is upset and the pause is simply there.",
    dimension: "processingStyle",
    options: [
      { label: "Feel comfortable letting the silence sit.", score: 0 },
      { label: "Use the pause to gather my next thought.", score: 1 },
      { label: "Offer a new thought or question if it feels natural.", score: 2 },
      { label: "Keep the conversation moving without thinking much about it.", score: 3 }
    ]
  },
  {
    id: "trip",
    prompt: "A friend suggests a weekend trip. How do you prefer to approach it?",
    context: "Assume the destination and budget are already agreed.",
    dimension: "adaptability",
    options: [
      { label: "Plan the details early so I can relax later.", score: 0 },
      { label: "Sort out the important details, leave the rest open.", score: 1 },
      { label: "Have a loose idea and decide as we go.", score: 2 },
      { label: "Keep it open. The unexpected is part of the fun.", score: 3 }
    ]
  },
  {
    id: "change",
    prompt: "A plan changes at the last minute. Your honest reaction?",
    context: "Assume the change is not a serious inconvenience.",
    dimension: "adaptability",
    options: [
      { label: "I need a moment; I had already pictured the original plan.", score: 0 },
      { label: "I adjust, but I like knowing what the new plan is.", score: 1 },
      { label: "I can roll with it if the alternative sounds good.", score: 2 },
      { label: "I am usually fine with it. Sometimes that makes things better.", score: 3 }
    ]
  },
  {
    id: "project",
    prompt: "When starting something you care about, what is most like you?",
    context: "A personal project, a goal or something new.",
    dimension: "adaptability",
    options: [
      { label: "I define the steps and milestones before I begin.", score: 0 },
      { label: "I set a direction, then work out the details.", score: 1 },
      { label: "I start exploring and let the structure emerge.", score: 2 },
      { label: "I learn by jumping in and adjusting along the way.", score: 3 }
    ]
  }
];

export type AssessmentResult = {
  title: string;
  subtitle: string;
  summary: string;
  strengths: string[];
  watchFor: string;
  dimensions: Record<Dimension, number>;
};

export function calculateResult(answers: number[]): AssessmentResult {
  if (answers.length !== questions.length || answers.some((value) => !Number.isInteger(value) || value < 0 || value > 3)) {
    throw new Error("A complete set of valid answers is required.");
  }

  const totals: Record<Dimension, number> = {
    socialEnergy: 0,
    decisionStyle: 0,
    processingStyle: 0,
    adaptability: 0
  };

  questions.forEach((question, index) => {
    totals[question.dimension] += answers[index];
  });

  const scores = Object.fromEntries(
    Object.entries(totals).map(([key, value]) => [key, Math.round((value / 9) * 100)])
  ) as Record<Dimension, number>;

  const outward = scores.socialEnergy >= 50;
  const peopleAware = scores.decisionStyle >= 50;

    const archetypes: Record<string, Omit<AssessmentResult, "dimensions">> = {
    "false-false": {
      title: "The Quiet Analyst",
      subtitle: "You notice more than you announce.",
      summary: "You tend to create space before you act. You prefer to understand what is happening, form your own view and then contribute with intention. Your presence may be quieter, but that does not mean your perspective is small.",
      strengths: ["Independent thought", "Careful observation", "Measured responses"],
      watchFor: "Give people a little signal when you need time to think. Silence can feel clear to you while leaving others guessing."
    },
    "false-true": {
      title: "The Thoughtful Connector",
      subtitle: "Considered on the inside, tuned in to people.",
      summary: "You often take time to process, but the human side of a situation matters to you. You are inclined to notice how decisions land with others and may prefer a meaningful connection over being the loudest voice in the room.",
      strengths: ["Empathetic listening", "Thoughtful judgement", "Meaningful one-to-one connection"],
      watchFor: "Being considerate does not mean carrying every feeling in the room. Your own needs deserve a place in the conversation too."
    },
    "true-false": {
      title: "The Bold Initiator",
      subtitle: "You would rather engage than wait on the sidelines.",
      summary: "You tend to bring energy into a situation and move toward action. You may value clarity, directness and getting to the point. When something catches your interest, you are often willing to be the person who gets things moving.",
      strengths: ["Taking initiative", "Direct communication", "Momentum and decisiveness"],
      watchFor: "A quick answer is not always the most useful one. Make room for perspectives that need more time to surface."
    },
    "true-true": {
      title: "The Social Catalyst",
      subtitle: "You bring people and possibilities into the same room.",
      summary: "You tend to engage openly and pay attention to the people involved. Conversation can help you explore ideas, build momentum and understand what matters. You may be at your best when there is room for exchange rather than working entirely in isolation.",
      strengths: ["Building rapport", "Collaborative energy", "Reading the room"],
      watchFor: "It is easy to become the person who keeps everything flowing. Remember that you do not have to manage every interaction."
    }
  };


  const key = `${outward ? "true" : "false"}-${peopleAware ? "true" : "false"}` as keyof typeof archetypes;
  const archetype = archetypes[key];

  return {
    ...archetype,
    dimensions: scores
  };
}
