import { describe, expect, it } from "vitest";
import { localizeListing } from "@/i18n/listings";

const listing = {
  id: "ec18f074-8e6b-4a40-b480-6721312e3eb5",
  title: "Modern Apartment in CMC",
  location: "CMC, Addis Ababa",
  price: "ETB 18,000/mo",
};

describe("localizeListing", () => {
  it("leaves English untouched", () => {
    expect(localizeListing(listing, "en")).toBe(listing);
  });

  it("translates text and the monthly suffix", () => {
    const am = localizeListing(listing, "am");
    expect(am.title).toMatch(/[\u1200-\u137F]/);
    expect(am.price).toBe("ETB 18,000/ወር");
  });

  it("falls back to English when the listing changed after translation", () => {
    expect(localizeListing({ ...listing, title: "Edited title" }, "am").title).toBe("Edited title");
  });

  it("falls back to English for listings without a translation", () => {
    expect(localizeListing({ ...listing, id: "new" }, "am").title).toBe(listing.title);
  });
});
