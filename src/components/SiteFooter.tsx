import type { Strings } from "../lib/i18n";
import { GithubIcon } from "./icons";

export function SiteFooter({ t }: { t: Strings }) {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          <span className="font-display font-semibold text-ink">Uyanık</span>
          <span className="mx-2 text-line-strong" aria-hidden="true">/</span>
          {t.footer}
        </p>
        <a
          href="https://github.com/muratbulusx/uyanik"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 self-start rounded-md font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline"
        >
          <GithubIcon size={16} />
          {t.sourceLink}
        </a>
      </div>
    </footer>
  );
}
