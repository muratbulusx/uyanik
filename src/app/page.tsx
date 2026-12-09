"use client";

import { useEffect, useState } from "react";
import { EXAMPLES, STRINGS } from "../lib/i18n";
import type { Lang, RiskLevel, RuleFlag } from "../lib/rules";
import type { AiResult } from "../lib/ai";

interface ApiResult {
  risk: RiskLevel;
  flags: RuleFlag[];
  ai: AiResult | null;
  aiError: string | null;
  masked: Record<string, number>;
}

const RISK_STYLE: Record<RiskLevel, { box: string; badge: string }> = {
  high: { box: "bg-red-50 border-red-300 text-red-950", badge: "bg-red-600" },
  medium: { box: "bg-amber-50 border-amber-300 text-amber-950", badge: "bg-amber-500" },
  low: { box: "bg-emerald-50 border-emerald-300 text-emerald-950", badge: "bg-emerald-600" },
};

function RiskIcon({ risk }: { risk: RiskLevel }) {
  return (
    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white ${RISK_STYLE[risk].badge}`} aria-hidden>
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        {risk === "low" ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : risk === "medium" ? <><path d="M12 7v6" /><path d="M12 17h.01" /></> : <><path d="M7 7l10 10" /><path d="M17 7L7 17" /></>}
      </svg>
    </span>
  );
}

function LogoMark() {
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white" aria-hidden>
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" />
        <circle cx="12" cy="12" r="2.8" fill="currentColor" />
      </svg>
    </span>
  );
}

export default function Home() {
  const [lang, setLang] = useState<Lang>("en");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ApiResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const t = STRINGS[lang];

  useEffect(() => {
    // Read the saved or browser language once after hydration.
    /* eslint-disable react-hooks/set-state-in-effect */
    const saved = window.localStorage.getItem("uyanik-lang");
    if (saved === "tr" || saved === "en") setLang(saved);
    else if (navigator.language.toLowerCase().startsWith("tr")) setLang("tr");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function switchLang(next: Lang) {
    setLang(next);
    window.localStorage.setItem("uyanik-lang", next);
    setResult(null);
  }

  async function check() {
    if (!text.trim()) {
      setError("empty");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, lang }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? "generic");
      else setResult(data as ApiResult);
    } catch {
      setError("generic");
    } finally {
      setLoading(false);
    }
  }

  const steps = result ? (result.ai?.safe_steps?.length ? result.ai.safe_steps : t.defaultSteps[result.risk]) : [];
  const maskedEntries = result ? Object.entries(result.masked) : [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2">
            <LogoMark />
            <span className="text-xl font-bold tracking-tight">Uyanık</span>
          </div>
          <div className="flex rounded-full border border-slate-200 p-1 text-sm" role="group" aria-label="Language">
            {(["tr", "en"] as Lang[]).map((l) => (
              <button
                key={l}
                onClick={() => switchLang(l)}
                aria-pressed={lang === l}
                className={`rounded-full px-3 py-1 font-semibold ${lang === l ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"}`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.tagline}</h1>
        <p className="mt-3 text-lg text-slate-600">{t.intro}</p>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <label htmlFor="message" className="sr-only">
            {t.placeholder}
          </label>
          <textarea
            id="message"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.placeholder}
            maxLength={3000}
            rows={6}
            className="w-full resize-y rounded-xl border border-slate-200 p-3 text-base outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              onClick={check}
              disabled={loading}
              className="rounded-xl bg-slate-900 px-5 py-3 text-base font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
            >
              {loading ? t.checking : t.check}
            </button>
            {text && (
              <button
                onClick={() => {
                  setText("");
                  setResult(null);
                  setError(null);
                }}
                className="rounded-xl px-4 py-3 text-base font-medium text-slate-600 hover:bg-slate-100"
              >
                {t.clear}
              </button>
            )}
            <span className="ml-auto text-sm text-slate-400">{text.length}/3000</span>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-slate-500">{t.tryExample}</span>
            {t.examples.map((label, i) => (
              <button
                key={label}
                onClick={() => {
                  setText(EXAMPLES[i]);
                  setResult(null);
                  setError(null);
                }}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-slate-700 hover:border-slate-400"
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {error && (
          <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-red-800">
            {t.errors[error] ?? t.errors.generic}
          </p>
        )}

        {loading && (
          <div className="mt-6 animate-pulse rounded-2xl border border-slate-200 bg-white p-6 text-slate-500">{t.checking}</div>
        )}

        {result && (
          <section className="mt-6 space-y-4" aria-live="polite">
            <div className={`rounded-2xl border-2 p-5 ${RISK_STYLE[result.risk].box}`}>
              <div className="flex items-center gap-3">
                <RiskIcon risk={result.risk} />
                <div>
                  <p className="text-2xl font-bold">{t.risk[result.risk]}</p>
                  <p className="mt-1">{t.riskHint[result.risk]}</p>
                </div>
              </div>
              {result.ai?.summary && (
                <div className="mt-4 rounded-xl bg-white/70 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide opacity-70">{t.aiSummary}</p>
                  <p className="mt-1 text-base">{result.ai.summary}</p>
                </div>
              )}
              {!result.ai && (
                <p className="mt-4 text-sm opacity-80">{result.aiError === "ai_off" ? t.ruleOnly : t.aiOff}</p>
              )}
            </div>

            {(result.ai?.red_flags.length || result.flags.length) > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="text-lg font-bold">{t.flagsTitle}</h2>
                <ul className="mt-3 space-y-3">
                  {result.ai && result.ai.red_flags.length > 0
                    ? result.ai.red_flags.map((f, i) => (
                        <li key={i} className="rounded-xl bg-slate-50 p-3">
                          <p className="font-semibold">{f.title}</p>
                          <p className="mt-1 text-slate-700">{f.explanation}</p>
                          {f.quote && (
                            <p className="mt-2 border-l-4 border-slate-300 pl-3 text-sm italic text-slate-600">“{f.quote}”</p>
                          )}
                        </li>
                      ))
                    : result.flags.map((f) => (
                        <li key={f.id} className="rounded-xl bg-slate-50 p-3">
                          <p className="flex items-center gap-2 font-semibold">
                            <span className={`h-2.5 w-2.5 rounded-full ${f.severity === "high" ? "bg-red-600" : f.severity === "medium" ? "bg-amber-500" : "bg-slate-400"}`} />
                            {f.title}
                          </p>
                          <p className="mt-1 text-slate-700">{f.explanation}</p>
                          <p className="mt-2 text-sm text-slate-500">
                            {t.ruleFound}{" "}
                            {f.matches.map((m) => (
                              <mark key={m} className="mr-1 rounded bg-amber-100 px-1 text-slate-800">
                                {m}
                              </mark>
                            ))}
                          </p>
                        </li>
                      ))}
                </ul>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-bold">{t.stepsTitle}</h2>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-slate-800">
                {steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
              {maskedEntries.length > 0 && (
                <p className="mt-4 text-sm text-slate-500">
                  {t.maskedNote} {maskedEntries.map(([k, n]) => `${t.maskLabels[k] ?? k} ×${n}`).join(", ")}
                </p>
              )}
            </div>
          </section>
        )}

        <section className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold">{t.privacyTitle}</h2>
            <ul className="mt-2 space-y-1 text-sm text-slate-600">
              {t.privacy.map((p) => (
                <li key={p}>• {p}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold">{t.limitTitle}</h2>
            <p className="mt-2 text-sm text-slate-600">{t.limits}</p>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-3xl px-5 pb-10 text-sm text-slate-400">
        {t.footer}{" "}
        <a className="underline hover:text-slate-600" href="https://github.com/muratbulusx/uyanik" target="_blank" rel="noreferrer">
          GitHub
        </a>
      </footer>
    </div>
  );
}
