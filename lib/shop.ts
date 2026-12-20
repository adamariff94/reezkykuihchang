/* =====================================================================
   REEZKY KUIH CHANG: SHOP SETTINGS
   ---------------------------------------------------------------------
   This is the ONE file to edit for weekly changes:
   prices, open-order dates, cut-offs, sold out, delivery areas and fees.

   Quick rules
   - Anything marked TODO is waiting for real info.
   - price: null  →  shown as "custom order" and can't be ordered yet.
   - fee: null    →  "fee confirmed on WhatsApp" (no QR shown, pay later).
   - Times are Kuching time. Format: "YYYY-MM-DD HH:MM" (24-hour).
   - Every name has "...".
   ===================================================================== */

export const shop = {
  name: "Reezky Kuih Chang",
  // The site's main web address, used for Google and for link previews on WhatsApp and Facebook.
  // www.reezkykuihchang.com and reezkykuihchang.vercel.app both send visitors here.
  siteUrl: "https://reezkykuihchang.com",
  instagram: "reezkykuihchang",
  facebook: "https://www.facebook.com/share/1KGHZ7aAFU/", // their Facebook page (share link from the owners)
  facebookName: "Reezky Kuih Chang",
  whatsapp: "60125850767", // country code + number, no "+" or spaces
  whatsappDisplay: "+60 12-585 0767",
  city: "Kuching, Sarawak",

  // TODO: confirm. "Halal" on its own is meant for JAKIM/JAIN-certified food.
  halalLabel: "Muslim product · Halal",

  // Their DuitNow QR image, saved in /public. No account numbers in text, ever.
  qrImage: "/images/duitnow-qr-code.png", // just the QR code, cropped from their bank QR
  qrName: "NUR PATRICIA NEITA BINTI ATIEN", // the name customers see when they scan, shown under the QR

  // Logo (logo.reezky.latest from the owners), used everywhere: header, hero, menu, footer, 404
  logoMain: "/images/logo-latest.webp",
  logoBadge: "/images/logo-latest.webp",

  minChang: 2,

  // ---------------- MENU ----------------
  // Each filling is its own menu item, so customers pick exactly what they want.
  // group: which photo + heading it sits under on the order page ("beef" or "chicken").
  // option: the short label shown under that heading. name: what the WhatsApp message and order book show.
  // To change a price, change price. To stop selling one, delete its line.
  changGroups: [
    {
      id: "beef",
      name: "Beef Chang",
      desc: "Traditional glutinous rice dumpling filled with flavourful, tender beef, wrapped in fragrant bamboo leaves.",
      image: "/images/chang-daging.jpg",
    },
    {
      id: "chicken",
      name: "Chicken Chang",
      desc: "Traditional glutinous rice dumpling filled with savoury, tender chicken, wrapped in fragrant bamboo leaves.",
      image: "/images/chang-ayam.jpg",
    },
  ] as ChangGroup[],

  chang: [
    { id: "beef", group: "beef", option: "Original", name: "Beef Chang", price: 7 },
    { id: "beef-peanut", group: "beef", option: "With ground peanuts", name: "Beef Chang with Ground Peanuts", price: 7.5 },
    { id: "beef-egg", group: "beef", option: "With salted egg yolk", name: "Beef Chang with Salted Egg Yolk", price: 8 },
    { id: "beef-peanut-egg", group: "beef", option: "With peanuts & salted egg yolk", name: "Beef Chang with Ground Peanuts & Salted Egg Yolk", price: 8.5 },
    { id: "chicken", group: "chicken", option: "Original", name: "Chicken Chang", price: 6 },
    { id: "chicken-peanut", group: "chicken", option: "With ground peanuts", name: "Chicken Chang with Ground Peanuts", price: 6.5 },
    { id: "chicken-egg", group: "chicken", option: "With salted egg yolk", name: "Chicken Chang with Salted Egg Yolk", price: 7 },
    { id: "chicken-peanut-egg", group: "chicken", option: "With peanuts & salted egg yolk", name: "Chicken Chang with Ground Peanuts & Salted Egg Yolk", price: 7.5 },
  ] as ChangItem[],

  // Custom orders: price: null keeps them out of the normal order form; they're ordered through the
  // custom-order sheet instead. customPrice = price per piece there (same as the menu), paid up front.
  duckRice: [
    { id: "beefCustom", name: "Beef Chang (brown grass string)", desc: "Tied with natural brown grass string. Perfect for gifts and events.", price: null, customPrice: 7, image: "/images/chang-beef-custom.jpg" },
    { id: "chickenCustom", name: "Chicken Chang (green string)", desc: "Tied with green string. Perfect for gifts and events.", price: null, customPrice: 6, image: "/images/chang-chicken-custom.jpg" },
  ] as MenuItem[],

  // Custom orders (client, 2026-12-17): any day of the week, minimum 15 pieces.
  //   daysNotice: earliest date = today + this many days (3 = order on Mon for Thu or later).
  //   3 days gives time to buy fresh ingredients, wrap 15+ by hand and boil them. Shown on the site automatically.
  //   daysAhead: how far ahead customers can pick. closedDates below also apply.
  customOrders: { minQty: 15, daysNotice: 3, daysAhead: 90 },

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

  // ---------------- DELIVERY (self-pickup can be arranged on WhatsApp) ----------------
  delivery: {
    startTime: "10am",
    areas: [
      { id: "city-a", name: "Kuching City A (within 10 km)", fee: 9 },
      { id: "city-b", name: "Kuching City B (10 to 25 km)", fee: 13 },
      { id: "outside", name: "Outside Kuching", fee: null },
    ] as Area[],
  },


  // ---------------- BINTULU OPEN ORDER (one day only) ----------------
  // A separate pre-order at reezkykuihchang.com/bintulu, flown by air from Kuching (client, 2026-12-20).
  // It switches itself on and off by the clock, no redeploy needed:
  //   - orders close at cutoff (Wed 6 Jan, 5pm Kuching time)
  //   - after showUntil the homepage banner disappears and the site is back to normal.
  // To run it again: change date, cutoff, showUntil (and prices). on: false hides it straight away.
  bintulu: {
    on: true,
    date: "2027-01-07", // Thursday, delivery or collection
    cutoff: "2027-01-06 17:00",
    showUntil: "2027-01-07 23:59",
    minChang: 2,
    poster: { src: "/images/bintulu-open-order.jpg", w: 1199, h: 1312 },
    // Bintulu prices: beef RM9, chicken RM8, ground peanuts +50 sen, salted egg yolk +RM1
    chang: [
      { id: "bt-beef", group: "beef", option: "Original", name: "Bintulu Beef Chang", price: 9 },
      { id: "bt-beef-peanut", group: "beef", option: "With ground peanuts", name: "Bintulu Beef Chang with Ground Peanuts", price: 9.5 },
      { id: "bt-beef-egg", group: "beef", option: "With salted egg yolk", name: "Bintulu Beef Chang with Salted Egg Yolk", price: 10 },
      { id: "bt-beef-peanut-egg", group: "beef", option: "With peanuts & salted egg yolk", name: "Bintulu Beef Chang with Peanuts & Salted Egg Yolk", price: 10.5 },
      { id: "bt-chicken", group: "chicken", option: "Original", name: "Bintulu Chicken Chang", price: 8 },
      { id: "bt-chicken-peanut", group: "chicken", option: "With ground peanuts", name: "Bintulu Chicken Chang with Ground Peanuts", price: 8.5 },
      { id: "bt-chicken-egg", group: "chicken", option: "With salted egg yolk", name: "Bintulu Chicken Chang with Salted Egg Yolk", price: 9 },
      { id: "bt-chicken-peanut-egg", group: "chicken", option: "With peanuts & salted egg yolk", name: "Bintulu Chicken Chang with Peanuts & Salted Egg Yolk", price: 9.5 },
    ] as ChangItem[],
    // Client: the rider cost in Bintulu is borne by the customer. They tell customers the
    // collection point and the rider fee themselves on WhatsApp, so the site never adds a fee.
    areas: [
      {
        id: "bt-collect", name: "Bintulu: self-collect", fee: null, noAddress: true,
        note: "We'll WhatsApp you the collection point and time.",
        msgNote: "none, self-collect (collection point to be confirmed on WhatsApp)",
      },
      {
        id: "bt-rider", name: "Bintulu: rider delivery", fee: null, riderFee: true,
        note: "The rider fee in Bintulu is paid by you. We'll confirm it on WhatsApp.",
        msgNote: "rider fee paid by customer, to be confirmed on WhatsApp",
      },
    ] as Area[],
  },

  // ---------------- HOMEPAGE PHOTOS ----------------
  heroImage: "/images/hero-chang.jpg",
  // "Gifts for every occasion" photos with captions. Add/remove here (put files in public/images).
  gallery: [
    {
      src: "/images/gift-cny-open-orders.jpg",
      caption: "A tradition worth sharing, a taste worth remembering",
      alt: "Reezky Kuih Chang Chinese New Year open orders for open house, gatherings and parties. Custom orders of 15 pieces or more, advance booking required.",
      // Posters have text on them: set the real size so the photo is shown in full, never cropped
      width: 1199,
      height: 1312,
    },
  ],

  // "Gatherings & events" photos (shown in full, never cropped, because some have text on them)
  events: [
    { src: "/images/event-favourite.jpg", w: 1100, h: 1143, alt: "Beef and chicken bak chang, which one is your favourite?" },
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

export type ChangGroup = { id: string; name: string; desc: string; image: string };
export type ChangItem = { id: string; group: string; option: string; name: string; price: number };
export type MenuItem = { id: string; name: string; desc: string; price: number | null; customPrice?: number; image: string };
export type OpenDate = { date: string; cutoff?: string; soldOut?: boolean };
export type Area = {
  id: string; name: string; fee: number | null;
  /** Shown under the choice on the order page. */ note?: string;
  /** Written after "Delivery fee:" in the WhatsApp message. */ msgNote?: string;
  /** Collection: no address needed. */ noAddress?: boolean;
  /** The customer pays the rider (not "+ delivery" on the total). */ riderFee?: boolean;
};
export type Shop = typeof shop;
