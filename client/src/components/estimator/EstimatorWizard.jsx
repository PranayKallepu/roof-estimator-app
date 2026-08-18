import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api.js";
import QuestionField from "../dynamic/QuestionField.jsx";

const STEP = {
  LOADING: "loading",
  ERROR: "error",
  QUESTIONS: "questions",
  CONTACT: "contact",
  RESULT: "result",
};

export default function EstimatorWizard() {
  const [step, setStep] = useState(STEP.LOADING);
  const [config, setConfig] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [contact, setContact] = useState({ name: "", phone: "", email: "" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .getPublicConfig()
      .then((data) => {
        setConfig(data);
        setStep(STEP.QUESTIONS);
      })
      .catch((err) => {
        setError(err.message);
        setStep(STEP.ERROR);
      });
  }, []);

  if (step === STEP.LOADING) {
    return (
      <div className="text-slate-500 py-16 text-center">Loading estimator…</div>
    );
  }

  if (step === STEP.ERROR) {
    return (
      <div className="text-brick-600 bg-brick-50 border border-brick-500/30 rounded-lg p-6 text-center">
        Couldn't load the estimator: {error}
      </div>
    );
  }

  const questions = config.questions;
  const currentQuestion = questions[questionIndex];
  const progress = Math.round(
    ((questionIndex + (step === STEP.CONTACT || step === STEP.RESULT ? 1 : 0)) /
      questions.length) *
      100,
  );

  function handleAnswer(key, value) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  function canAdvance() {
    if (!currentQuestion) return true;
    const value = answers[currentQuestion.key];
    if (!currentQuestion.required) return true;
    return value !== undefined && value !== null && value !== "";
  }

  function goNext() {
    if (questionIndex < questions.length - 1) {
      setQuestionIndex((i) => i + 1);
    } else {
      setStep(STEP.CONTACT);
    }
  }

  function goBack() {
    if (questionIndex > 0) {
      setQuestionIndex((i) => i - 1);
    }
  }

  async function handleSubmitContact(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const data = await api.submitEstimate({ ...contact, answers });
      setResult(data);
      setStep(STEP.RESULT);
    } catch (err) {
      setError(err.details?.join(" ") || err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function formatCurrency(amount, currency) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 0,
    }).format(amount);
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="flex justify-end mb-2">
        <Link
          to="/admin/login"
          className="text-xs font-medium text-slate-400 hover:text-slate-700 transition"
        >
          Owner login →
        </Link>
      </div>

      <div className="mb-8">
        <p className="font-display text-shingle-500 uppercase tracking-[0.2em] text-sm mb-1">
          {config.business?.name}
        </p>
        <h1 className="font-display text-4xl font-semibold text-slate-900">
          Get your free roof estimate
        </h1>
      </div>

      {step !== STEP.RESULT && (
        <div className="h-1.5 bg-slate-200 rounded-full mb-8 overflow-hidden">
          <div
            className="h-full bg-shingle-500 transition-all duration-300"
            style={{ width: `${step === STEP.CONTACT ? 100 : progress}%` }}
          />
        </div>
      )}

      {step === STEP.QUESTIONS && currentQuestion && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <p className="text-xs uppercase tracking-widest text-slate-400 mb-4">
            Step {questionIndex + 1} of {questions.length}
          </p>
          <QuestionField
            question={currentQuestion}
            value={answers[currentQuestion.key]}
            onChange={handleAnswer}
          />
          <div className="flex justify-between mt-8">
            <button
              type="button"
              onClick={goBack}
              disabled={questionIndex === 0}
              className="px-4 py-2 rounded-lg text-slate-600 disabled:opacity-0"
            >
              Back
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={!canAdvance()}
              className="px-6 py-2 rounded-lg bg-slate-900 text-white font-medium disabled:bg-slate-300 hover:bg-slate-800 transition"
            >
              {questionIndex < questions.length - 1 ? "Next" : "Continue"}
            </button>
          </div>
        </div>
      )}

      {step === STEP.CONTACT && (
        <form
          onSubmit={handleSubmitContact}
          className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm"
        >
          <p className="text-xs uppercase tracking-widest text-slate-400 mb-4">
            Almost done
          </p>
          <h2 className="font-display text-2xl font-semibold mb-4">
            Where should we send your estimate?
          </h2>
          <div className="flex flex-col gap-4">
            <input
              required
              placeholder="Full name"
              value={contact.name}
              onChange={(e) =>
                setContact((c) => ({ ...c, name: e.target.value }))
              }
              className="p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-shingle-500"
            />
            <input
              required
              type="tel"
              placeholder="Phone number"
              value={contact.phone}
              onChange={(e) =>
                setContact((c) => ({ ...c, phone: e.target.value }))
              }
              className="p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-shingle-500"
            />
            <input
              required
              type="email"
              placeholder="Email address"
              value={contact.email}
              onChange={(e) =>
                setContact((c) => ({ ...c, email: e.target.value }))
              }
              className="p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-shingle-500"
            />
          </div>

          {error && <p className="text-brick-600 text-sm mt-4">{error}</p>}

          <div className="flex justify-between mt-8">
            <button
              type="button"
              onClick={() => setStep(STEP.QUESTIONS)}
              className="px-4 py-2 rounded-lg text-slate-600"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 rounded-lg bg-shingle-500 text-slate-900 font-semibold disabled:opacity-60 hover:bg-shingle-400 transition"
            >
              {submitting ? "Calculating…" : "Get my estimate"}
            </button>
          </div>
        </form>
      )}

      {step === STEP.RESULT && result && (
        <div className="bg-slate-900 text-white rounded-2xl p-8 text-center">
          <p className="text-shingle-400 uppercase tracking-[0.2em] text-sm mb-2">
            Your estimated range
          </p>
          <p className="font-display text-5xl font-semibold mb-2">
            {formatCurrency(result.estimate_low, result.currency)} –{" "}
            {formatCurrency(result.estimate_high, result.currency)}
          </p>
          <p className="text-slate-300 text-sm max-w-sm mx-auto mt-4">
            This is a preliminary range based on the details you provided. A
            Northline team member will follow up to confirm exact pricing after
            an on-site inspection.
          </p>
        </div>
      )}
    </div>
  );
}
