"use client";
/* "Custom order" button + a short two-step sheet.
   Step 1: how many, when, occasion, area (big tap targets, no typing except the date).
   Step 2: name, phone, address. Then WhatsApp opens with a complete, tidy message for the owners. */
import { useEffect, useRef, useState } from "react";
import { shop } from "@/lib/shop";
import { t } from "@/lib/copy";
import { buildCustomMessage, customBookEntry, makeOrderRef, whatsappLink, type CustomOrder as Form, type CustomPricing } from "@/lib/whatsapp";
import { formatRM, toSen } from "@/lib/money";
import { customDateRange, isCustomDate, formatDayShort } from "@/lib/dates";

// min-w-0 + appearance-none: iPhone date fields otherwise ignore the width and spill out of the sheet
const input = "mt-1 block w-full min-w-0 appearance-none rounded-2xl border-2 border-maroon/30 bg-cream px-4 py-3 text-lg focus:border-maroon focus:outline-none";
const label = "block font-bold";
const MIN = shop.customOrders.minQty;
const QTY_CHIPS = [MIN, 30, 50, 100];

// iPhone Safari ignores min/max on date fields, so a day outside the range snaps to the nearest allowed day
function clampDate(v: string, r: { min: string; max: string }) {
  if (!v || !r.min) return v;
  return v < r.min ? r.min : v > r.max ? r.max : v;
}

function chip(on: boolean) {
  return `press rounded-full border-2 px-4 py-2 text-base font-bold ${on ? "border-maroon bg-maroon text-white" : "border-maroon/25 bg-white text-maroon-dark"}`;
}

export function CustomOrderButton({ item, unitPrice, className = "" }: { item: string; unitPrice?: number; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [copied, setCopied] = useState(false);
  const [orderRef, setOrderRef] = useState("");
  // Any day of the week in the custom-order window (shop.customOrders), worked out when the sheet opens
  const [range, setRange] = useState({ min: "", max: "" });
  const [f, setF] = useState<Form>({ item, qty: String(MIN), date: "", occasion: "", area: "", name: "", phone: "", address: "", notes: "" });
  const put = (k: keyof Form, v: string) => setF((o) => ({ ...o, [k]: v }));
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => put(k, e.target.value);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      titleRef.current?.focus(); // focus the title, not the close button (no ring on open)
    }
    if (!open && d.open) d.close();
  }, [open]);

  const qty = Number(f.qty) || 0;
  const missing1 = qty < 1 ? t.custom.needQty : qty < MIN ? t.custom.minQty(MIN) : !f.date ? t.custom.needDate
    : !isCustomDate(f.date, shop, new Date()) ? (shop.closedDates.includes(f.date) ? t.custom.closedDay : t.custom.fromDate(formatDayShort(range.min))) : !f.area ? t.custom.needArea : "";
  const missing2 = !f.name.trim() ? t.custom.needName : f.phone.replace(/\D/g, "").length < 9 ? t.custom.needPhone : !f.address.trim() ? t.custom.needAddress : "";
  // Same prices as the menu. The Grab delivery fee is never added: it's settled on WhatsApp before sending out.
  const unitSen = unitPrice ? toSen(unitPrice) : 0;
  const pricing: CustomPricing | undefined = unitSen ? { unitSen, itemsSen: unitSen * qty, totalSen: unitSen * qty } : undefined;
  const payLater = !pricing;
  const waHref = whatsappLink(shop.whatsapp, buildCustomMessage(f, pricing, orderRef || undefined));
  const openWa = () => window.open(waHref, "_blank", "noopener");
  const copyAmount = async () => {
    if (!pricing) return;
    try { await navigator.clipboard.writeText((pricing.totalSen / 100).toFixed(2)); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };

  // Tapping "Send" also saves the order in the owners' order book (as "Check payment", Grab fee to set).
  // Runs in the background so WhatsApp opens straight away; the same ref twice is ignored by the server.
  const sendToBook = () => {
    setStep(4);
    if (!orderRef || !pricing) return;
    try {
      fetch("/api/orders/new", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify(customBookEntry(f, orderRef, unitSen)) }).catch(() => {});
    } catch {}
  };

  const next = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1 && !missing1) setStep(2);
    else if (step === 2 && !missing2) {
      if (pricing) { if (!orderRef.startsWith(makeOrderRef(f.date).slice(0, 8))) setOrderRef(makeOrderRef(f.date)); setStep(3); }
      else { openWa(); setStep(4); }
    }
  };

  return (
    <>
      <button type="button" onClick={() => { setStep(1); setRange(customDateRange(shop, new Date())); setOpen(true); }} className={`press inline-flex min-h-11 items-center rounded-full bg-[#117a41] px-4 text-sm font-extrabold text-white shadow-[0_3px_0_#0b5a2f] ${className}`}>
        {t.customCta}
      </button>
      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
        className="sheet m-0 mt-auto w-full max-w-none overflow-hidden rounded-t-3xl border-t-4 border-gold bg-white p-0 text-ink backdrop:bg-maroon-dark/60 sm:m-auto sm:max-w-md sm:rounded-3xl sm:border-4"
        aria-labelledby={`co-${item}`}
      >
        <form onSubmit={next} className="flex max-h-[90dvh] flex-col">
          {/* Header: compact, with a step indicator */}
          <div className="flex items-start gap-3 border-b border-maroon/10 px-5 pt-3 pb-3">
            <div className="min-w-0 flex-1">
              <div className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-maroon/15 sm:hidden" aria-hidden="true" />
              <p className="text-xs font-extrabold tracking-wide text-maroon uppercase">
                {t.comingSoon}{step < 4 && ` · ${t.custom.stepOf(step)}`}
              </p>
              <h2 ref={titleRef} tabIndex={-1} id={`co-${item}`} className="font-display text-xl leading-tight font-extrabold text-maroon-dark outline-none">{item}</h2>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="press mt-4 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-maroon/10 text-lg font-bold text-maroon" aria-label="Close">×</button>
          </div>

          {/* Body scrolls; the button below stays put */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
            {step === 1 && (
              <div key="s1" className="anim-step space-y-5">
                <div>
                  <p className={label}>{t.custom.qty} <span className="font-normal text-ink/60">· {t.custom.minQty(MIN).toLowerCase()}</span></p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {QTY_CHIPS.map((n) => <button key={n} type="button" className={chip(qty === n)} onClick={() => put("qty", String(n))}>{n}</button>)}
                    <input aria-label={t.custom.qtyOther} className="w-24 min-w-0 rounded-full border-2 border-maroon/25 bg-cream px-4 py-2 text-base font-bold focus:border-maroon focus:outline-none" type="number" inputMode="numeric" min={MIN} placeholder={t.custom.qtyOther} value={QTY_CHIPS.includes(qty) ? "" : f.qty} onChange={set("qty")} />
                  </div>
                </div>
                <fieldset>
                  <legend className={label}>{t.custom.date}</legend>
                  <input className={input} type="date" min={range.min} max={range.max} value={f.date} onChange={(e) => put("date", clampDate(e.target.value, range))} />
                </fieldset>
                <div>
                  <p className={label}>{t.custom.occasion} <span className="font-normal text-ink/60">{t.custom.optional}</span></p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {t.custom.occasions.map((o) => <button key={o} type="button" className={chip(f.occasion === o)} onClick={() => put("occasion", f.occasion === o ? "" : o)}>{o}</button>)}
                  </div>
                </div>
                <div>
                  <p className={label}>{t.chooseArea}</p>
                  <div className="mt-2 grid gap-2">
                    {shop.delivery.areas.map((a) => (
                      <button key={a.id} type="button" className={`${chip(f.area === a.name)} rounded-2xl text-left`} onClick={() => put("area", a.name)}>{a.name}</button>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {step === 2 && (
              <div key="s2" className="anim-step space-y-4">
                <label className={label}>{t.name}
                  <input className={input} autoComplete="name" value={f.name} onChange={set("name")} />
                </label>
                <label className={label}>{t.phone}
                  <input className={input} type="tel" inputMode="tel" autoComplete="tel" placeholder="012-345 6789" value={f.phone} onChange={set("phone")} />
                </label>
                <label className={label}>{t.address}
                  <textarea className={input} rows={2} autoComplete="street-address" value={f.address} onChange={set("address")} />
                </label>
                <label className={label}>{t.notes}
                  <textarea className={input} rows={2} placeholder={t.custom.notesPh} value={f.notes} onChange={set("notes")} />
                </label>
                <p className="text-xs text-ink/70">{t.custom.privacy}</p>
              </div>
            )}
            {step === 3 && pricing && (
              <div key="s3" className="anim-step space-y-3">
                <div className="rounded-2xl bg-cream p-4">
                  <p className="flex justify-between gap-3"><span>{f.qty} × {formatRM(unitSen)}</span><span className="tabular-nums">{formatRM(pricing.itemsSen)}</span></p>
                  <p className="flex justify-between gap-3"><span className="shrink-0">{t.deliveryGrab}</span><span className="text-right text-sm">{t.feeSeparate}</span></p>
                  <p className="mt-1 flex justify-between gap-3 border-t border-maroon/15 pt-1 font-display text-xl font-extrabold text-maroon-dark"><span>{t.total}</span><span className="tabular-nums">{formatRM(pricing.totalSen)}</span></p>
                </div>
                {payLater ? (
                  <p className="rounded-2xl bg-gold/20 p-4">{t.payLater}</p>
                ) : (
                  <div className="text-center">
                    <p className="text-xs font-extrabold tracking-wide text-maroon uppercase">A · {t.payA}</p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-chili">{t.scanToPay(formatRM(pricing.totalSen))}</p>
                    {/* eslint-disable-next-line @next/next/no-img-element -- plain img so long-press "save image" works on phones */}
                    <img src={shop.qrImage} alt="DuitNow QR" width={681} height={684} className="mx-auto mt-2 h-auto w-full max-w-[220px] rounded-2xl border-4 border-[#ED2C67] bg-white" />
                    <p className="mt-1 text-xs font-bold tracking-wide text-ink/70 uppercase">Pay to</p>
                    <p className="font-extrabold text-maroon-dark">{shop.qrName}</p>
                    <p className="mt-1 text-sm">{t.qrHelp}</p>
                    <button type="button" onClick={copyAmount} className="press mt-2 h-11 rounded-full border-2 border-maroon px-5 font-bold text-maroon">
                      {copied ? t.copied : `${t.copyAmount}: ${(pricing.totalSen / 100).toFixed(2)}`}
                    </button>
                    <p className="mt-4 border-t-2 border-dashed border-gold pt-3 text-xs font-extrabold tracking-wide text-maroon uppercase">B · {t.payB}</p>
                    <p className="text-sm">{t.attachNote}</p>
                  </div>
                )}
              </div>
            )}
            {step === 4 && (
              <div key="s4" className="anim-step py-6 text-center">
                <p className="font-display text-2xl font-extrabold text-maroon-dark">{t.sentTitle}</p>
                <p className="mt-2">{t.custom.sentText}</p>
              </div>
            )}
          </div>

          {/* Pinned action bar (above the iPhone home bar) */}
          <div className="flex items-center gap-3 border-t border-maroon/10 bg-white px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {(step === 2 || step === 3) && (
              <button type="button" onClick={() => setStep((step - 1) as 1 | 2)} className="press h-12 w-12 shrink-0 rounded-full border-2 border-maroon/30 text-xl font-bold text-maroon" aria-label={t.back}>‹</button>
            )}
            {step < 3 ? (
              <button type="submit" disabled={!!(step === 1 ? missing1 : missing2)} className="press flex h-12 flex-1 flex-col items-center justify-center rounded-full bg-[#117a41] px-4 text-lg leading-tight font-extrabold text-white shadow-[0_4px_0_#0b5a2f] disabled:bg-ink/15 disabled:text-ink/60 disabled:shadow-none">
                <span>{(step === 1 ? missing1 : missing2) || (step === 1 ? t.custom.next : pricing ? t.custom.toPay : t.custom.send)}</span>
              </button>
            ) : step === 3 ? (
              <a href={waHref} target="_blank" rel="noopener" onClick={sendToBook} className="press flex h-12 flex-1 items-center justify-center rounded-full bg-[#117a41] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#0b5a2f]">{t.send}</a>
            ) : (
              <button type="button" onClick={openWa} className="press flex h-12 flex-1 items-center justify-center rounded-full bg-[#117a41] text-lg font-extrabold text-white shadow-[0_4px_0_#0b5a2f]">{t.custom.again}</button>
            )}
          </div>
        </form>
      </dialog>
    </>
  );
}
