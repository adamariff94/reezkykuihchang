/* =====================================================================
   REEZKY KUIH CHANG: SHOP SETTINGS
   ---------------------------------------------------------------------
   This is the ONE file to edit for weekly changes:
   prices, open-order dates, cut-offs, sold out, delivery areas and fees.

   Quick rules
   - Anything marked TODO is waiting for real info.
   - price: null  →  shown as "coming soon" and can't be ordered yet.
   - fee: null    →  "fee confirmed on WhatsApp" (no QR shown, pay later).
   - Times are Kuching time. Format: "YYYY-MM-DD HH:MM" (24-hour).
   - Every name has "...".
   ===================================================================== */

export const shop = {
  name: "Reezky Kuih Chang",
  // The site's main web address, used for Google and for link previews on WhatsApp and Facebook.
  // Vercel fills this in by itself with the live domain (it switches to the real domain once one is added there).
  siteUrl: process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://reezkykuihchang.vercel.app",
  instagram: "reezkykuihchang",
  facebook: "https://www.facebook.com/reezkykuihchang", // TODO: confirm the exact Facebook page link
  facebookName: "Reezky Kuih Chang",
  whatsapp: "60125850767", // country code + number, no "+" or spaces
  whatsappDisplay: "+60 12-585 0767",
  city: "Kuching, Sarawak",

  // TODO: confirm. "Halal" on its own is meant for JAKIM/JAIN-certified food.
  halalLabel: "Muslim product · Halal",

  // Their DuitNow QR image, saved in /public. No account numbers in text, ever.
  qrImage: "/images/duitnow-qr-code.png", // just the QR code, cropped from their bank QR
  qrName: "NUR PATRICIA NEITA BINTI ATIEN", // the name customers see when they scan, shown under the QR

  // Logos: 01 = main logo (header, hero, add-ons), 02 = round badge (footer, coming-soon items)
  logoMain: "/images/logo-01.webp",
  logoBadge: "/images/logo-02.webp",

  minChang: 2,

  // ---------------- MENU ----------------
  chang: [
    {
      id: "beef",
      name: "Chang Daging",
      desc: "Traditional glutinous rice dumpling filled with flavourful, tender beef, wrapped in fragrant bamboo leaves.",
      price: 7,
      image: "/images/chang-daging.jpg",
    },
    {
      id: "chicken",
      name: "Chang Ayam",
      desc: "Traditional glutinous rice dumpling filled with savoury, tender chicken, wrapped in fragrant bamboo leaves.",
      price: 6,
      image: "/images/chang-ayam.jpg",
    },
  ],

  // Charged per chang piece (customer picks how many pieces get it)
  addons: [
    { id: "peanut", name: "Ground peanuts", price: 0.5 },
    { id: "saltedEgg", name: "Salted egg yolk", price: 1 },
  ] as Addon[],

  // Other items. price: null → shown as "Coming soon" with the round logo, can't be ordered yet.
  duckRice: [
    { id: "duck", name: "Nasi Itik", desc: "Duck rice.", price: null, image: "/images/logo-02.webp" },
    { id: "curryPuff", name: "Karipap", desc: "Curry puff.", price: null, image: "/images/logo-02.webp" },
  ] as MenuItem[],

  // ---------------- OPEN ORDER DATES ----------------
  // Every Saturday and Sunday for the next few weeks opens by itself, so customers can pre-order.
  //   weeksAhead: how far ahead to show weekends.  on: false → only the dates listed below.
  weekends: { on: false, weeksAhead: 4 },

  // Weekend days you're NOT taking orders (holidays, a break). Format "YYYY-MM-DD".
  closedDates: [] as string[],

  // Extra dates (e.g. a weekday before Raya), or a weekend date with its own cut-off or sold out.
  // They hide by themselves after the cut-off.
  //   cutoff: leave out to use defaultCutoff.
  //   soldOut: true → shows "Sold out", can't be picked (works on weekend dates too).
  openDates: [
    // January 2027 pre-order dates (from the owners)
    { date: "2027-01-01" }, { date: "2027-01-02" },
    { date: "2027-01-08" }, { date: "2027-01-09" },
    { date: "2027-01-15" }, { date: "2027-01-16" },
    { date: "2027-01-22" }, { date: "2027-01-23" },
    { date: "2027-01-29" }, { date: "2027-01-30" },
    // Examples:
    // { date: "2027-02-05" },                            // a Friday before CNY, default cut-off
    // { date: "2026-12-19", soldOut: true },             // weekend fully booked
    // { date: "2026-12-20", cutoff: "2026-12-17 21:00" }, // weekend with its own cut-off
  ] as OpenDate[],

  // Used when a date has no cutoff: orders close 5pm, 1 day before.
  defaultCutoff: { daysBefore: 1, time: "17:00" },

  // ---------------- DELIVERY (delivery only, no self-pickup) ----------------
  delivery: {
    startTime: "10am",
    areas: [
      { id: "city-a", name: "Kuching City A (within 10 km)", fee: 9 },
      { id: "city-b", name: "Kuching City B (10 to 25 km)", fee: 13 },
      { id: "outside", name: "Outside Kuching", fee: null },
    ] as Area[],
  },


  // ---------------- HOMEPAGE PHOTOS ----------------
  heroImage: "/images/hero-chang.jpg",
  // "Gifts for every occasion" photos with captions. Add/remove here (put files in public/images).
  gallery: [
    { src: "/images/gift-01.jpg", caption: "A tradition worth sharing, a taste worth remembering" },
    { src: "/images/gift-02.jpg", caption: "Tradition in every wrap, love in every bite" },
    { src: "/images/gift-03.jpg", caption: "Traditional recipe, authentic taste" },
  ],

  // "Gatherings & events" photos (shown in full, never cropped, because some have text on them)
  events: [
    { src: "/images/event-favourite.jpg", w: 1100, h: 1143, alt: "Beef and chicken bak chang, which one is your favourite?" },
    { src: "/images/event-kiosk.jpg", w: 1200, h: 800, alt: "Reezky Kuih Chang kiosk with hanging chang, for events" },
    { src: "/images/event-poster.jpg", w: 900, h: 1350, alt: "Reezky Kuih Chang poster: especially for events and gatherings" },
    { src: "/images/event-process.jpg", w: 1200, h: 800, alt: "Our traditional process: prepare, wrap and fill, fold and tie, cook slowly" },
  ],

  // ---------------- HOMEPAGE TEXT ----------------
  // The family story. One blank line between paragraphs. Leave "" to hide the section.
  story: `It all began 10 years ago, with a simple passion to keep alive our family's traditional Kuih Chang recipe, handed down through generations.

What started as a monthly affair for family and close friends soon grew in popularity. Word spread across Kuching, then to other areas in Sarawak, and eventually flew over to West Malaysia.

Today, Reezky Kuih Chang is proud to offer Halal Kuih Chang, enjoyed and trusted by many.

Now everyone can serve Kuih Chang during festivals, parties and gatherings, sharing a cherished Sarawak tradition with family and friends, near and far.`,

  // REAL customer reviews only. Never invent. Empty list = section hidden.
  // Example: { quote: "...", name: "Kak Ana, Kuching" }
  reviews: [] as { quote: string; name: string }[],
};

export type Addon = { id: string; name: string; price: number | null };
export type MenuItem = { id: string; name: string; desc: string; price: number | null; image: string };
export type OpenDate = { date: string; cutoff?: string; soldOut?: boolean };
export type Area = { id: string; name: string; fee: number | null };
export type Shop = typeof shop;
