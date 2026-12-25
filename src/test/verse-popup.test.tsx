import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/i18n";
import { POPUP_VERSES } from "@/data/verses";
import { VersePopup } from "@/components/site/VersePopup";

describe("VersePopup", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("includes non-empty Afaan Oromoo and Amharic text for every verse", () => {
    for (const verse of POPUP_VERSES) {
      expect(verse.ref.ao.trim()).not.toBe("");
      expect(verse.ref.am.trim()).not.toBe("");
      expect(verse.text.ao.trim()).not.toBe("");
      expect(verse.text.am.trim()).not.toBe("");
    }
  });

  it("shows both Afaan Oromoo and Amharic verses on open and again after a refresh", () => {
    const first = render(
      <I18nProvider initialLang="en">
        <VersePopup />
      </I18nProvider>,
    );

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Afaan Oromoo")).toBeInTheDocument();
    expect(screen.getByText("አማርኛ")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "AMEEN!" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Simulates a full page refresh / reopen
    first.unmount();
    render(
      <I18nProvider initialLang="en">
        <VersePopup />
      </I18nProvider>,
    );

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Afaan Oromoo")).toBeInTheDocument();
    expect(screen.getByText("አማርኛ")).toBeInTheDocument();
  });
});
