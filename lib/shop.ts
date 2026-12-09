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
   - Every name has { bm: "...", en: "..." }.
   ===================================================================== */

export type Text = { bm: string; en: string };

export const shop = {
  name: "Reezky Kuih Chang",
  siteUrl: "https://reezkykuihchang.com", // TODO: real domain
  instagram: "reezkykuihchang",
  whatsapp: "60125850767", // country code + number, no "+" or spaces
  whatsappDisplay: "+60 12-585 0767",
  city: "Kuching, Sarawak",

  // TODO: confirm. "Halal" on its own is meant for JAKIM/JAIN-certified food.
  halalLabel: { bm: "Produk Muslim · Halal", en: "Muslim product · Halal" } as Text,

  // Their DuitNow QR image, saved in /public. No account numbers in text, ever.
  qrImage: "/images/duitnow-qr-placeholder.svg", // TODO: "/images/duitnow-qr.png"

  minChang: 2,

  // ---------------- MENU ----------------
  chang: [
    {
      id: "beef",
      name: { bm: "Chang Daging", en: "Beef Chang" },
      desc: { bm: "Pulut wangi dengan inti daging berempah.", en: "Fragrant sticky rice with spiced beef filling." },
      price: 7,
      image: "/images/menu-placeholder.svg", // TODO: real photo
    },
    {
      id: "chicken",
      name: { bm: "Chang Ayam", en: "Chicken Chang" },
      desc: { bm: "Pulut wangi dengan inti ayam.", en: "Fragrant sticky rice with chicken filling." },
      price: 6,
      image: "/images/menu-placeholder.svg", // TODO: real photo
    },
  ],

  // Charged per chang piece (customer picks how many pieces get it)
  addons: [
    { id: "peanut", name: { bm: "Kacang tumbuk", en: "Ground peanuts" }, price: 0.5 },
    { id: "saltedEgg", name: { bm: "Kuning telur masin", en: "Salted egg yolk" }, price: null }, // TODO: price
  ] as Addon[],

  duckRice: [
    {
      id: "duck",
      name: { bm: "Nasi Itik", en: "Duck Rice" },
      desc: { bm: "TODO: saiz portion", en: "TODO: portion size" },
      price: null, // TODO: price
      image: "/images/menu-placeholder.svg", // TODO: real photo
    },
  ] as MenuItem[],

  // ---------------- OPEN ORDER DATES ----------------
  // Only dates listed here show. They hide by themselves after the cut-off.
  //   cutoff: leave out to use defaultCutoff.
  //   soldOut: true → shows "Habis / Sold out", can't be picked.
  openDates: [
    { date: "2026-12-11", cutoff: "2026-12-10 21:00", soldOut: false }, // TODO: confirm cut-off
    { date: "2026-12-12", cutoff: "2026-12-10 21:00", soldOut: false }, // TODO: confirm cut-off
  ] as OpenDate[],

  // Used when a date has no cutoff: 9pm, 2 days before.
  defaultCutoff: { daysBefore: 2, time: "21:00" }, // TODO: confirm rule

  // ---------------- DELIVERY & PICKUP ----------------
  delivery: {
    startTime: "10am",
    areas: [
      // TODO: real areas and fees
      { id: "area-a", name: { bm: "Kuching: Kawasan A (TODO)", en: "Kuching: Area A (TODO)" }, fee: 5 },
      { id: "area-b", name: { bm: "Kuching: Kawasan B (TODO)", en: "Kuching: Area B (TODO)" }, fee: 8 },
      { id: "miri", name: { bm: "Hantar ke Miri", en: "Send-out to Miri" }, fee: null },
      { id: "bintulu", name: { bm: "Hantar ke Bintulu", en: "Send-out to Bintulu" }, fee: null },
    ] as Area[],
  },

  pickup: {
    enabled: true, // TODO: confirm
    location: { bm: "TODO: lokasi pickup", en: "TODO: pickup location" } as Text,
    time: { bm: "TODO: masa pickup", en: "TODO: pickup time" } as Text,
  },

  // ---------------- HOMEPAGE TEXT ----------------
  // TODO: the family story. Leave "" to hide the section on the live site.
  story: { bm: "", en: "" } as Text,

  // REAL customer reviews only. Never invent. Empty list = section hidden.
  // Example: { quote: { bm: "...", en: "..." }, name: "Kak Ana, Kuching" }
  reviews: [] as { quote: Text; name: string }[],
};

export type Addon = { id: string; name: Text; price: number | null };
export type MenuItem = { id: string; name: Text; desc: Text; price: number | null; image: string };
export type OpenDate = { date: string; cutoff?: string; soldOut?: boolean };
export type Area = { id: string; name: Text; fee: number | null };
export type Shop = typeof shop;
