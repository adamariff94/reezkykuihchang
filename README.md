# Reezky Kuih Chang website

Halal bakchang from Kuching. Home page, an order page that ends on WhatsApp with DuitNow QR, and a privacy page.
Built with Next.js, TypeScript and Tailwind. Every page is static. The order form runs in the customer's browser and nothing is stored.

## Weekly changes: edit `lib/shop.ts` only

On GitHub, open `lib/shop.ts`, click the pencil, change it, then **Commit changes**. Vercel puts it live in about a minute.

| To change… | Edit this in `lib/shop.ts` |
|---|---|
| A price | `price: 7` in `chang`, `addons` or `duckRice` |
| Something not ready yet | `price: null` shows "custom order" and it can't be ordered |
| Pre-order dates | Listed in `openDates` (Jan 2027 is set). Or turn on `weekends.on: true` to open every Sat and Sun automatically |
| Not open one weekend day | Add it to `closedDates`: `["2026-12-26"]` |
| Extra date (e.g. a weekday) | `openDates`: `{ date: "2027-02-05" }` (add `cutoff: "2027-02-03 21:00"` for its own cut-off) |
| Mark a date sold out | `openDates`: `{ date: "2026-12-19", soldOut: true }` (weekend dates too) |
| Cut-off rule | Leave out `cutoff` to use `defaultCutoff` (now 5pm, 1 day before) |
| Delivery areas and fees | `delivery.areas`. Delivery by Grab; self-pickup is arranged on WhatsApp. Use `fee: null` for "confirmed on WhatsApp" (Outside Kuching). With that, no QR is shown and the customer pays later |
| QR image | Put the file in `public/images/` and set `qrImage` (now `/images/duitnow-qr-code.png`, the QR alone) and `qrName` (the name shown under it) |
| Story and reviews | `story` and `reviews`. **Real reviews only.** Empty ones are hidden on the live site |

Dates hide by themselves once their cut-off passes, in Kuching time. This happens in the visitor's browser, so you don't need to redeploy.

Search for `TODO` to find every placeholder that still needs real info.

## Photos and logo

| What | Where |
|---|---|
| Hero photo | Put it in `public/images/`, then set `heroImage` in `lib/shop.ts` |
| Menu photos | Put them in `public/images/`, then set `image:` for each item in `lib/shop.ts` |
| "A Thoughtful Gift for Every Occasion" photos | `gallery` in `lib/shop.ts` (photo + caption) |
| Logo | `logoMain` and `logoBadge` in `lib/shop.ts` (both the latest logo now) |
| Favicon | `app/icon.png` (512×512, made from logo 02) |
| Share preview (WhatsApp/Facebook) | Replace `app/opengraph-image.jpg` (1200×630) |

Export JPGs at about 2000px on the long side. Next.js shrinks them and serves WebP/AVIF automatically.

## Wording

The site is in English, product names included (Beef Chang, Chicken Chang), as the owners asked in round 2. Fixed text is in `lib/copy.ts`. The WhatsApp message wording is in `lib/whatsapp.ts`.

## Run it on your computer

```bash
npm install
npm run dev     # http://localhost:3000 (placeholders for story/reviews show here only)
npm test        # price calculator + WhatsApp message tests
npm run build   # same build Vercel runs
```

## Deploy to Vercel

1. Go to vercel.com/new and import the `reezkykuihchang` GitHub repo.
2. Keep the defaults (Framework: Next.js) and click **Deploy**.
3. From then on, every push to `main` goes live automatically, and other branches get preview links.

## Domain: reezkykuihchang.com (Hostinger)

The live address is **https://reezkykuihchang.com**. `www.reezkykuihchang.com` redirects to it.

1. In Vercel, open the project, then **Settings → Domains**. `reezkykuihchang.com` is the main domain and `www.reezkykuihchang.com` redirects to it (already set up).
2. In Hostinger, open **hPanel → Domains → (domain) → DNS / Nameservers**:

| Type | Name | Value |
|---|---|---|
| A | `@` | `216.198.79.1` |
| CNAME | `www` | `d8943e70004555d7.vercel-dns-017.com` |

   Delete any old `A` record on `@` and any old `CNAME` on `www` first, such as Hostinger's parking page.
   If Vercel shows different values on its Domains page, use Vercel's.
3. Wait from a few minutes up to a few hours. Vercel adds HTTPS on its own.
4. The site address used for Google, the sitemap and link previews is `siteUrl` in `lib/shop.ts`.

## Order book (for the owners)

A private order tracker at **yoursite.com/orders**, protected by one shared passcode. No accounts needed.
Code: `public/orders/index.html` (the page) and `app/api/` + `lib/orderBook.ts` (saving orders).

**One-time setup on Vercel** (after the first deploy):
1. Project → **Storage** → **Create** → **Blob** (private) → connect it to this project. This adds `BLOB_READ_WRITE_TOKEN` by itself. (Already done.)
2. Project → **Settings → Environment Variables** → add `ORDER_BOOK_PASSCODE` (at least 6 characters). Give it to the family by phone, not in writing.
3. **Deployments** → latest → **Redeploy**, so the new settings are used.

Changing `ORDER_BOOK_PASSCODE` (then redeploying) signs every phone out.

**Using it**
- **+ New order:** paste the customer's WhatsApp order message, check, save.
- **Move it along:** Check payment → Paid → Packed → Out for delivery → Delivered. **Send update** opens WhatsApp with a ready-made message for that step.
- **Kitchen** tab: how many of each chang to wrap per day, plus special requests.
- **Delivery run** tab: stops by area, map links, an "I'm here" message, and **Copy run sheet** for the driver.
- Website orders carry a ref like `RKC-1112-7KQ4` (delivery day + month + 4 characters).
- Website orders land in the book by themselves (status Check payment) when the customer taps Send on WhatsApp. Storage is Vercel Blob (private store connected to the project; sets BLOB_READ_WRITE_TOKEN). 5 sample orders show the first time; Clear samples removes them for good.
- Prices, add-ons, delivery areas and open dates in the order book come straight from `lib/shop.ts`. Change them there only.
- Website orders are re-priced from `lib/shop.ts` when they arrive, so a changed message can't change the price.

**Storage allowance (free Vercel plan)**
The free plan's Blob storage allows about 2,000 saves and lists and 10,000 reads a month. If it goes over, the order book stops working for 30 days.
The order book is built to stay well under that: it checks for new orders every 2 minutes, and only downloads orders that changed.
Avoid browsing the Blob store in the Vercel dashboard (each click counts). If the shop gets much busier, move to Vercel Pro.

## Security (checked 17 Dec 2026)

What the site does by itself:
- HTTPS only (HSTS), security headers and a Content Security Policy on every page (`next.config.ts`).
- The order book (`/orders`) only runs its own script, is never cached, and is hidden from Google.
- Sign-in: 6 tries per 15 minutes per phone, 60 for everyone together, a pause after each wrong try.
  A signed-in phone stays signed in for 60 days, then asks for the passcode again.
- Orders and owner actions are only accepted from the site's own pages. Website orders are re-priced
  from `lib/shop.ts`, must be for an open date, and are capped per phone and in total.

What only the owner can do (Vercel → project → Settings → Environment Variables):
- Use a passcode of 12+ characters for `ORDER_BOOK_PASSCODE`, tick **Sensitive**, and limit it to
  **Production**. Changing it signs every phone out. Redeploy after changing it.
- Vercel → project → Firewall → add a Rate Limit rule: path `/api/session`, 10 requests per 10 minutes
  per IP, then deny (stops passcode guessing across all servers).
- Keep 2-factor sign-in on for the GitHub, Vercel and Hostinger accounts.
