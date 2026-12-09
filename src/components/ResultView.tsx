import type { ReactNode, Ref } from "react";
import type { Strings } from "../lib/i18n";
import type { RiskLevel, Severity } from "../lib/rules";
import type { AnalyzeResponse } from "../lib/types";
import { AlertIcon, InfoIcon, ListCheckIcon, LockIcon, OctagonXIcon, SearchIcon, ShieldCheckIcon } from "./icons";

const RISK_UI: Record<RiskLevel, { card: string; tile: string; Icon: typeof AlertIcon }> = {
  high: { card: "border-high-line bg-high-tint text-high", tile: "bg-high text-white", Icon: OctagonXIcon },
  medium: { card: "border-medium-line bg-medium-tint text-medium", tile: "bg-medium text-white", Icon: AlertIcon },
  low: { card: "border-low-line bg-low-tint text-low", tile: "bg-low text-white", Icon: ShieldCheckIcon },
};

const SEVERITY_UI: Record<Severity, string> = {
  high: "bg-high-tint text-high ring-high-line",
  medium: "bg-medium-tint text-medium ring-medium-line",
  low: "bg-sunken text-ink-soft ring-line",
};

interface WarningItem {
  key: string;
  title: string;
  explanation: string;
  severity?: Severity;
  quote?: string;
  matches?: string[];
}

function Panel({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <h3 className="flex items-center gap-2 text-base font-semibold text-ink">
        <span className="text-brand">{icon}</span>
        {title}
      </h3>
      <div className="mt-4">{children}</div>
    </div>
  );
}

interface Props {
  t: Strings;
  result: AnalyzeResponse;
  ref?: Ref<HTMLElement>;
}

export function ResultView({ t, result, ref }: Props) {
  const { risk, ai } = result;
  const ui = RISK_UI[risk];

  // The optional explanation step replaces rule wording only when it actually returned something.
  const items: WarningItem[] =
    ai && ai.red_flags.length > 0
      ? ai.red_flags.map((f, i) => ({ key: `x${i}`, title: f.title, explanation: f.explanation, quote: f.quote }))
      : result.flags.map((f) => ({ key: f.id, title: f.title, explanation: f.explanation, severity: f.severity, matches: f.matches }));
  const steps = ai?.safe_steps?.length ? ai.safe_steps : t.defaultSteps[risk];
  const masked = Object.entries(result.masked);

  return (
    <section ref={ref} tabIndex={-1} aria-labelledby="result-title" className="animate-rise mt-8 space-y-4 outline-none">
      {/* 1. Risk level */}
      <div className={`rounded-2xl border p-5 sm:p-6 ${ui.card}`}>
        <div className="flex items-start gap-4">
          <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${ui.tile}`}>
            <ui.Icon size={26} strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] opacity-80">{t.resultLabel}</p>
            <h2 id="result-title" className="font-display text-3xl font-semibold leading-tight tracking-tight">
              {t.risk[risk]}
            </h2>
            <p className="mt-1.5 text-base leading-relaxed text-ink">{t.riskHint[risk]}</p>
          </div>
        </div>
        {ai?.summary && (
          <div className="mt-5 rounded-xl border border-white/60 bg-white/70 p-4 text-ink">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{t.aiSummary}</p>
            <p className="mt-1 leading-relaxed">{ai.summary}</p>
          </div>
        )}
        {!ai && (
          <p className="mt-5 flex gap-2 border-t border-current/15 pt-4 text-sm leading-relaxed text-ink-soft">
            <InfoIcon size={18} className="mt-px shrink-0 text-muted" />
            <span>{result.aiError === "ai_off" ? t.ruleOnly : t.aiOff}</span>
          </p>
        )}
      </div>

      {/* 2. Warning signs */}
      <Panel icon={<SearchIcon size={18} />} title={t.flagsTitle}>
        {items.length === 0 ? (
          <p className="text-ink-soft">{t.noFlags}</p>
        ) : (
          <ul className="divide-y divide-line">
            {items.map((f) => (
              <li key={f.key} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <p className="font-semibold text-ink">{f.title}</p>
                  {f.severity && (
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${SEVERITY_UI[f.severity]}`}>
                      {t.severity[f.severity]}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 leading-relaxed text-ink-soft">{f.explanation}</p>
                {f.quote && (
                  <blockquote className="mt-2.5 border-l-2 border-line-strong pl-3 text-sm italic text-ink-soft">“{f.quote}”</blockquote>
                )}
                {f.matches && f.matches.length > 0 && (
                  <p className="mt-2.5 flex flex-wrap items-center gap-1.5 text-sm text-muted">
                    <span>{t.ruleFound}</span>
                    {f.matches.map((m) => (
                      <mark key={m} className="rounded-md bg-[#fbe7c2] px-1.5 py-0.5 font-mono text-[0.8125rem] text-ink [overflow-wrap:anywhere]">
                        {m}
                      </mark>
                    ))}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {/* 3. Next steps */}
      <Panel icon={<ListCheckIcon size={18} />} title={t.stepsTitle}>
        <ol className="space-y-3">
          {steps.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-tint text-xs font-bold text-brand tabular-nums" aria-hidden="true">
                {i + 1}
              </span>
              <span className="leading-relaxed text-ink">{s}</span>
            </li>
          ))}
        </ol>
        {masked.length > 0 && (
          <p className="mt-5 flex gap-2 rounded-xl bg-sunken px-3.5 py-3 text-sm text-ink-soft">
            <LockIcon size={16} className="mt-0.5 shrink-0 text-muted" />
            <span>
              {t.maskedNote} {masked.map(([k, n]) => `${t.maskLabels[k] ?? k} ×${n}`).join(", ")}
            </span>
          </p>
        )}
      </Panel>
    </section>
  );
}

export function ResultSkeleton({ t }: { t: Strings }) {
  return (
    <div role="status" aria-live="polite" className="mt-8 rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-4">
        <span className="h-12 w-12 shrink-0 animate-pulse rounded-xl bg-sunken" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-ink">{t.loadingTitle}</p>
          <p className="mt-1 text-sm text-muted">{t.loadingBody}</p>
          <div className="mt-4 space-y-2" aria-hidden="true">
            <div className="h-2.5 w-11/12 animate-pulse rounded-full bg-sunken" />
            <div className="h-2.5 w-8/12 animate-pulse rounded-full bg-sunken" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ErrorNotice({ message }: { message: string }) {
  return (
    <p role="alert" className="animate-rise mt-4 flex items-start gap-2.5 rounded-xl border border-high-line bg-high-tint px-4 py-3 text-high">
      <AlertIcon size={18} className="mt-0.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
}
