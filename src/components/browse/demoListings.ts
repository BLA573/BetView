/**
 * Sample listings that exist in the live database only to demonstrate the site.
 * Remove an ID here once its listing is deleted or replaced by a real property.
 */
const DEMO_LISTING_IDS = new Set([
  "be235f1c-d47d-4177-bdb1-310811d8fd7c", // Family Home in Old Airport
  "ec18f074-8e6b-4a40-b480-6721312e3eb5", // Modern Apartment in CMC
  "94975cc1-379e-4c9c-9272-b74374368219", // Duplex in Summit Area
  "985c030c-e278-476c-ac24-049b8977ddda", // Luxury Villa in Bole
  "c3545d8d-f231-420a-bacf-fa15106876a2", // Studio near Meskel Square
  "f23c928a-6567-4f88-8eab-ad43bada621b", // Penthouse in Kazanchis
]);

export const isDemoListing = (id: string): boolean => DEMO_LISTING_IDS.has(id);
