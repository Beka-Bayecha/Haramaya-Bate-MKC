import { describe, expect, it } from "vitest";
import { resolveChurchImageUrl } from "@/lib/content";

describe("resolveChurchImageUrl", () => {
  it.each([
    ["hero-worship.jpg", "/images/hero-worship.jpg"],
    ["choir.jpg", "/images/choir.jpg"],
    ["fellowship.jpg", "/images/fellowship.jpg"],
    ["prayer.jpg", "/images/prayer.jpg"],
    ["bible-study.jpg", "/images/bible-study.jpg"],
    ["outreach.jpg", "/images/outreach.jpg"],
    ["youth.jpg", "/images/youth.jpg"],
    ["children.jpg", "/images/children.jpg"],
    ["mkc-logo.png", "/favicon.png"],
  ])("maps the Lovable asset %s to a bundled file", (filename, expected) => {
    expect(resolveChurchImageUrl(`/__l5e/assets-v1/asset-id/${filename}`)).toBe(expected);
  });

  it("keeps other image URLs and null values unchanged", () => {
    expect(resolveChurchImageUrl("https://example.com/image.jpg")).toBe(
      "https://example.com/image.jpg",
    );
    expect(resolveChurchImageUrl(null)).toBeNull();
  });
});
