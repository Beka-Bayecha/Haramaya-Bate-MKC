import { describe, expect, it } from "vitest";
import { resolveChurchImageUrl } from "@/lib/content";

describe("resolveChurchImageUrl", () => {
  it("keeps other image URLs and null values unchanged", () => {
    expect(resolveChurchImageUrl("https://example.com/image.jpg")).toBe(
      "https://example.com/image.jpg",
    );
    expect(resolveChurchImageUrl(null)).toBeNull();
  });

  it("maps legacy seeded church image paths to bundled public images", () => {
    expect(
      resolveChurchImageUrl("/__l5e/assets-v1/c6515aed-6df4-4302-ac27-13b69e9a174b/choir.jpg"),
    ).toBe("/images/choir.jpg");
    expect(resolveChurchImageUrl("/__l5e/assets-v1/unknown/unavailable.jpg")).toBe(
      "/__l5e/assets-v1/unknown/unavailable.jpg",
    );
  });
});
