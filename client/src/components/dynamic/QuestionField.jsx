// Renders one question exactly as described by the API. No question text,
// option label, min/max, or unit is ever hardcoded here - everything comes
// from the `question` prop, which is pulled straight from GET /api/config.
export default function QuestionField({ question, value, onChange }) {
  if (question.type === "number") {
    return (
      <div className="flex flex-col gap-2">
        <label className="font-semibold text-slate-900" htmlFor={question.key}>
          {question.label}
          {question.unit ? (
            <span className="text-slate-500 font-normal">
              {" "}
              ({question.unit})
            </span>
          ) : null}
        </label>
        <input
          id={question.key}
          type="number"
          min={question.min}
          max={question.max}
          value={value ?? ""}
          onChange={(e) =>
            onChange(
              question.key,
              e.target.value === "" ? "" : Number(e.target.value),
            )
          }
          className="p-3 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-shingle-500 focus:border-shingle-500 w-full"
          placeholder={
            question.min !== undefined && question.max !== undefined
              ? `Between ${question.min} and ${question.max}`
              : undefined
          }
          required={question.required}
        />
      </div>
    );
  }

  if (question.type === "select") {
    return (
      <fieldset className="flex flex-col gap-2">
        <legend className="font-semibold text-slate-900 mb-1">
          {question.label}
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {(question.options || []).map((opt) => {
            const selected = value === opt.value;
            return (
              <label
                key={opt.value}
                className={`p-3 border rounded-lg cursor-pointer flex items-center justify-between transition ${
                  selected
                    ? "bg-slate-900 border-slate-900 text-white"
                    : "border-slate-300 bg-white hover:border-slate-400"
                }`}
              >
                <span className="text-sm">{opt.label}</span>
                <input
                  type="radio"
                  name={question.key}
                  value={opt.value}
                  checked={selected}
                  onChange={() => onChange(question.key, opt.value)}
                  className="h-4 w-4 accent-shingle-500"
                />
              </label>
            );
          })}
        </div>
      </fieldset>
    );
  }

  return null;
}
