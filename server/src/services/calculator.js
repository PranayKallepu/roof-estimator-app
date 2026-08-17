// Deterministic, server-only pricing engine. See DECISIONS.md for the
// plain-language explanation of this formula. Nothing in this file is ever
// sent to or trusted from the client - the frontend only ever sees the
// final estimate_low / estimate_high numbers.
//
//   Base Material Cost = roofArea * ratePerSqft * (1 + wasteFactor)
//   Tear-Off Cost       = roofArea * tearOffPerSqft
//   Adjusted Subtotal   = (Base Material Cost + Tear-Off Cost) * pitchMultiplier * storiesMultiplier
//   Mid Estimate        = Adjusted Subtotal + permitFlatFee
//   Estimate Low        = Mid Estimate * (1 - spread)
//   Estimate High        = Mid Estimate * (1 + spread)

export class ValidationError extends Error {
  constructor(message, details = []) {
    super(message);
    this.name = "ValidationError";
    this.details = details;
  }
}

function getSelectedOption(questions, questionKey, selectedValue) {
  const question = questions.find((q) => q.key === questionKey);
  if (!question || !Array.isArray(question.options))
    return { question, option: null };
  const option =
    question.options.find((opt) => opt.value === selectedValue) || null;
  return { question, option };
}

// Validates raw answers against the active config's question definitions.
// Throws ValidationError with a details array if anything is missing,
// out of range, or references an option that no longer exists/is inactive.
export function validateAnswers(config, answers = {}) {
  const errors = [];
  const activeQuestions = config.questions.filter((q) => q.active);

  for (const question of activeQuestions) {
    const value = answers[question.key];

    if (
      question.required &&
      (value === undefined || value === null || value === "")
    ) {
      errors.push(`"${question.label}" is required.`);
      continue;
    }

    if (value === undefined || value === null || value === "") continue;

    if (question.type === "number") {
      const num = Number(value);
      if (Number.isNaN(num)) {
        errors.push(`"${question.label}" must be a number.`);
        continue;
      }
      if (question.min !== undefined && num < question.min) {
        errors.push(`"${question.label}" must be at least ${question.min}.`);
      }
      if (question.max !== undefined && num > question.max) {
        errors.push(`"${question.label}" must be at most ${question.max}.`);
      }
    }

    if (question.type === "select") {
      const validValues = (question.options || []).map((o) => o.value);
      if (!validValues.includes(value)) {
        errors.push(`"${question.label}" has an invalid selection.`);
      }
    }
  }

  if (errors.length > 0) {
    throw new ValidationError("Answers failed validation", errors);
  }
}

export function calculateEstimate(config, answers) {
  const { questions, modifiers } = config;

  const roofArea = Number(answers.roof_area || 0);

  const { option: materialOpt } = getSelectedOption(
    questions,
    "material",
    answers.material,
  );
  const { option: pitchOpt } = getSelectedOption(
    questions,
    "pitch",
    answers.pitch,
  );
  const { option: layersOpt } = getSelectedOption(
    questions,
    "layers",
    answers.layers,
  );
  const { option: storiesOpt } = getSelectedOption(
    questions,
    "stories",
    answers.stories,
  );

  // Normalize possible legacy string-typed numbers (e.g. multiplier: "1.12")
  // coming from older config versions or hand-edited seed data.
  const ratePerSqft = Number(materialOpt?.rate_per_sqft ?? 0);
  const pitchMult = Number(pitchOpt?.multiplier ?? 1.0);
  const tearOffPerSqft = Number(layersOpt?.tear_off_per_sqft ?? 0);
  const storiesMult = Number(storiesOpt?.multiplier ?? 1.0);

  const wasteFactor = Number(modifiers.waste_factor ?? 0.1);
  const permitFee = Number(modifiers.permit_flat_fee ?? 350);
  const spreadPct = Number(modifiers.range_spread_pct ?? 12) / 100;

  const baseMaterialCost = roofArea * ratePerSqft * (1 + wasteFactor);
  const tearOffCost = roofArea * tearOffPerSqft;
  const subtotal = (baseMaterialCost + tearOffCost) * pitchMult * storiesMult;
  const midPointEstimate = subtotal + permitFee;

  const estimateLow = Math.round(midPointEstimate * (1 - spreadPct));
  const estimateHigh = Math.round(midPointEstimate * (1 + spreadPct));

  return {
    estimate_low: estimateLow,
    estimate_high: estimateHigh,
    // Included for transparency/debugging in admin views; the public API
    // response strips this down to just the low/high range.
    breakdown: {
      roofArea,
      ratePerSqft,
      wasteFactor,
      tearOffPerSqft,
      pitchMult,
      storiesMult,
      permitFee,
      spreadPct,
    },
  };
}
