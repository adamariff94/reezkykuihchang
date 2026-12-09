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
  siteUrl: "https://reezkykuihchang.com", // TODO: real domain
  instagram: "reezkykuihchang",
  whatsapp: "60125850767", // country code + number, no "+" or spaces
  whatsappDisplay: "+60 12-585 0767",
  city: "Kuching, Sarawak",

  // TODO: confirm. "Halal" on its own is meant for JAKIM/JAIN-certified food.
  halalLabel: "Muslim product · Halal",

  // Their DuitNow QR image, saved in /public. No account numbers in text, ever.
  qrImage: "/images/duitnow-qr-placeholder.svg", // TODO: "/images/duitnow-qr.png"

  minChang: 2,

  // ---------------- MENU ----------------
  chang: [
    {
      id: "beef",
      name: "Chang Daging",
      desc: "Beef chang: fragrant sticky rice with a spiced beef filling.",
      price: 7,
      image: "/images/chang-daging.jpg",
    },
    {
      id: "chicken",
      name: "Chang Ayam",
      desc: "Chicken chang: fragrant sticky rice with a savoury chicken filling.",
      price: 6,
      image: "/images/chang-ayam.jpg",
    },
  ],

  // Charged per chang piece (customer picks how many pieces get it)
  addons: [
    { id: "peanut", name: "Ground peanuts", price: 0.5 },
    { id: "saltedEgg", name: "Salted egg yolk", price: null }, // TODO: price
  ] as Addon[],

  duckRice: [
    {
      id: "duck",
      name: "Nasi Itik",
      desc: "Duck rice. TODO: portion size",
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

  // ---------------- DELIVERY (delivery only, no self-pickup) ----------------
  delivery: {
    startTime: "10am",
    areas: [
      // TODO: real areas and fees
      { id: "area-a", name: "Kuching: Area A (TODO)", fee: 5 },
      { id: "area-b", name: "Kuching: Area B (TODO)", fee: 8 },
      { id: "miri", name: "Send-out to Miri", fee: null },
      { id: "bintulu", name: "Send-out to Bintulu", fee: null },
    ] as Area[],
  },


  // ---------------- HOMEPAGE PHOTOS ----------------
  heroImage: "/images/chang-cut-open.jpg",
  // "From our kitchen" photo strip. Add/remove photos here (put files in public/images).
  gallery: [
    { src: "/images/chang-bunch.jpg", caption: "Ready to go in the pot" },
    { src: "/images/chang-filling.jpg", caption: "Filling every leaf" },
    { src: "/images/chang-in-hand.jpg", caption: "Wrapped and tied" },
    { src: "/images/sambal.jpg", caption: "Sambal Kuih Chang" },
  ],

  // ---------------- HOMEPAGE TEXT ----------------
  // TODO: the family story. Leave "" to hide the section on the live site.
  story: "",

  // REAL customer reviews only. Never invent. Empty list = section hidden.
  // Example: { quote: "...", name: "Kak Ana, Kuching" }
  reviews: [] as { quote: string; name: string }[],
};

export type Addon = { id: string; name: string; price: number | null };
export type MenuItem = { id: string; name: string; desc: string; price: number | null; image: string };
export type OpenDate = { date: string; cutoff?: string; soldOut?: boolean };
export type Area = { id: string; name: string; fee: number | null };
export type Shop = typeof shop;
