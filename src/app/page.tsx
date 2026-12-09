"use client";

import { useEffect, useRef, useState } from "react";
import { InfoSection } from "../components/InfoSection";
import { MessageForm } from "../components/MessageForm";
import { ErrorNotice, ResultSkeleton, ResultView } from "../components/ResultView";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import { LinkOffIcon, LockIcon, CodeIcon } from "../components/icons";
import { EXAMPLES, STRINGS } from "../lib/i18n";
import type { Lang } from "../lib/rules";
import type { AnalyzeResponse } from "../lib/types";

const LANG_KEY = "uyanik-lang";
const TRUST_ICONS = [LockIcon, LinkOffIcon, CodeIcon];

export default function Home() {
  const [lang, setLang] = useState<Lang>("en");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const resultRef = useRef<HTMLElement>(null);
  const t = STRINGS[lang];

  useEffect(() => {
    // Read the saved or browser language once after hydration.
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      const saved = window.localStorage.getItem(LANG_KEY);
      if (saved === "tr" || saved === "en") setLang(saved);
      else if (navigator.language.toLowerCase().startsWith("tr")) setLang("tr");
    } catch {
      // Storage can be blocked; keep the default language.
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Move focus to the result so keyboard and screen reader users land on it.
  useEffect(() => {
    if (!result || !resultRef.current) return;
    resultRef.current.focus({ preventScroll: true });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultRef.current.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [result]);

  function reset(nextText: string) {
    setText(nextText);
    setResult(null);
    setError(null);
  }

  function switchLang(next: Lang) {
    setLang(next);
    try {
      window.localStorage.setItem(LANG_KEY, next);
    } catch {
      // Ignore blocked storage.
    }
    setResult(null);
  }

  async function check() {
    if (loading) return;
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
      else setResult(data as AnalyzeResponse);
    } catch {
      setError("generic");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#message"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        {t.messageLabel}
      </a>
      <SiteHeader lang={lang} t={t} onLangChange={switchLang} />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
        <p className="text-sm font-medium text-brand">{t.eyebrow}</p>
        <h1 className="mt-3 font-display text-[2.15rem] font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl">
          {t.tagline}
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">{t.intro}</p>

        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-soft">
          {t.trust.map((label, i) => {
            const Icon = TRUST_ICONS[i];
            return (
              <li key={label} className="flex items-center gap-1.5">
                <Icon size={16} className="text-brand" />
                {label}
              </li>
            );
          })}
        </ul>

        <div className="mt-8">
          <MessageForm
            t={t}
            text={text}
            loading={loading}
            onTextChange={setText}
            onSubmit={check}
            onClear={() => reset("")}
            onExample={(i) => reset(EXAMPLES[i])}
          />
        </div>

        {error && <ErrorNotice message={t.errors[error] ?? t.errors.generic} />}
        {loading && <ResultSkeleton t={t} />}
        {result && <ResultView ref={resultRef} t={t} result={result} />}

        <InfoSection t={t} />
      </main>

      <SiteFooter t={t} />
    </div>
  );
}
