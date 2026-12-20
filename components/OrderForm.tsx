"use client";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { t } from "@/lib/copy";
import { useBintuluState, useOpenDates } from "./useOpenDates";
import { CustomDateNote } from "./CustomDateNote";
import { Stepper } from "./Stepper";
import { shop as kuchingShop } from "@/lib/shop";
import { bintuluShop } from "@/lib/bintulu";
import Link from "next/link";
import { CustomOrderButton } from "./CustomOrder";
import { calculate, type Cart } from "@/lib/pricing";
import { formatDay, formatCutoff, cutoffFor } from "@/lib/dates";
import { formatRM, toSen } from "@/lib/money";
import { bookEntry, buildMessage, makeOrderRef, whatsappLink } from "@/lib/whatsapp";
import { SectionTitle } from "./Brand";
import { CountUp, SentBurst, StepSlide } from "./Fx";
import { googleCalendarLink } from "@/lib/calendar";
import { BintuluBanner } from "./BintuluBanner";

/* Guided checkout: 1 Date → 2 Order → 3 Delivery → 4 Review & pay.
   One step on screen at a time; the bar at the bottom always shows the total and the next action.
   The phone's back button goes to the previous step. Nothing is saved anywhere. */

type Step = 1 | 2 | 3 | 4;
const card = "rounded-3xl border-2 border-maroon/15 bg-white p-4 min-[400px]:p-5";
const input = "mt-1 w-full rounded-2xl border-2 border-maroon/30 bg-cream px-4 py-3 text-lg focus:border-maroon focus:outline-none";

function StepHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="font-display text-2xl font-extrabold text-maroon-dark">{children}</h2>;
}

function Progress({ step, reachable, go }: { step: Step; reachable: number; go: (s: Step) => void }) {
  return (
    <ol className="mt-5 grid grid-cols-4 gap-1" aria-label="Order steps">
      {t.stepNames.map((name, i) => {
        const n = (i + 1) as Step;
        const done = n < step;
        const current = n === step;
        const canGo = n <= reachable && !current;
        return (
          <li key={name} className="relative flex flex-col items-center">
            {i > 0 && <span className={`absolute top-5 right-1/2 h-0.5 w-full ${n <= step ? "bg-gold" : "bg-maroon/15"}`} aria-hidden="true" />}
            <button
              type="button"
              disabled={!canGo}
              onClick={() => go(n)}
              aria-current={current ? "step" : undefined}
              className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 font-display text-lg font-extrabold transition ${
                current ? "scale-110 border-gold bg-gold text-maroon-dark" : done ? "border-gold bg-maroon-dark text-gold" : "border-maroon/20 bg-white text-ink/50"
              }`}
            >
              {done ? "✓" : n}
            </button>
            <span className={`mt-1 text-xs font-bold ${current ? "text-maroon" : "text-ink/70"}`}>{name}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Row({ label, onEdit, children }: { label: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-maroon/10 py-3 last:border-0">
      <div className="min-w-0">
        <p className="text-xs font-extrabold tracking-wide text-maroon uppercase">{label}</p>
        <div className="mt-0.5">{children}</div>
      </div>
      <button type="button" onClick={onEdit} className="h-10 shrink-0 rounded-full border-2 border-maroon/30 px-4 text-sm font-bold text-maroon">
        {t.edit}
      </button>
    </div>
  );
}

const BINTULU = bintuluShop();

/** /bintulu: the same checkout, with Bintulu's day, prices and areas. Shows a "closed" note once the cut-off passes. */
export function BintuluOrder() {
  const state = useBintuluState();
  if (state === null) return <main className="min-h-[70vh]" />;
  if (state === "open") return <OrderForm bintulu />;
  const cutoff = formatCutoff(cutoffFor(BINTULU.openDates[0], BINTULU));
  return (
    <main className="champagne-bg min-h-[70vh] px-4 py-10 text-ink">
      <div className="mx-auto max-w-xl text-center">
        <SectionTitle as="h1">{state === "closed" ? t.bt.closedTitle : t.bt.offTitle}</SectionTitle>
        <p className="mt-3 text-lg">{state === "closed" ? t.bt.closedText(cutoff) : t.bt.offText}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/order" className="press inline-flex min-h-12 items-center rounded-full bg-chili px-6 font-extrabold text-white shadow-[0_3px_0_#8e1b1b]">{t.bt.kuching}</Link>
          <a href={`https://instagram.com/${kuchingShop.instagram}`} target="_blank" rel="noopener" className="inline-flex min-h-12 items-center rounded-full border-2 border-maroon px-6 font-bold text-maroon">@{kuchingShop.instagram}</a>
        </div>
      </div>
    </main>
  );
}

export function OrderForm({ bintulu = false }: { bintulu?: boolean }) {
  // Bintulu open order: same steps, its own date, menu and areas (lib/shop.ts → bintulu)
  const shop = bintulu ? BINTULU : kuchingShop;
  const dates = useOpenDates(shop);
  const [step, setStep] = useState<Step>(1);
  const [date, setDate] = useState("");
  const [cart, setCart] = useState<Cart>({ chang: {}, duckRice: {}, areaId: "" });
  const [customer, setCustomer] = useState({ name: "", phone: "", address: "", notes: "" });
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  // Made once, when the customer reaches Review & pay (never during render)
  const [refCode, setRefCode] = useState("");

  const price = useMemo(() => calculate(cart, shop), [cart, shop]);
  const chosenDate = dates?.find((d) => d.date === date && !d.soldOut);
  const area = shop.delivery.areas.find((a) => a.id === cart.areaId);

  // What still blocks each step
  const need: Record<1 | 2 | 3, string[]> = {
    1: chosenDate ? [] : ["date"],
    2: price.problems.filter((p) => p !== "noArea"),
    3: [
      ...(area ? [] : [bintulu ? "noAreaBt" : "noArea"]),
      ...(customer.name.trim() ? [] : ["name"]),
      ...(customer.phone.replace(/\D/g, "").length >= 9 ? [] : ["phone"]),
      ...(customer.address.trim() || area?.noAddress ? [] : ["address"]),
    ],
  };
  const reachable = need[1].length ? 1 : need[2].length ? 2 : need[3].length ? 3 : 4;
  const ready = reachable === 4;

  // Step changes go into browser history, so the phone's back button steps back
  const go = (s: Step) => {
    if (s === 4 && !refCode) setRefCode(makeOrderRef("2000-01-01").slice(-4));
    setStep(s);
    try {
      history.pushState({ orderStep: s }, "");
    } catch {}
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  useEffect(() => {
    try {
      history.replaceState({ orderStep: 1 }, "");
    } catch {}
    const onPop = (e: PopStateEvent) => {
      const s = e.state?.orderStep;
      if (s) setStep(s as Step);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  // If something earlier becomes invalid (e.g. a date sells out), fall back to that step
  const shown: Step = step > reachable ? (reachable as Step) : step;

  const set = (group: "chang" | "duckRice", id: string, n: number) =>
    setCart((c) => ({ ...c, [group]: { ...c[group], [id]: n } }));

  // Ref follows the chosen date: RKC-DDMM-XXXX
  const orderRef = refCode && date ? `RKC-${date.slice(8, 10)}${date.slice(5, 7)}-${refCode}` : undefined;
  const message = ready ? buildMessage({ shop, date, cart, price, customer, orderRef }) : "";

  // Tapping "Send on WhatsApp" also notes the order in the owners' order book (as "Check payment").
  // Runs in the background, so WhatsApp opens straight away. Tapping twice doesn't add it twice.
  const send = () => {
    setSent(true);
    if (!orderRef) return;
    try {
      fetch("/api/orders/new", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookEntry({ shop, date, cart, price, customer, orderRef })),
      }).catch(() => {});
    } catch {}
  };
  const blockers = shown < 4 ? need[shown as 1 | 2 | 3] : [];

  const copyAmount = async () => {
    try {
      await navigator.clipboard.writeText((price.totalSen / 100).toFixed(2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <main>
      {/* Brand header with progress */}
      <div className="champagne-bg px-4 pt-6 pb-6 text-ink">
        <div className="mx-auto max-w-2xl">
          {bintulu ? (
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- the owners' poster, shown whole */}
              <img src={kuchingShop.bintulu.poster.src} alt="Reezky Kuih Chang open order Bintulu poster" width={kuchingShop.bintulu.poster.w} height={kuchingShop.bintulu.poster.h} className="h-auto w-24 shrink-0 rounded-2xl border-2 border-gold min-[400px]:w-28" />
              <div className="min-w-0">
                <p className="text-xs font-extrabold tracking-wide text-chili uppercase">{t.bt.flag}</p>
                <SectionTitle as="h1">{t.bt.title}</SectionTitle>
              </div>
            </div>
          ) : (
            <SectionTitle as="h1">{t.orderTitle}</SectionTitle>
          )}
          <p className="mt-2 text-ink/85">
            {bintulu
              ? t.bt.sub(formatDay(kuchingShop.bintulu.date), formatCutoff(cutoffFor(shop.openDates[0], shop)))
              : t.orderSub}
          </p>
          {!bintulu && <BintuluBanner compact />}
          <Progress step={shown} reachable={reachable} go={go} />
        </div>
      </div>

      <div className="mx-auto max-w-2xl space-y-4 px-4 pt-5 pb-8">
        {/* Chosen date stays visible after step 1 */}
        {shown > 1 && chosenDate && (
          <button type="button" onClick={() => go(1)} className="flex w-full items-center gap-2 rounded-full border-2 border-chili/30 bg-white px-4 py-2 text-left">
            <span className="h-2.5 w-2.5 rounded-full bg-chili" />
            <span className="font-extrabold text-chili">{formatDay(chosenDate.date)}</span>
            <span className="ml-auto text-sm font-bold text-maroon">{t.edit}</span>
          </button>
        )}

        <StepSlide step={shown}>
        {/* ---------- 1. DATE ---------- */}
        {shown === 1 && (
          <section key={shown} className={card}>
            <StepHeading>{bintulu ? t.bt.s1 : t.s1}</StepHeading>
            {dates === null ? (
              <div className="mt-3 grid gap-3" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => <div key={i} className="h-[86px] animate-pulse rounded-2xl bg-cream" />)}
                <div className="h-5" />
              </div>
            ) : dates.length === 0 ? (
              <p className="mt-3">
                {t.noOpen}{" "}
                <a className="font-bold text-maroon underline" href={`https://instagram.com/${shop.instagram}`} target="_blank" rel="noopener">@{shop.instagram}</a>
              </p>
            ) : (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {dates.map((d) => (
                  <button
                    key={d.date}
                    type="button"
                    disabled={d.soldOut}
                    onClick={() => {
                      setDate(d.date);
                      setTimeout(() => go(2), 180); // small pause so the tap is seen
                    }}
                    aria-pressed={date === d.date}
                    className={`flex min-h-16 items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left transition ${
                      d.soldOut ? "cursor-not-allowed border-ink/10 opacity-50" : date === d.date ? "border-chili bg-chili/5" : "border-maroon/20 active:scale-[.98]"
                    }`}
                  >
                    <span>
                      <span className="block font-display text-xl font-extrabold text-chili">{formatDay(d.date)}</span>
                      {!d.soldOut && <span className="text-sm">{t.cutoffAt}: {formatCutoff(d.cutoffAt)}</span>}
                    </span>
                    {d.soldOut ? (
                      <span className="rounded bg-ink px-2 py-1 text-sm font-bold text-white">{t.soldOut}</span>
                    ) : bintulu ? (
                      <span className="shrink-0 rounded-full bg-chili px-4 py-2 font-extrabold text-white shadow-[0_3px_0_#8e1b1b]">{t.bt.start} ›</span>
                    ) : (
                      <span className="text-2xl text-maroon" aria-hidden="true">›</span>
                    )}
                  </button>
                ))}
                {shop.delivery.startTime && <p className="text-sm sm:col-span-2">{t.deliveryFrom(shop.delivery.startTime)}</p>}
              </div>
            )}
          </section>
        )}

        {/* ---------- 2. ORDER ---------- */}
        {shown === 2 && (
          <section key={shown} className={card}>
            <StepHeading>{t.s2}</StepHeading>
            <p className="text-sm">{t.minNote(shop.minChang)}</p>
            <div className="mt-3 space-y-4">
              {shop.changGroups.map((g) => (
                <div key={g.id} className="overflow-hidden rounded-2xl border-2 border-gold/50">
                  <div className="flex items-center gap-3 bg-gold/15 px-3 py-2.5">
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl border-2 border-gold/60 min-[400px]:h-14 min-[400px]:w-14">
                      <Image src={g.image} alt="" fill className="object-cover" sizes="64px" />
                    </span>
                    <p className="font-display text-xl leading-tight font-extrabold text-maroon-dark">{g.name}</p>
                  </div>
                  <div className="divide-y divide-maroon/10 px-3">
                    {shop.chang.filter((c) => c.group === g.id).map((c) => (
                      <div key={c.id} className="flex items-center justify-between gap-3 py-2.5">
                        <div className="min-w-0">
                          <p className="leading-tight font-bold">{c.option}</p>
                          <p className="font-extrabold text-chili">{formatRM(toSen(c.price))}</p>
                        </div>
                        <Stepper label={c.name} value={cart.chang[c.id] ?? 0} onChange={(n) => set("chang", c.id, n)} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Custom orders: not part of this pre-order, each opens its own WhatsApp sheet (Kuching only) */}
            {!bintulu && (<>
            <div className="mt-6 border-t-2 border-dashed border-gold/60 pt-4">
              <p className="font-display text-xl leading-tight font-extrabold text-maroon-dark">{t.customTitle}</p>
              <p className="text-sm">{t.customSub(shop.customOrders.minQty)}</p>
            </div>
            <div className="mt-1">
              {shop.duckRice.map((d) => (
                <div key={d.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                  <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl border-2 border-gold/60 bg-champagne min-[400px]:h-14 min-[400px]:w-14">
                    <Image src={d.image} alt="" fill className={d.image === shop.logoMain ? "object-contain p-1" : "object-cover"} sizes="64px" />
                  </span>
                  <div>
                    <p className="font-display text-lg leading-tight font-extrabold">{d.name}</p>
                    <p className="text-sm">{d.desc}</p>
                    <div className="font-bold text-chili">{d.price === null ? (
                      <CustomOrderButton item={d.name} unitPrice={d.customPrice} className="mt-1" />
                    ) : formatRM(toSen(d.price))}</div>
                  </div>
                  </div>
                  {d.price !== null && <Stepper label={d.name} value={cart.duckRice[d.id] ?? 0} onChange={(n) => set("duckRice", d.id, n)} />}
                </div>
              ))}
            </div>
            <CustomDateNote className="mt-2" />
            </>)}
          </section>
        )}

        {/* ---------- 3. DELIVERY + DETAILS ---------- */}
        {shown === 3 && (
          <section key={shown} className={card}>
            <StepHeading>{bintulu ? t.bt.s3 : t.s3}</StepHeading>
            {shop.delivery.startTime && <p className="text-sm">{t.deliveryFrom(shop.delivery.startTime)}</p>}
            <div className="mt-3 space-y-4">
              <label className="block font-bold">
                {bintulu ? t.bt.chooseArea : t.chooseArea}
                <select className={input} value={cart.areaId} onChange={(e) => setCart((c) => ({ ...c, areaId: e.target.value }))}>
                  <option value="">Choose…</option>
                  {shop.delivery.areas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.note ? a.name : `${a.name}: ${a.fee === null ? t.feeTbc : formatRM(toSen(a.fee))}`}
                    </option>
                  ))}
                </select>
                {area && <span className="mt-1 block text-sm font-normal">{area.note ?? (area.fee === null ? t.feeNotAddedOutside : t.feeAdded)}</span>}
              </label>
              <label className="block font-bold">
                {t.name}
                <input className={input} autoComplete="name" value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} />
              </label>
              <label className="block font-bold">
                {t.phone}
                <input className={input} type="tel" inputMode="tel" autoComplete="tel" placeholder="012-345 6789" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} />
              </label>
              {!area?.noAddress && <label className="block font-bold">
                {bintulu ? t.bt.address : t.address}
                <textarea className={input} rows={3} autoComplete="street-address" value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} />
              </label>}
              <label className="block font-bold">
                {t.notes}
                <textarea className={input} rows={2} placeholder={t.notesPh} value={customer.notes} onChange={(e) => setCustomer({ ...customer, notes: e.target.value })} />
              </label>
            </div>
          </section>
        )}

        {/* ---------- 4. REVIEW & PAY ---------- */}
        {shown === 4 && (
          <>
            {sent && (
              <div className="rounded-3xl border-2 border-[#1fa855] bg-[#117a41]/10 p-5 text-center" role="status">
                <SentBurst logo={shop.logoMain} />
                <p className="mt-2 font-display text-xl font-extrabold text-maroon-dark">{t.sentTitle}</p>
                <p className="mt-1">{t.sentText}</p>
                <p className="mt-2 text-sm text-ink/75">{t.sentAgain}</p>
                {/* Save the delivery day in the customer's own calendar (nothing personal inside) */}
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <a
                    href={`/api/calendar?date=${date}${orderRef ? `&ref=${orderRef}` : ""}`}
                    className="press inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-maroon bg-white px-4 font-bold text-maroon"
                  >
                    <span aria-hidden="true">📅</span> {t.addCal}
                  </a>
                  <a href={googleCalendarLink(date, shop.name, orderRef)} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center px-3 text-sm font-bold text-maroon underline">
                    {t.addCalGoogle}
                  </a>
                </div>
              </div>
            )}

            <section key={shown} className={card}>
              <StepHeading>{t.s4}</StepHeading>
              <div className="mt-2">
                <Row label={t.stepNames[1]} onEdit={() => go(2)}>
                  <ul>
                    {price.lines.map((l) => (
                      <li key={l.id} className="flex justify-between gap-4">
                        <span>{l.name} × {l.qty}</span>
                        <span className="tabular-nums">{formatRM(l.totalSen)}</span>
                      </li>
                    ))}
                  </ul>
                </Row>
                <Row label={t.stepNames[2]} onEdit={() => go(3)}>
                  <p className="font-bold">{area?.name}</p>
                  <p className="text-sm whitespace-pre-line">{customer.address}</p>
                  <p className="text-sm">{customer.name} · {customer.phone}</p>
                  {customer.notes.trim() && <p className="text-sm text-ink/75">“{customer.notes}”</p>}
                </Row>
              </div>
              <div className="mt-2 space-y-1 rounded-2xl bg-cream p-4">
                <p className="flex justify-between"><span>{t.subtotal}</span><span className="tabular-nums">{formatRM(price.itemsSen)}</span></p>
                <p className="flex justify-between gap-3">
                  <span className="shrink-0">{t.deliveryFee}</span>
                  {price.deliverySen === null ? <span className="text-right text-sm">{area?.noAddress ? t.bt.feeCollect : area?.riderFee ? t.bt.feeRider : t.feeSeparate}</span> : <span className="tabular-nums">{formatRM(price.deliverySen)}</span>}
                </p>
                <p className="flex justify-between font-display text-2xl font-extrabold text-chili">
                  <span>{t.total}</span>
                  <span className="tabular-nums">{formatRM(price.totalSen)}</span>
                </p>
              </div>
            </section>

            {(
              <section className={`${card} text-center`}>
                <p className="text-xs font-extrabold tracking-wide text-maroon uppercase">A · {t.payA}</p>
                <p className="mt-1 font-display text-3xl font-extrabold text-chili">{t.scanToPay(formatRM(price.totalSen))}</p>
                {/* eslint-disable-next-line @next/next/no-img-element -- plain img so long-press "save image" works on phones */}
                <img src={shop.qrImage} alt="DuitNow QR" width={681} height={684} className="mx-auto mt-3 h-auto w-full max-w-[260px] rounded-2xl border-4 border-[#ED2C67] bg-white" />
                <p className="mt-2 text-xs font-bold tracking-wide text-ink/70 uppercase">Pay to</p>
                <p className="font-extrabold text-maroon-dark">{shop.qrName}</p>
                <p className="mt-2 text-sm">{t.qrHelp}</p>
                <button type="button" onClick={copyAmount} className="mt-3 h-11 rounded-full border-2 border-maroon px-5 font-bold text-maroon">
                  {copied ? t.copied : `${t.copyAmount}: ${(price.totalSen / 100).toFixed(2)}`}
                </button>
                <div className="mt-5 border-t-2 border-dashed border-gold pt-4">
                  <p className="text-xs font-extrabold tracking-wide text-maroon uppercase">B · {t.payB}</p>
                  <p className="mt-1">{t.attachNote}</p>
                  <a
                    href={whatsappLink(shop.whatsapp, message)}
                    target="_blank"
                    rel="noopener"
                    onClick={send}
                    className="mt-4 flex min-h-14 items-center justify-center rounded-full bg-[#117a41] px-5 text-lg font-extrabold text-white shadow-[0_4px_0_#0b5a2f]"
                  >
                    {t.send}
                  </a>
                </div>
              </section>
            )}
          </>
        )}
        </StepSlide>
      </div>

      {/* ---------- Bottom action bar: total + one clear next action ---------- */}
      <div className="sticky bottom-0 z-10 border-t-4 border-gold bg-maroon-dark px-4 py-3 text-cream">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          {shown > 1 && (
            <button type="button" onClick={() => history.length > 1 ? history.back() : go((shown - 1) as Step)} className="h-12 w-12 shrink-0 rounded-full border-2 border-cream/40 text-xl font-bold" aria-label={t.back}>
              ‹
            </button>
          )}
          <div className="min-w-0 flex-1">
            <p className="font-display text-2xl leading-none font-extrabold tabular-nums">
              <CountUp sen={price.totalSen} format={formatRM} />
              {price.feeToBeConfirmed && !area?.noAddress && <span className="text-sm">{area?.riderFee ? t.bt.plusRider : " + delivery"}</span>}
            </p>
            <p className="mt-1 truncate text-xs font-bold text-gold">
              {blockers.length ? (bintulu && blockers[0] === "date" ? t.bt.tapStart : t.problems[blockers[0]]) : price.changCount ? t.chang(price.changCount) : t.total}
            </p>
          </div>
          {shown < 4 ? (
            <button
              type="button"
              disabled={blockers.length > 0}
              onClick={() => go((shown + 1) as Step)}
              className="press h-12 shrink-0 rounded-full bg-chili px-5 font-extrabold text-white shadow-[0_3px_0_#8e1b1b] disabled:bg-cream/20 disabled:text-cream/60 disabled:shadow-none"
            >
              {t.next[shown - 1]}
            </button>
          ) : (
            <a
              href={whatsappLink(shop.whatsapp, message)}
              target="_blank"
              rel="noopener"
              onClick={send}
              className="flex h-12 shrink-0 items-center rounded-full bg-[#117a41] px-5 font-extrabold text-white shadow-[0_3px_0_#0b5a2f]"
            >
              {t.sendShort}
            </a>
          )}
        </div>
      </div>
    </main>
  );
}
