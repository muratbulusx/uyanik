import type { Strings } from "../lib/i18n";
import { ClipboardIcon, InfoIcon, ListCheckIcon, LockIcon, SearchIcon } from "./icons";

const STEP_ICONS = [ClipboardIcon, SearchIcon, ListCheckIcon];

export function InfoSection({ t }: { t: Strings }) {
  return (
    <div className="mt-14 space-y-10">
      <section aria-labelledby="how-title">
        <h2 id="how-title" className="font-display text-2xl font-semibold tracking-tight">
          {t.howTitle}
        </h2>
        <ol className="mt-5 grid gap-3 sm:grid-cols-3">
          {t.how.map((step, i) => {
            const Icon = STEP_ICONS[i];
            return (
              <li key={step.title} className="rounded-2xl border border-line bg-surface/70 p-5">
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-tint text-brand">
                    <Icon size={18} />
                  </span>
                  <span className="font-display text-sm font-semibold text-line-strong tabular-nums" aria-hidden="true">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-semibold text-ink">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">{step.body}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <section aria-labelledby="privacy-title" className="rounded-2xl border border-line bg-surface/70 p-5">
          <h2 id="privacy-title" className="flex items-center gap-2 font-semibold text-ink">
            <LockIcon size={18} className="text-brand" />
            {t.privacyTitle}
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            {t.privacy.map((p) => (
              <li key={p} className="flex gap-2.5">
                <span className="mt-[0.55rem] h-1 w-1 shrink-0 rounded-full bg-ink-soft" aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="limits-title" className="rounded-2xl border border-line bg-surface/70 p-5">
          <h2 id="limits-title" className="flex items-center gap-2 font-semibold text-ink">
            <InfoIcon size={18} className="text-brand" />
            {t.limitTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">{t.limits}</p>
        </section>
      </div>
    </div>
  );
}
