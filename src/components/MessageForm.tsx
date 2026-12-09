import { useId } from "react";
import type { Strings } from "../lib/i18n";
import { ArrowRightIcon, SpinnerIcon, XIcon } from "./icons";

export const MAX_CHARS = 3000;

interface Props {
  t: Strings;
  text: string;
  loading: boolean;
  onTextChange: (text: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onExample: (index: number) => void;
}

export function MessageForm({ t, text, loading, onTextChange, onSubmit, onClear, onExample }: Props) {
  const hintId = useId();
  const nearLimit = text.length > MAX_CHARS * 0.9;

  return (
    <section aria-labelledby="message-label" className="rounded-2xl border border-line bg-surface shadow-[0_1px_0_rgba(21,33,43,0.04),0_12px_32px_-20px_rgba(21,33,43,0.25)]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="p-4 sm:p-5"
      >
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
          <label id="message-label" htmlFor="message" className="text-sm font-semibold text-ink">
            {t.messageLabel}
          </label>
          <span id={hintId} className="text-xs text-muted">
            {t.messageHint}
          </span>
        </div>
        <textarea
          id="message"
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              onSubmit();
            }
          }}
          placeholder={t.placeholder}
          maxLength={MAX_CHARS}
          rows={6}
          aria-describedby={hintId}
          spellCheck={false}
          className="mt-2 block min-h-40 w-full resize-y rounded-xl border border-line bg-paper/60 px-3.5 py-3 text-base leading-relaxed text-ink placeholder:text-muted/80 transition-colors focus:border-brand focus:bg-surface focus:outline-none focus-visible:outline-none focus:ring-4 focus:ring-brand/15"
        />

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-base font-semibold text-white shadow-[inset_0_-2px_0_rgba(0,0,0,0.2)] transition-colors hover:bg-brand-strong disabled:cursor-progress disabled:opacity-70"
          >
            {loading ? <SpinnerIcon size={18} className="animate-spin" /> : null}
            <span>{loading ? t.checking : t.check}</span>
            {loading ? null : <ArrowRightIcon size={18} />}
          </button>
          {text && !loading && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-3 text-base font-medium text-ink-soft transition-colors hover:bg-sunken hover:text-ink"
            >
              <XIcon size={16} />
              {t.clear}
            </button>
          )}
          <span className="ml-auto flex items-center gap-3 text-xs text-muted">
            <span className="hidden sm:inline">{t.shortcutHint}</span>
            <span className={`tabular-nums ${nearLimit ? "font-semibold text-medium" : ""}`} aria-live="polite">
              {text.length}/{MAX_CHARS}
            </span>
          </span>
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-2 border-t border-line bg-sunken/50 px-4 py-3.5 text-sm sm:px-5 rounded-b-2xl">
        <span className="mr-1 text-ink-soft">{t.tryExample}</span>
        {t.examples.map((label, i) => (
          <button
            key={label}
            type="button"
            data-example={i}
            onClick={() => onExample(i)}
            className="rounded-full border border-line bg-surface px-3 py-1.5 text-ink-soft transition-colors hover:border-line-strong hover:text-ink"
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}
