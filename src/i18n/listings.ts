import type { Language } from "@/contexts/LanguageContext";

type TranslatableField =
  | "title"
  | "location"
  | "available"
  | "propertySize"
  | "description"
  | "surroundings"
  | "transport";

/**
 * Amharic text for listings, which are stored in English only (machine translated with Gemini).
 * `en` is the exact text that was translated: if a listing is edited later, its
 * outdated translation is skipped and the current English text is shown instead.
 */
const listingsAm: Record<string, Partial<Record<TranslatableField, { en: string; am: string }>>> = {
  "61bfed21-0bc1-40e2-8a59-b7f28bd47644": {
    title: {
      en: "Modern Apartment at Megenagna — 2 Bedroom",
      am: "መገናኛ የሚገኝ ዘመናዊ አፓርታማ — ባለ 2 መኝታ ክፍል",
    },
    location: {
      en: "Megenagna, Addis Ababa",
      am: "መገናኛ፣ አዲስ አበባ",
    },
    available: {
      en: "Now",
      am: "አሁን",
    },
    propertySize: {
      en: "83 m² (also available in 90, 111, and 126 m²)",
      am: "83 m² (በ 90፣ 111 እና 126 m² መጠኖችም ይገኛል)",
    },
    description: {
      en: "Fully finished high-quality apartment in a G+14 building at Megenagna. Multiple size options available. Building includes ground water, backup generator, 2 passenger lifts, car lift, gym and spa, car parking, and surveillance cameras. 50% cash payment with bank financing available. Residents already living in the building.",
      am: "መገናኛ ውስጥ በሚገኝ G+14 ሕንፃ ውስጥ ሙሉ በሙሉ የተጠናቀቀ ከፍተኛ ጥራት ያለው አፓርታማ። የተለያዩ የመጠን አማራጮች ይገኛሉ። ሕንፃው የከርሰ ምድር ውኃ፣ ተጠባባቂ ጄነሬተር፣ 2 የሰው ሊፍቶች፣ የመኪና ሊፍት፣ ጂምና እስፓ፣ የመኪና ማቆሚያ እና የደኅንነት ካሜራዎችን ያካትታል። 50% በጥሬ ገንዘብ ከፍለው ቀሪውን በባንክ ብድር መክፈል ይቻላል። ነዋሪዎች ቀድሞውኑ በሕንፃው ውስጥ መኖር ጀምረዋል።",
    },
  },
  "60b50c2c-3d95-4953-9ec6-64e9539d5d89": {
    title: {
      en: "Modern Apartment at Megenagna — 1 Bedroom",
      am: "መገናኛ የሚገኝ ዘመናዊ አፓርታማ — ባለ 1 መኝታ ክፍል",
    },
    location: {
      en: "Megenagna, Addis Ababa",
      am: "መገናኛ፣ አዲስ አበባ",
    },
    available: {
      en: "Now",
      am: "አሁን",
    },
    description: {
      en: "Fully finished high-quality apartment in a G+14 building at Megenagna. Building includes ground water, backup generator, 2 passenger lifts, car lift, gym and spa, car parking on ground and first two floors, and surveillance cameras. 50% cash payment with bank financing available. Residents already living in the building also there’s a TikTok video tour at https://vt.tiktok.com/ZSVStrARS/.",
      am: "መገናኛ ውስጥ በሚገኝ G+14 ሕንፃ ውስጥ ሙሉ በሙሉ የተጠናቀቀ ከፍተኛ ጥራት ያለው አፓርታማ። ሕንፃው የከርሰ ምድር ውኃ፣ ተጠባባቂ ጄነሬተር፣ 2 የሰው ሊፍቶች፣ የመኪና ሊፍት፣ ጂምና እስፓ፣ በምድር እና በመጀመሪያዎቹ ሁለት ወለሎች ላይ የመኪና ማቆሚያ እና የደኅንነት ካሜራዎችን ያካትታል። 50% በጥሬ ገንዘብ ከፍለው ቀሪውን በባንክ ብድር መክፈል ይቻላል። ነዋሪዎች ቀድሞውኑ በሕንፃው ውስጥ መኖር ጀምረዋል፤ እንዲሁም የቲክቶክ ቪዲዮ ጉብኝት በ https://vt.tiktok.com/ZSVStrARS/ ላይ ይገኛል።",
    },
  },
  "be235f1c-d47d-4177-bdb1-310811d8fd7c": {
    title: {
      en: "Family Home in Old Airport",
      am: "ኦልድ ኤርፖርት የሚገኝ የቤተሰብ መኖሪያ ቤት",
    },
    location: {
      en: "Old Airport, Addis Ababa",
      am: "ኦልድ ኤርፖርት፣ አዲስ አበባ",
    },
    available: {
      en: "April 2026",
      am: "ኤፕሪል 2026",
    },
    description: {
      en: "A spacious 4-bedroom family home with a generous compound, mature garden, and separate service quarters.\n\nIn a prime location in the heart of the tranquil mountain village of Bürchen, the HASOL development is being built, comprising three residential buildings and an underground parking garage.\n\nBuildings A and B, located on the western and southern parts of the plot, contain 14 rental apartments ranging from 1.5 to 5.5 rooms.\n\nA two-story underground parking garage with a total of 35 parking spaces, two hobby rooms, and a commercial space on the ground floor directly opposite the school and shops complete this attractive offering.\n\nOccupancy is expected in late summer 2026. Net rental prices start at CHF 1,300.00 per month.\n\nContact us for more information, including detailed project plans and a price list. We look forward to hearing from you.\n\nThe project website can be found at: https://www.kenzelmann.ch/projekte/hasol",
      am: "ሰፊ ግቢ፣ ያደገ የአትክልት ስፍራ እና ለብቻው የአገልግሎት ክፍሎች ያሉት ሰፊ ባለ 4 መኝታ ክፍል የቤተሰብ መኖሪያ ቤት።\n\nጸጥ ባለው የተራራ መንደር Bürchen መሃል በሚገኝ ተመራጭ ስፍራ ላይ ሦስት የመኖሪያ ሕንፃዎችንና ከመሬት በታች የሚገኝ የመኪና ማቆሚያ ጋራዥን ያካተተው የHASOL ፕሮጀክት በመገንባት ላይ ይገኛል።\n\nበቦታው ምዕራባዊ እና ደቡባዊ ክፍል ላይ የሚገኙት ሕንፃ A እና B ከ1.5 እስከ 5.5 ክፍሎች ያሏቸውን 14 የኪራይ አፓርታማዎችን ይይዛሉ።\n\nበድምሩ 35 የመኪና ማቆሚያ ቦታዎች ያሉት ባለ ሁለት ወለል የምድር ውስጥ የመኪና ማቆሚያ ጋራዥ፣ ሁለት የትርፍ ጊዜ ማሳለፊያ ክፍሎች እና በምድር ወለል ላይ ከትምህርት ቤቱና ከሱቆቹ ፊት ለፊት የሚገኝ የንግድ ቦታ ይህን ማራኪ አቅርቦት ያሟላሉ።\n\nመኖሪያው በ2026 የበጋ ወቅት መጨረሻ ላይ ዝግጁ ይሆናል ተብሎ ይጠበቃል። የተጣራ የኪራይ ዋጋ በወር ከCHF 1,300.00 ይጀምራል።\n\nዝርዝር የፕሮጀክት ዕቅዶችንና የዋጋ ዝርዝርን ጨምሮ ለተጨማሪ መረጃ ያነጋግሩን። መልእክትዎን በጉጉት እንጠብቃለን።\n\nየፕሮጀክቱን ድረ-ገጽ በዚህ ማግኘት ይችላሉ፦ https://www.kenzelmann.ch/projekte/hasol",
    },
    surroundings: {
      en: "Peaceful residential area near Yeka Park, international schools, and local markets.",
      am: "የካ ፓርክ፣ ዓለም አቀፍ ትምህርት ቤቶች እና የአካባቢው ገበያዎች አቅራቢያ የሚገኝ ሰላማዊ የመኖሪያ አካባቢ።",
    },
    transport: {
      en: "15 min to Bole Airport. Well-connected via Yeka and Megenagna routes.",
      am: "ወደ ቦሌ አውሮፕላን ማረፊያ 15 ደቂቃ። በየካ እና በመገናኛ መስመሮች በሚገባ የተገናኘ።",
    },
  },
  "ec18f074-8e6b-4a40-b480-6721312e3eb5": {
    title: {
      en: "Modern Apartment in CMC",
      am: "ሲኤምሲ የሚገኝ ዘመናዊ አፓርታማ",
    },
    location: {
      en: "CMC, Addis Ababa",
      am: "ሲኤምሲ፣ አዲስ አበባ",
    },
    available: {
      en: "March 2026",
      am: "ማርች 2026",
    },
    description: {
      en: "A brand-new 3-bedroom apartment with modern interiors, spacious living area, and a balcony with city views.",
      am: "ዘመናዊ የውስጥ አሠራር፣ ሰፊ የሳሎን ቦታ እና የከተማዋን ዕይታ የሚያሳይ በረንዳ ያለው ሙሉ በሙሉ አዲስ ባለ 3 መኝታ ክፍል አፓርታማ።",
    },
    surroundings: {
      en: "Near CMC Michael Church, Safari supermarket, and local cafés.",
      am: "ሲኤምሲ ሚካኤል ቤተ ክርስቲያን፣ ሳፋሪ ሱፐርማርኬት እና የአካባቢው ካፌዎች አቅራቢያ።",
    },
    transport: {
      en: "Direct minibus routes to Megenagna and Bole. 15 min drive to city centre.",
      am: "ወደ መገናኛ እና ቦሌ ቀጥተኛ የሚኒባስ መስመሮች። ወደ መሃል ከተማ የ15 ደቂቃ የመኪና ጉዞ።",
    },
  },
  "94975cc1-379e-4c9c-9272-b74374368219": {
    title: {
      en: "Duplex in Summit Area",
      am: "ሰሚት አካባቢ የሚገኝ ዱፕሌክስ",
    },
    location: {
      en: "Summit, Addis Ababa",
      am: "ሰሚት፣ አዲስ አበባ",
    },
    available: {
      en: "May 2026",
      am: "ሜይ 2026",
    },
    description: {
      en: "A modern duplex in the sought-after Summit area with open-plan living space and designer interiors.",
      am: "ክፍት የሆነ የሳሎን አሠራር እና በዲዛይነር የተዋበ የውስጥ ክፍል ያለው፣ ተፈላጊ በሆነው ሰሚት አካባቢ የሚገኝ ዘመናዊ ዱፕሌክስ።",
    },
    surroundings: {
      en: "Near Friendship Park, top restaurants, and international organisations.",
      am: "የወዳጅነት ፓርክ፣ ምርጥ ምግብ ቤቶች እና ዓለም አቀፍ ድርጅቶች አቅራቢያ።",
    },
    transport: {
      en: "Easy access to Ring Road. 10 min to Bole and city centre.",
      am: "ወደ ቀለበት መንገድ ቀላል መዳረሻ። ወደ ቦሌ እና መሃል ከተማ 10 ደቂቃ።",
    },
  },
  "985c030c-e278-476c-ac24-049b8977ddda": {
    title: {
      en: "Luxury Villa in Bole",
      am: "ቦሌ የሚገኝ የቅንጦት ቪላ",
    },
    location: {
      en: "Bole, Addis Ababa",
      am: "ቦሌ፣ አዲስ አበባ",
    },
    available: {
      en: "Immediately",
      am: "ወዲያውኑ",
    },
    description: {
      en: "A beautifully designed 5-bedroom luxury villa in the heart of Bole. Features marble floors, an open-plan kitchen, floor-to-ceiling windows, and a private garden.",
      am: "በቦሌ እምብርት ውስጥ በሚያምር ሁኔታ የተነደፈ ባለ 5 መኝታ ክፍል የቅንጦት ቪላ። የእብነበረድ ወለሎች፣ ክፍት ኩሽና፣ ከወለል እስከ ጣሪያ የሚደርሱ መስኮቶች እና የግል የአትክልት ስፍራ አለው።",
    },
    surroundings: {
      en: "Close to Bole Medhanialem Church, Edna Mall, and top international restaurants.",
      am: "ለቦሌ መድኃኔዓለም ቤተ ክርስቲያን፣ ለኤድና ሞል እና ለምርጥ ዓለም አቀፍ ምግብ ቤቶች ቅርብ።",
    },
    transport: {
      en: "5 min to Bole International Airport. Light rail station within 10 min walk.",
      am: "ወደ ቦሌ ዓለም አቀፍ አውሮፕላን ማረፊያ 5 ደቂቃ። የቀላል ባቡር ጣቢያ በ10 ደቂቃ የእግር ጉዞ ርቀት ላይ።",
    },
  },
  "c3545d8d-f231-420a-bacf-fa15106876a2": {
    title: {
      en: "Studio near Meskel Square",
      am: "መስቀል አደባባይ አቅራቢያ የሚገኝ ስቱዲዮ",
    },
    location: {
      en: "Meskel Square, Addis Ababa",
      am: "መስቀል አደባባይ፣ አዲስ አበባ",
    },
    available: {
      en: "Immediately",
      am: "ወዲያውኑ",
    },
    description: {
      en: "A stylish compact studio with built-in storage, modern bathroom, and an open kitchenette.",
      am: "አብሮ የተሠራ የማስቀመጫ ቦታ፣ ዘመናዊ መታጠቢያ ቤት እና ክፍት አነስተኛ ኩሽና ያለው ውብና የተመጣጠነ ስቱዲዮ።",
    },
    surroundings: {
      en: "Steps from Meskel Square, National Theatre, and trendy Bole Road cafés.",
      am: "ከመስቀል አደባባይ፣ ከብሔራዊ ቴአትር እና ከዘመናዊ የቦሌ መንገድ ካፌዎች በቅርብ ርቀት ላይ።",
    },
    transport: {
      en: "Meskel Square light rail station at doorstep. Multiple bus routes available.",
      am: "የመስቀል አደባባይ የቀላል ባቡር ጣቢያ በር ላይ። የተለያዩ የአውቶቡስ መስመሮች ይገኛሉ።",
    },
  },
  "f23c928a-6567-4f88-8eab-ad43bada621b": {
    title: {
      en: "Penthouse in Kazanchis",
      am: "ካዛንቺስ የሚገኝ ፔንትሃውስ",
    },
    location: {
      en: "Kazanchis, Addis Ababa",
      am: "ካዛንቺስ፣ አዲስ አበባ",
    },
    available: {
      en: "June 2026",
      am: "ጁን 2026",
    },
    description: {
      en: "An exclusive top-floor penthouse with sweeping 360° views of Addis Ababa. Features a private rooftop terrace and designer kitchen.",
      am: "የአዲስ አበባን ሰፊ 360° ዕይታ የሚያሳይ ልዩ የላይኛው ወለል ፔንትሃውስ። የግል የጣሪያ ላይ በረንዳ እና በዲዛይነር የተሠራ ኩሽና አለው።",
    },
    surroundings: {
      en: "Walking distance to Hilton Hotel, AU headquarters, and Meskel Square.",
      am: "ወደ ሂልተን ሆቴል፣ የአፍሪካ ኅብረት ዋና መሥሪያ ቤት እና መስቀል አደባባይ በእግር የሚያስኬድ ርቀት።",
    },
    transport: {
      en: "Light rail Kazanchis station 3 min walk. Major road access to all parts of the city.",
      am: "የካዛንቺስ የቀላል ባቡር ጣቢያ የ3 ደቂቃ የእግር ጉዞ። ወደ ሁሉም የከተማዋ ክፍሎች የሚያገናኙ ዋና ዋና መንገዶች መዳረሻ።",
    },
  },
};

type Localizable = { id: string; price: string; baseRent?: string } & Partial<Record<TranslatableField, string>>;

const localizePrice = (price: string): string => price.replace(/\/mo\b/, "/ወር");

/** Returns the listing with Amharic text where a current translation exists. */
export const localizeListing = <T extends Localizable>(listing: T, lang: Language): T => {
  if (lang !== "am") return listing;

  const result: T = { ...listing, price: localizePrice(listing.price) };
  if (listing.baseRent) result.baseRent = localizePrice(listing.baseRent);

  const translations = listingsAm[listing.id] ?? {};
  for (const field of Object.keys(translations) as TranslatableField[]) {
    const entry = translations[field];
    if (entry && listing[field]?.trim() === entry.en.trim()) {
      Object.assign(result, { [field]: entry.am });
    }
  }
  return result;
};
