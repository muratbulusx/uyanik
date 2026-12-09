import Link from "next/link";
import type { Lang } from "../lib/rules";
import type { Strings } from "../lib/i18n";
import { EyeIcon } from "./icons";

interface Props {
  lang: Lang;
  t: Strings;
  onLangChange: (lang: Lang) => void;
}

const LANGS: { code: Lang; name: string }[] = [
  { code: "tr", name: "Türkçe" },
  { code: "en", name: "English" },
];

export function SiteHeader({ lang, t, onLangChange }: Props) {
  return (
    <header className="border-b border-line/80 bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5 rounded-lg" aria-label="Uyanık">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-[10px] bg-brand text-white shadow-[inset_0_-2px_0_rgba(0,0,0,0.18)]">
            <EyeIcon size={20} />
            <span className="absolute h-[7px] w-[7px] rounded-full bg-accent" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-[1.35rem] font-semibold tracking-tight">Uyanık</span>
            <span className="mt-1 hidden text-xs text-muted sm:block">{t.brandTagline}</span>
          </span>
        </Link>

        <div role="group" aria-label={t.languageLabel} className="flex rounded-full border border-line bg-surface p-0.5 text-sm">
          {LANGS.map(({ code, name }) => {
            const active = lang === code;
            return (
              <button
                key={code}
                type="button"
                lang={code}
                title={name}
                aria-label={name}
                aria-pressed={active}
                onClick={() => onLangChange(code)}
                className={`min-w-11 rounded-full px-3 py-1.5 font-semibold tracking-wide transition-colors ${
                  active ? "bg-ink text-white" : "text-ink-soft hover:bg-sunken hover:text-ink"
                }`}
              >
                {code.toUpperCase()}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
