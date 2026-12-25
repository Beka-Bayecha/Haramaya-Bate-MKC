import { am } from "@/i18n/am";
import { en, type TKey } from "@/i18n/en";
import { ao } from "@/i18n/ao";
import type { Lang } from "@/lib/prefs";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderErrorPage(lang: Lang = "en", detail?: string): string {
  const dict = { en, ao, am }[lang] ?? en;
  const t = (key: TKey) => dict[key];
  const title = t("common.errorTitle");
  const description = t("common.errorText");
  const tryAgain = t("common.tryAgain");
  const backHome = t("common.backHome");
  const detailHtml = detail
    ? `<details style="margin-top:1.25rem;text-align:left"><summary style="cursor:pointer;font-size:.8rem;color:#6b7280">Technical details</summary><pre style="white-space:pre-wrap;word-break:break-word;font-size:.7rem;color:#6b7280;max-height:16rem;overflow:auto">${escapeHtml(detail)}</pre></details>`
    : "";
  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="utf-8" />
    <title>${title}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 15px/1.5 "Noto Sans Ethiopic", system-ui, -apple-system, sans-serif; background: #fafafa; color: #111; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem; }
      h1 { font-size: 1.25rem; margin: 0 0 0.5rem; }
      p { color: #4b5563; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.5rem 1rem; border-radius: 0.375rem; font: inherit; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: #111; color: #fff; }
      .secondary { background: #fff; color: #111; border-color: #d1d5db; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>${title}</h1>
      <p>${description}</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">${tryAgain}</button>
        <a class="secondary" href="/">${backHome}</a>
      </div>
      ${detailHtml}
    </div>
  </body>
</html>`;
}
