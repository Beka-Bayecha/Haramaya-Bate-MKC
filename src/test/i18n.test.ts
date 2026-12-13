import { describe, expect, it } from "vitest";

import { selectLocalizedValue } from "@/i18n/helpers";
import { am } from "@/i18n/am";
import { en } from "@/i18n/en";
import { om } from "@/i18n/om";
import { renderErrorPage } from "@/lib/error-page";

describe("localized content", () => {
  it("does not substitute another language when the selected translation is empty", () => {
    const value = { en: "English text", om: "", am: "የአማርኛ ጽሑፍ" };

    expect(selectLocalizedValue(value, "om")).toBe("");
    expect(selectLocalizedValue(value, "am")).toBe("የአማርኛ ጽሑፍ");
  });

  it("keeps all interface dictionaries complete and non-empty", () => {
    const keys = Object.keys(en).sort();

    expect(Object.keys(om).sort()).toEqual(keys);
    expect(Object.keys(am).sort()).toEqual(keys);
    for (const dictionary of [en, om, am]) {
      for (const value of Object.values(dictionary)) {
        expect(value.trim()).not.toBe("");
      }
    }
  });

  it("renders server error pages in the requested language", () => {
    const page = renderErrorPage("am");

    expect(page).toContain('<html lang="am">');
    expect(page).toContain(am["common.errorTitle"]);
    expect(page).not.toContain(en["common.errorTitle"]);
  });
});
