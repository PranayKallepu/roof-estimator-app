import { Config } from "../models/Config.js";
import { Lead } from "../models/Lead.js";
import {
  calculateEstimate,
  validateAnswers,
  ValidationError,
} from "../services/calculator.js";

// POST /api/estimate
// Public. Body: { name, phone, email, answers: { roof_area, material, ... } }
export async function createEstimate(req, res) {
  const { name, phone, email, answers } = req.body || {};

  if (!name || !phone || !email) {
    return res
      .status(400)
      .json({ error: "name, phone, and email are required." });
  }

  if (!answers || typeof answers !== "object") {
    return res.status(400).json({ error: "answers object is required." });
  }

  const config = await Config.findOne({ is_active: true }).lean();
  if (!config) {
    return res.status(404).json({ error: "No active configuration found." });
  }

  try {
    validateAnswers(config, answers);
  } catch (err) {
    if (err instanceof ValidationError) {
      return res.status(422).json({ error: err.message, details: err.details });
    }
    throw err;
  }

  const { estimate_low, estimate_high } = calculateEstimate(config, answers);

  const lead = await Lead.create({
    name,
    phone,
    email,
    answers,
    estimate_low,
    estimate_high,
    config_version: config.config_version,
  });

  res.status(201).json({
    lead_id: lead._id,
    currency: config.business?.currency || "USD",
    estimate_low,
    estimate_high,
  });
}
