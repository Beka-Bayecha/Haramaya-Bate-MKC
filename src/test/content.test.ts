import { describe, expect, it } from "vitest";
import { CHURCH_LOCATION, resolveChurchImageUrl, resolveChurchMap } from "@/lib/content";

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

describe("resolveChurchMap", () => {
  it("defaults to the church coordinates and share link when map_embed_url is empty", () => {
    const map = resolveChurchMap("", CHURCH_LOCATION.shareUrl);

    expect(map.embedMapUrl).toContain(`${CHURCH_LOCATION.lat},${CHURCH_LOCATION.lng}`);
    expect(map.embedSatelliteUrl).toContain("t=k");
    expect(map.externalUrl).toBe(CHURCH_LOCATION.shareUrl);
    expect(map.directionsUrl).toContain(`${CHURCH_LOCATION.lat},${CHURCH_LOCATION.lng}`);
    expect(map.supportsLayerToggle).toBe(true);
  });

  it("preserves explicit Google Maps embed URLs when configured", () => {
    const embed = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1000";
    const map = resolveChurchMap(embed);

    expect(map.embedMapUrl).toBe(embed);
    expect(map.supportsLayerToggle).toBe(false);
  });
});
