import { useEffect, useState } from "react";
import { api } from "../../services/api.js";

// Lets Dale/Marcus edit question labels, active toggles, min/max, and every
// option's rate/multiplier/tear-off value, then save the whole config back
// in one PUT. No question or rate is hardcoded on this page - the form is
// generated from whatever GET /api/admin/config returns.
export default function ConfigEditor() {
  const [config, setConfig] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | saving | saved | error
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getAdminConfig()
      .then((data) => {
        setConfig(data);
        setStatus("ready");
      })
      .catch((err) => {
        setError(err.message);
        setStatus("error");
      });
  }, []);

  function updateQuestion(qIndex, patch) {
    setConfig((prev) => {
      const questions = [...prev.questions];
      questions[qIndex] = { ...questions[qIndex], ...patch };
      return { ...prev, questions };
    });
  }

  function updateOption(qIndex, oIndex, patch) {
    setConfig((prev) => {
      const questions = [...prev.questions];
      const options = [...(questions[qIndex].options || [])];
      options[oIndex] = { ...options[oIndex], ...patch };
      questions[qIndex] = { ...questions[qIndex], options };
      return { ...prev, questions };
    });
  }

  function updateModifier(key, value) {
    setConfig((prev) => ({
      ...prev,
      modifiers: { ...prev.modifiers, [key]: value },
    }));
  }

  async function handleSave() {
    setStatus("saving");
    setError("");
    try {
      const saved = await api.updateAdminConfig(config);
      setConfig(saved);
      setStatus("saved");
      setTimeout(() => setStatus("ready"), 1800);
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }

  if (status === "loading")
    return <p className="text-slate-500">Loading configuration…</p>;
  if (!config) return <p className="text-brick-600">{error}</p>;

  return (
    <div className="flex flex-col gap-8">
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-display text-xl font-semibold mb-4">
          Global pricing modifiers
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <NumberField
            label="Waste factor (decimal, e.g. 0.10 = 10%)"
            value={config.modifiers.waste_factor}
            onChange={(v) => updateModifier("waste_factor", v)}
            step="0.01"
          />
          <NumberField
            label="Permit flat fee ($)"
            value={config.modifiers.permit_flat_fee}
            onChange={(v) => updateModifier("permit_flat_fee", v)}
          />
          <NumberField
            label="Range spread (%)"
            value={config.modifiers.range_spread_pct}
            onChange={(v) => updateModifier("range_spread_pct", v)}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-xl font-semibold">Questions</h2>
        {config.questions.map((q, qIndex) => (
          <div
            key={q.key}
            className="bg-white border border-slate-200 rounded-xl p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div className="flex-1 min-w-[200px]">
                <label className="text-xs uppercase tracking-wide text-slate-400">
                  Label
                </label>
                <input
                  value={q.label}
                  onChange={(e) =>
                    updateQuestion(qIndex, { label: e.target.value })
                  }
                  className="w-full mt-1 p-2 border border-slate-300 rounded-lg"
                />
              </div>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={q.active}
                  onChange={(e) =>
                    updateQuestion(qIndex, { active: e.target.checked })
                  }
                  className="h-4 w-4 accent-shingle-500"
                />
                Active
              </label>
              <span className="text-xs font-mono text-slate-400">{q.key}</span>
            </div>

            {q.type === "number" && (
              <div className="grid grid-cols-2 gap-4 max-w-sm">
                <NumberField
                  label="Min"
                  value={q.min}
                  onChange={(v) => updateQuestion(qIndex, { min: v })}
                />
                <NumberField
                  label="Max"
                  value={q.max}
                  onChange={(v) => updateQuestion(qIndex, { max: v })}
                />
              </div>
            )}

            {q.type === "select" && (
              <div className="flex flex-col gap-2">
                {(q.options || []).map((opt, oIndex) => (
                  <div
                    key={opt.value}
                    className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end bg-slate-50 p-3 rounded-lg"
                  >
                    <div>
                      <label className="text-xs uppercase tracking-wide text-slate-400">
                        Option label
                      </label>
                      <input
                        value={opt.label}
                        onChange={(e) =>
                          updateOption(qIndex, oIndex, {
                            label: e.target.value,
                          })
                        }
                        className="w-full mt-1 p-2 border border-slate-300 rounded-lg"
                      />
                    </div>
                    {opt.rate_per_sqft !== undefined && (
                      <NumberField
                        label="Rate / sq ft ($)"
                        value={opt.rate_per_sqft}
                        step="0.01"
                        onChange={(v) =>
                          updateOption(qIndex, oIndex, { rate_per_sqft: v })
                        }
                      />
                    )}
                    {opt.multiplier !== undefined && (
                      <NumberField
                        label="Multiplier"
                        value={opt.multiplier}
                        step="0.01"
                        onChange={(v) =>
                          updateOption(qIndex, oIndex, { multiplier: v })
                        }
                      />
                    )}
                    {opt.tear_off_per_sqft !== undefined && (
                      <NumberField
                        label="Tear-off / sq ft ($)"
                        value={opt.tear_off_per_sqft}
                        step="0.01"
                        onChange={(v) =>
                          updateOption(qIndex, oIndex, { tear_off_per_sqft: v })
                        }
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </section>

      <div className="sticky bottom-4 flex items-center gap-4">
        <button
          onClick={handleSave}
          disabled={status === "saving"}
          className="px-6 py-3 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 disabled:opacity-60"
        >
          {status === "saving" ? "Saving…" : "Save changes"}
        </button>
        {status === "saved" && (
          <span className="text-green-700 text-sm">
            Saved — now version {config.config_version}
          </span>
        )}
        {status === "error" && (
          <span className="text-brick-600 text-sm">{error}</span>
        )}
      </div>
    </div>
  );
}

function NumberField({ label, value, onChange, step = "1" }) {
  return (
    <div>
      <label className="text-xs uppercase tracking-wide text-slate-400">
        {label}
      </label>
      <input
        type="number"
        step={step}
        value={value ?? ""}
        onChange={(e) =>
          onChange(e.target.value === "" ? "" : Number(e.target.value))
        }
        className="w-full mt-1 p-2 border border-slate-300 rounded-lg"
      />
    </div>
  );
}
