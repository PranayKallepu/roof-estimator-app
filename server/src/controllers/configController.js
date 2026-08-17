import { Config } from "../models/Config.js";

// GET /api/config
// Public. Returns only ACTIVE questions (sorted), the active question's
// options, and public business details. No rates are hidden here because
// the frontend needs option labels to render the form - but the actual
// calculation always happens server-side in /api/estimate, so a curious
// user reading this payload still can't reverse-engineer the totals
// without also knowing the waste factor / spread logic, and can't tamper
// with the numbers used to compute their own quote.
export async function getPublicConfig(req, res) {
  const config = await Config.findOne({ is_active: true }).lean();

  if (!config) {
    return res.status(404).json({ error: "No active configuration found." });
  }

  const activeQuestions = (config.questions || [])
    .filter((q) => q.active)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  res.json({
    config_version: config.config_version,
    business: config.business,
    questions: activeQuestions,
  });
}
