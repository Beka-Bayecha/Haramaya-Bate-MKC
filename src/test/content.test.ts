import { describe, expect, it } from "vitest";
import { resolveChurchImageUrl } from "@/lib/content";

describe("resolveChurchImageUrl", () => {
  it("keeps other image URLs and null values unchanged", () => {
    expect(resolveChurchImageUrl("https://example.com/image.jpg")).toBe(
      "https://example.com/image.jpg",
    );
    expect(resolveChurchImageUrl(null)).toBeNull();
  });
});
