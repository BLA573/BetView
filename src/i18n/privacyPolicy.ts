// Text of the privacy policy. Keep it true to what the site really does: if a
// form, service or cookie is added or removed, update both languages and the date.
interface PrivacySection {
  id: string;
  title: string;
  paragraphs: string[];
  items?: { label?: string; text: string }[];
}

interface PrivacyText {
  title: string;
  updated: string;
  intro: string;
  back: string;
  sections: PrivacySection[];
  emailLabel: string;
  phoneLabel: string;
}

export const privacyPolicy: Record<"en" | "am", PrivacyText> = {
  en: {
    title: "Privacy Policy",
    updated: "Last updated: 26 December 2026",
    intro: "BetView is an Ethiopian property marketplace. This page explains what information we collect when you use betview.et, why we need it, who sees it, and how you can ask us to correct or delete it.",
    back: "Back",
    sections: [
      {
        id: "information-we-collect",
        title: "Information we collect",
        paragraphs: [
          "We collect the information you give us, and a small amount of technical information needed to run the site.",
        ],
        items: [
          { label: "Your account", text: "your name, email address and password. Passwords are stored in protected (hashed) form, so we cannot read them." },
          { label: "Agency accounts", text: "the agency name, phone number and, if you give it, the licence number. Agencies can also add a public email, website, logo and description." },
          { label: "Listings", text: "property details, prices, locations, photos and links to 360° tours." },
          { label: "Inquiries and visit requests", text: "your name, email, phone number, message, and the date and time you would like to visit." },
          { label: "Demo and scan requests", text: "the contact details and property details you enter in the form." },
          { label: "Saved properties and alerts", text: "the listings you save or follow while signed in." },
          { label: "Payments", text: "the plan and payment method you choose, and the CBE or Telebirr receipt you upload. We do not ask for bank card numbers." },
          { label: "Technical information", text: "the services that host the site receive details such as your IP address, browser type and the pages you visit." },
        ],
      },
      {
        id: "how-we-use-information",
        title: "How we use it",
        paragraphs: [
          "We use your information to:",
        ],
        items: [
          { text: "create your account and keep you signed in" },
          { text: "show listings and pass your inquiries and visit requests to the right agency" },
          { text: "email you about visit requests and your account" },
          { text: "review agencies and listings, check payments and manage plans" },
          { text: "find problems, prevent fraud and see which pages are used, so we can improve the site" },
        ],
      },
      {
        id: "data-sharing",
        title: "Who we share it with",
        paragraphs: [
          "We do not sell your personal information. We share it only as described here, or when the law requires it.",
          "When you send an inquiry or visit request, the agency responsible for that listing receives your contact details and message. Published listings and agency profiles are public.",
          "We also rely on these services to run the site:",
        ],
        items: [
          { label: "Supabase", text: "stores accounts, listings, requests and uploaded files." },
          { label: "Vercel", text: "hosts the website and gives us visitor statistics." },
          { label: "EmailJS", text: "sends demo requests and visit emails." },
          { label: "Google and OpenStreetMap", text: "provide the maps. Google also provides the fonts." },
          { label: "360° tour providers", text: "show the tour when you open one on a listing. They have their own privacy policies." },
        ],
      },
      {
        id: "storage-on-your-device",
        title: "Storage on your device",
        paragraphs: [
          "We use your browser's storage to keep you signed in and to remember your language and light or dark theme. Dashboards also use one cookie to remember whether the side menu is open. We do not use advertising cookies.",
          "You can clear this storage in your browser settings. If you do, you will need to sign in again. Maps and 360° tours come from other companies, which may use their own cookies.",
        ],
      },
      {
        id: "data-retention-security",
        title: "How long we keep it and how we protect it",
        paragraphs: [
          "We keep your information while your account is open. If you ask us to delete your account, we remove your personal information within 30 days, except records we must keep by law, such as payment records.",
          "The site uses an encrypted connection, and access rules limit who can see private information. Payment receipts are not public. No online service can promise complete security, so please use a strong password that you do not use elsewhere.",
        ],
      },
      {
        id: "your-choices",
        title: "Your choices",
        paragraphs: [
          "You can ask us for a copy of your personal information, or ask us to correct or delete it. Email us from the address on your account so we can confirm that it is you.",
        ],
      },
      {
        id: "international-transfers",
        title: "Where information is stored",
        paragraphs: [
          "Some of the services listed above store or process information outside Ethiopia.",
        ],
      },
      {
        id: "childrens-privacy",
        title: "Age limit",
        paragraphs: [
          "BetView is for people aged 18 or over. If you believe a child has given us personal information, contact us and we will delete it.",
        ],
      },
      {
        id: "changes-to-policy",
        title: "Changes to this policy",
        paragraphs: [
          "If we change this policy, we will publish the new version here and update the date at the top. This policy is governed by the laws of Ethiopia.",
        ],
      },
      {
        id: "contact-us",
        title: "Contact us",
        paragraphs: [
          "For any question or request about your information, contact BetView:",
        ],
      },
    ],
    emailLabel: "Email",
    phoneLabel: "Phone",
  },
  am: {
    title: "የግላዊነት ፖሊሲ",
    updated: "ለመጨረሻ ጊዜ የተሻሻለው፦ ዲሴምበር 26፣ 2026",
    intro: "BetView የኢትዮጵያ የንብረት መገበያያ መድረክ ነው። ይህ ገጽ betview.etን ሲጠቀሙ ምን መረጃ እንደምንሰበስብ፣ ለምን እንደሚያስፈልገን፣ ማን እንደሚያየው እና እንዲስተካከል ወይም እንዲሰረዝ እንዴት መጠየቅ እንደሚችሉ ያብራራል።",
    back: "ተመለስ",
    sections: [
      {
        id: "information-we-collect",
        title: "የምንሰበስበው መረጃ",
        paragraphs: [
          "እርስዎ የሚሰጡንን መረጃ፣ እንዲሁም ድረ-ገጹን ለማስኬድ የሚያስፈልግ አነስተኛ ቴክኒካዊ መረጃ እንሰበስባለን።",
        ],
        items: [
          { label: "መለያዎ", text: "ስምዎ፣ የኢሜይል አድራሻዎ እና የይለፍ ቃልዎ። የይለፍ ቃሎች በተጠበቀ (ሃሽ በተደረገ) መልኩ ስለሚቀመጡ ልናነባቸው አንችልም።" },
          { label: "የኤጀንሲ መለያዎች", text: "የኤጀንሲው ስም፣ ስልክ ቁጥር እና ከሰጡ የፈቃድ ቁጥር። ኤጀንሲዎች ለሕዝብ የሚታይ ኢሜይል፣ ድረ-ገጽ፣ አርማ እና መግለጫም ማከል ይችላሉ።" },
          { label: "የንብረት ማስታወቂያዎች", text: "የንብረት ዝርዝሮች፣ ዋጋዎች፣ መገኛ ቦታዎች፣ ፎቶዎች እና የ360° ጉብኝት አገናኞች።" },
          { label: "የመረጃ እና የጉብኝት ጥያቄዎች", text: "ስምዎ፣ ኢሜይልዎ፣ ስልክ ቁጥርዎ፣ መልዕክትዎ፣ እንዲሁም መጎብኘት የሚፈልጉበት ቀን እና ሰዓት።" },
          { label: "የማሳያ እና የስካን ጥያቄዎች", text: "በቅጹ ውስጥ የሚያስገቧቸው የመገኛ መረጃዎች እና የንብረት ዝርዝሮች።" },
          { label: "የተቀመጡ ንብረቶች እና ማሳወቂያዎች", text: "በመለያዎ ገብተው ሳሉ የሚያስቀምጧቸው ወይም የሚከታተሏቸው ማስታወቂያዎች።" },
          { label: "ክፍያዎች", text: "የመረጡት የአገልግሎት ዕቅድ እና የመክፈያ ዘዴ፣ እንዲሁም የሚጭኑት የCBE ወይም የTelebirr ደረሰኝ። የባንክ ካርድ ቁጥሮችን አንጠይቅም።" },
          { label: "ቴክኒካዊ መረጃ", text: "ድረ-ገጹን የሚያስተናግዱ አገልግሎቶች እንደ አይፒ አድራሻዎ፣ የአሳሽ አይነትዎ እና የሚጎበኟቸው ገጾች ያሉ ዝርዝሮችን ይቀበላሉ።" },
        ],
      },
      {
        id: "how-we-use-information",
        title: "መረጃውን እንዴት እንደምንጠቀምበት",
        paragraphs: [
          "መረጃዎን ለሚከተሉት ዓላማዎች እንጠቀምበታለን፦",
        ],
        items: [
          { text: "መለያዎን ለመፍጠር እና በመለያዎ እንደገቡ እንዲቆዩ ለማድረግ" },
          { text: "የንብረት ማስታወቂያዎችን ለማሳየት፣ እንዲሁም የመረጃ እና የጉብኝት ጥያቄዎችዎን ለሚመለከተው ኤጀንሲ ለማድረስ" },
          { text: "ስለ ጉብኝት ጥያቄዎች እና ስለ መለያዎ በኢሜይል ለማሳወቅ" },
          { text: "ኤጀንሲዎችን እና ማስታወቂያዎችን ለመገምገም፣ ክፍያዎችን ለማረጋገጥ እና የአገልግሎት ዕቅዶችን ለማስተዳደር" },
          { text: "ችግሮችን ለመለየት፣ ማጭበርበርን ለመከላከል እና የትኞቹ ገጾች ጥቅም ላይ እንደሚውሉ በማየት ድረ-ገጹን ለማሻሻል" },
        ],
      },
      {
        id: "data-sharing",
        title: "መረጃውን ለማን እንደምናጋራ",
        paragraphs: [
          "የግል መረጃዎን አንሸጥም። መረጃውን የምናጋራው እዚህ ላይ በተገለጸው መሠረት ወይም ሕግ በሚያስገድድበት ጊዜ ብቻ ነው።",
          "የመረጃ ወይም የጉብኝት ጥያቄ ሲልኩ፣ ለዚያ ማስታወቂያ ኃላፊነት ያለው ኤጀንሲ የመገኛ መረጃዎን እና መልዕክትዎን ይቀበላል። የታተሙ ማስታወቂያዎች እና የኤጀንሲ መገለጫዎች ለሕዝብ ክፍት ናቸው።",
          "ድረ-ገጹን ለማስኬድ በሚከተሉት አገልግሎቶችም እንጠቀማለን፦",
        ],
        items: [
          { label: "Supabase", text: "መለያዎችን፣ ማስታወቂያዎችን፣ ጥያቄዎችን እና የተጫኑ ፋይሎችን ያከማቻል።" },
          { label: "Vercel", text: "ድረ-ገጹን ያስተናግዳል እንዲሁም የጎብኚዎችን ስታቲስቲክስ ይሰጠናል።" },
          { label: "EmailJS", text: "የማሳያ ጥያቄዎችን እና የጉብኝት ኢሜይሎችን ይልካል።" },
          { label: "Google እና OpenStreetMap", text: "ካርታዎቹን ያቀርባሉ። Google የጽሑፍ ቅርጾችንም ያቀርባል።" },
          { label: "የ360° ጉብኝት አቅራቢዎች", text: "በማስታወቂያ ላይ ጉብኝት ሲከፍቱ ያሳያሉ። የራሳቸው የግላዊነት ፖሊሲዎች አሏቸው።" },
        ],
      },
      {
        id: "storage-on-your-device",
        title: "በመሣሪያዎ ላይ የሚቀመጥ መረጃ",
        paragraphs: [
          "በመለያዎ እንደገቡ እንዲቆዩ፣ እንዲሁም ቋንቋዎን እና የብርሃን ወይም የጨለማ ገጽታ ምርጫዎን ለማስታወስ የአሳሽዎን ማከማቻ እንጠቀማለን። ዳሽቦርዶች የጎን ምናሌው ክፍት መሆን አለመሆኑን ለማስታወስ አንድ ኩኪ ይጠቀማሉ። የማስታወቂያ ኩኪዎችን አንጠቀምም።",
          "ይህን ማከማቻ በአሳሽዎ ቅንብሮች ውስጥ ማጽዳት ይችላሉ። ይህን ካደረጉ እንደገና መግባት ይኖርብዎታል። ካርታዎች እና የ360° ጉብኝቶች ከሌሎች ኩባንያዎች የሚመጡ ሲሆን፣ እነሱም የራሳቸውን ኩኪዎች ሊጠቀሙ ይችላሉ።",
        ],
      },
      {
        id: "data-retention-security",
        title: "መረጃውን ለምን ያህል ጊዜ እንደምናቆየው እና እንዴት እንደምንጠብቀው",
        paragraphs: [
          "መለያዎ ክፍት ሆኖ እስካለ ድረስ መረጃዎን እናቆያለን። መለያዎን እንድንሰርዝ ከጠየቁን፣ እንደ የክፍያ መዝገቦች ያሉ በሕግ ማቆየት ከሚኖርብን መዝገቦች በስተቀር፣ የግል መረጃዎን በ30 ቀናት ውስጥ እናስወግዳለን።",
          "ድረ-ገጹ የተመሰጠረ ግንኙነትን ይጠቀማል፣ እንዲሁም የመዳረሻ ደንቦች የግል መረጃን ማን ማየት እንደሚችል ይገድባሉ። የክፍያ ደረሰኞች ለሕዝብ ክፍት አይደሉም። ማንኛውም የኦንላይን አገልግሎት ሙሉ ደህንነትን ቃል ሊገባ ስለማይችል፣ እባክዎ ሌላ ቦታ የማይጠቀሙበትን ጠንካራ የይለፍ ቃል ይጠቀሙ።",
        ],
      },
      {
        id: "your-choices",
        title: "ምርጫዎችዎ",
        paragraphs: [
          "የግል መረጃዎን ቅጂ እንድንሰጥዎ ወይም እንዲስተካከል ወይም እንዲሰረዝ መጠየቅ ይችላሉ። እርስዎ መሆንዎን ማረጋገጥ እንድንችል በመለያዎ ላይ ከተመዘገበው የኢሜይል አድራሻ ይጻፉልን።",
        ],
      },
      {
        id: "international-transfers",
        title: "መረጃ የት እንደሚቀመጥ",
        paragraphs: [
          "ከላይ ከተዘረዘሩት አገልግሎቶች መካከል አንዳንዶቹ መረጃን ከኢትዮጵያ ውጭ ያከማቻሉ ወይም ያስኬዳሉ።",
        ],
      },
      {
        id: "childrens-privacy",
        title: "የዕድሜ ገደብ",
        paragraphs: [
          "BetView ዕድሜያቸው 18 ዓመት ወይም ከዚያ በላይ ለሆኑ ሰዎች ነው። አንድ ሕፃን የግል መረጃ እንደሰጠን ካመኑ፣ ያግኙን፤ እኛም እንሰርዘዋለን።",
        ],
      },
      {
        id: "changes-to-policy",
        title: "በዚህ ፖሊሲ ላይ የሚደረጉ ለውጦች",
        paragraphs: [
          "ይህን ፖሊሲ ከቀየርን፣ አዲሱን እትም እዚህ ላይ እናትማለን፣ እንዲሁም ከላይ ያለውን ቀን እናድሳለን። ይህ ፖሊሲ በኢትዮጵያ ሕጎች ይገዛል።",
        ],
      },
      {
        id: "contact-us",
        title: "ያግኙን",
        paragraphs: [
          "ስለ መረጃዎ ማንኛውም ጥያቄ ወይም መጠይቅ ካለዎት BetViewን ያግኙ፦",
        ],
      },
    ],
    emailLabel: "ኢሜይል",
    phoneLabel: "ስልክ",
  },
};
