import { Config } from "../models/Config.js";
import { Lead } from "../models/Lead.js";

// GET /api/admin/config
// Protected. Returns the FULL active config (including inactive questions)
// so the Owner Panel can toggle them back on.
export async function getAdminConfig(req, res) {
  const config = await Config.findOne({ is_active: true }).lean();
  if (!config) {
    return res.status(404).json({ error: "No active configuration found." });
  }
  res.json(config);
}

// PUT /api/admin/config
// Protected. Body is a full replacement of business/questions/modifiers.
// Increments config_version so historical leads stay tied to the rates
// that priced them, and the public estimator picks up changes immediately
// (no redeploy - it just reads whatever is_active: true on next request).
export async function updateConfig(req, res) {
  const { business, questions, modifiers } = req.body || {};

  if (!Array.isArray(questions)) {
    return res.status(400).json({ error: "questions array is required." });
  }

  const current = await Config.findOne({ is_active: true });
  if (!current) {
    return res.status(404).json({ error: "No active configuration found." });
  }

  current.is_active = false;
  await current.save();

  const updated = await Config.create({
    config_version: current.config_version + 1,
    is_active: true,
    business: business || current.business,
    questions,
    modifiers: modifiers || current.modifiers,
  });

  res.json(updated);
}

// GET /api/admin/leads
// Protected. Returns all leads, most recent first.
export async function getLeads(req, res) {
  const leads = await Lead.find({}).sort({ createdAt: -1 }).lean();
  res.json(leads);
}
