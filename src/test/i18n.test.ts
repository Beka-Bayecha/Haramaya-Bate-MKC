import { describe, expect, it } from "vitest";

import { selectLocalizedValue } from "@/i18n/helpers";
import { am } from "@/i18n/am";
import { en } from "@/i18n/en";
import { ao } from "@/i18n/ao";
import { renderErrorPage } from "@/lib/error-page";

describe("localized content", () => {
  it("does not substitute another language when the selected translation is empty", () => {
    const value = { en: "English text", ao: "", am: "የአማርኛ ጽሑፍ" };

    expect(selectLocalizedValue(value, "ao")).toBe("");
    expect(selectLocalizedValue(value, "am")).toBe("የአማርኛ ጽሑፍ");
  });

  it("keeps all interface dictionaries complete and non-empty", () => {
    const keys = Object.keys(en).sort();

    expect(Object.keys(ao).sort()).toEqual(keys);
    expect(Object.keys(am).sort()).toEqual(keys);
    for (const dictionary of [en, ao, am]) {
      for (const value of Object.values(dictionary)) {
        expect(value.trim()).not.toBe("");
      }
    }
  });

  it("renders server error pages in the requested language and defaults to English", () => {
    const page = renderErrorPage("am");

    expect(page).toContain('<html lang="am">');
    expect(page).toContain(am["common.errorTitle"]);
    expect(page).not.toContain(en["common.errorTitle"]);

    const fallback = renderErrorPage();
    expect(fallback).toContain('<html lang="en">');
    expect(fallback).toContain(en["common.errorTitle"]);
  });
});
