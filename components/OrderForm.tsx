"use client";
import { useMemo, useState } from "react";
import { useLang } from "./LangProvider";
import { useOpenDates } from "./useOpenDates";
import { Stepper } from "./Stepper";
import { shop } from "@/lib/shop";
import { calculate, type Cart } from "@/lib/pricing";
import { formatDay, formatCutoff } from "@/lib/dates";
import { formatRM, toSen } from "@/lib/money";
import { buildMessage, whatsappLink } from "@/lib/whatsapp";

const card = "rounded-3xl bg-white p-5 shadow-sm";
const h2 = "font-display text-2xl font-extrabold text-leaf-dark";
const input = "mt-1 w-full rounded-2xl border-2 border-leaf/30 bg-cream px-4 py-3 text-lg focus:border-leaf focus:outline-none";

export function OrderForm() {
  const { lang, t } = useLang();
  const dates = useOpenDates();

  const [date, setDate] = useState("");
  const [cart, setCart] = useState<Cart>({ chang: {}, addons: {}, duckRice: {}, fulfilment: null });
  const [customer, setCustomer] = useState({ name: "", phone: "", address: "", notes: "" });

  const price = useMemo(() => calculate(cart, shop), [cart]);
  const chosenDate = dates?.find((d) => d.date === date && !d.soldOut);
  const isDelivery = cart.fulfilment?.type === "delivery";

  const missing: string[] = [];
  if (!chosenDate) missing.push("date");
  missing.push(...price.problems);
  if (!customer.name.trim()) missing.push("name");
  if (customer.phone.replace(/\D/g, "").length < 9) missing.push("phone");
  if (isDelivery && !customer.address.trim()) missing.push("address");
  const ready = missing.length === 0;

  const set = (group: "chang" | "addons" | "duckRice", id: string, n: number) =>
    setCart((c) => {
      const next = { ...c, [group]: { ...c[group], [id]: n } };
      // keep add-ons from going above the number of chang
      if (group === "chang") {
        const total = Object.values(next.chang).reduce((s, v) => s + v, 0);
        next.addons = Object.fromEntries(Object.entries(next.addons).map(([k, v]) => [k, Math.min(v, total)]));
      }
      return next;
    });

  const message = ready
    ? buildMessage({ shop, lang, date, cart, price, customer })
    : "";

  return (
    <main className="mx-auto max-w-2xl space-y-5 px-4 py-6">
      <h1 className="font-display text-4xl font-extrabold text-leaf-dark">{t.orderTitle}</h1>

      {/* 1. DATE */}
      <section className={card}>
        <h2 className={h2}>{t.s1}</h2>
        {dates === null ? (
          <div className="mt-3 h-16 animate-pulse rounded-2xl bg-cream" />
        ) : dates.length === 0 ? (
          <p className="mt-3">
            {t.noOpen}{" "}
            <a className="font-bold text-leaf underline" href={`https://instagram.com/${shop.instagram}`} target="_blank" rel="noopener">@{shop.instagram}</a>
          </p>
        ) : (
          <div className="mt-3 grid gap-3">
            {dates.map((d) => (
              <label
                key={d.date}
                className={`flex min-h-16 cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-4 ${
                  d.soldOut ? "cursor-not-allowed border-ink/10 opacity-50" : date === d.date ? "border-chili bg-chili/5" : "border-leaf/20"
                }`}
              >
                <span className="flex items-center gap-3">
                  <input type="radio" name="date" className="h-5 w-5 accent-chili" disabled={d.soldOut} checked={date === d.date} onChange={() => setDate(d.date)} />
                  <span>
                    <span className="block text-lg font-extrabold text-chili">{formatDay(d.date, lang)}</span>
                    {!d.soldOut && <span className="text-sm">{t.cutoffAt}: {formatCutoff(d.cutoffAt, lang)}</span>}
                  </span>
                </span>
                {d.soldOut && <span className="rounded bg-ink px-2 py-1 text-sm font-bold text-white">{t.soldOut}</span>}
              </label>
            ))}
            <p className="text-sm">{t.deliveryFrom(shop.delivery.startTime)}</p>
          </div>
        )}
      </section>

      {/* 2. ITEMS */}
      <section className={card}>
        <h2 className={h2}>{t.s2}</h2>
        <p className="text-sm">{t.minNote(shop.minChang)}</p>
        <div className="mt-3 divide-y divide-leaf/10">
          {shop.chang.map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="text-lg font-extrabold">{c.name[lang]}</p>
                <p className="text-lg font-extrabold text-chili">{formatRM(toSen(c.price))}</p>
              </div>
              <Stepper label={c.name[lang]} value={cart.chang[c.id] ?? 0} onChange={(n) => set("chang", c.id, n)} />
            </div>
          ))}
        </div>

        <div className="mt-3 rounded-2xl bg-gold/15 p-4">
          <p className="font-bold">{t.addonsTitle}</p>
          <p className="text-sm">{t.addonHelp}</p>
          {shop.addons.map((a) => (
            <div key={a.id} className="flex items-center justify-between gap-3 py-2">
              <div>
                <p className="font-bold">{a.name[lang]}</p>
                <p className="font-bold text-chili">{a.price === null ? <span className="text-ink/60">{t.comingSoon}</span> : `+${formatRM(toSen(a.price))}`}</p>
              </div>
              {a.price !== null && (
                <Stepper label={a.name[lang]} value={cart.addons[a.id] ?? 0} max={price.changCount} onChange={(n) => set("addons", a.id, n)} />
              )}
            </div>
          ))}
        </div>

        <div className="mt-3">
          {shop.duckRice.map((d) => (
            <div key={d.id} className="flex items-center justify-between gap-3 py-2">
              <div>
                <p className="text-lg font-extrabold">{d.name[lang]}</p>
                <p className="text-sm">{d.desc[lang]}</p>
                <p className="font-bold text-chili">{d.price === null ? <span className="text-ink/60">{t.comingSoon}</span> : formatRM(toSen(d.price))}</p>
              </div>
              {d.price !== null && <Stepper label={d.name[lang]} value={cart.duckRice[d.id] ?? 0} onChange={(n) => set("duckRice", d.id, n)} />}
            </div>
          ))}
        </div>
      </section>

      {/* 3. DELIVERY / PICKUP */}
      <section className={card}>
        <h2 className={h2}>{t.s3}</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setCart((c) => ({ ...c, fulfilment: { type: "delivery", areaId: c.fulfilment?.type === "delivery" ? c.fulfilment.areaId : "" } }))}
            className={`h-14 rounded-2xl border-2 text-lg font-bold ${isDelivery ? "border-leaf bg-leaf text-white" : "border-leaf/30"}`}
            aria-pressed={isDelivery}
          >
            {t.delivery}
          </button>
          {shop.pickup.enabled && (
            <button
              type="button"
              onClick={() => setCart((c) => ({ ...c, fulfilment: { type: "pickup" } }))}
              className={`h-14 rounded-2xl border-2 text-lg font-bold ${cart.fulfilment?.type === "pickup" ? "border-leaf bg-leaf text-white" : "border-leaf/30"}`}
              aria-pressed={cart.fulfilment?.type === "pickup"}
            >
              {t.pickup}
            </button>
          )}
        </div>

        {isDelivery && (
          <label className="mt-4 block font-bold">
            {t.chooseArea}
            <select
              className={input}
              value={cart.fulfilment?.type === "delivery" ? cart.fulfilment.areaId : ""}
              onChange={(e) => setCart((c) => ({ ...c, fulfilment: { type: "delivery", areaId: e.target.value } }))}
            >
              <option value="">-</option>
              {shop.delivery.areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name[lang]}: {a.fee === null ? t.feeTbc : formatRM(toSen(a.fee))}
                </option>
              ))}
            </select>
          </label>
        )}
        {cart.fulfilment?.type === "pickup" && (
          <p className="mt-4 rounded-2xl bg-cream p-4">
            {shop.pickup.location[lang]}
            <br />
            {shop.pickup.time[lang]}
          </p>
        )}
      </section>

      {/* 4. DETAILS */}
      <section className={card}>
        <h2 className={h2}>{t.s4}</h2>
        <div className="mt-3 space-y-4">
          <label className="block font-bold">
            {t.name}
            <input className={input} autoComplete="name" value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} />
          </label>
          <label className="block font-bold">
            {t.phone}
            <input className={input} type="tel" inputMode="tel" autoComplete="tel" placeholder="012-345 6789" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} />
          </label>
          {isDelivery && (
            <label className="block font-bold">
              {t.address}
              <textarea className={input} rows={3} autoComplete="street-address" value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} />
            </label>
          )}
          <label className="block font-bold">
            {t.notes}
            <textarea className={input} rows={2} placeholder={t.notesPh} value={customer.notes} onChange={(e) => setCustomer({ ...customer, notes: e.target.value })} />
          </label>
        </div>
      </section>

      {/* 5. SUMMARY */}
      <section className={card}>
        <h2 className={h2}>{t.s5}</h2>
        {chosenDate && <p className="mt-2 font-extrabold text-chili">{formatDay(chosenDate.date, lang)}</p>}
        {price.lines.length === 0 ? (
          <p className="mt-2 text-ink/60">{t.empty}</p>
        ) : (
          <ul className="mt-2 space-y-1">
            {price.lines.map((l) => (
              <li key={l.id} className="flex justify-between gap-3">
                <span>{l.kind === "addon" ? "+ " : ""}{l.name[lang]} × {l.qty}</span>
                <span className="tabular-nums">{formatRM(l.totalSen)}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3 space-y-1 border-t border-leaf/20 pt-3">
          <p className="flex justify-between"><span>{t.subtotal}</span><span className="tabular-nums">{formatRM(price.itemsSen)}</span></p>
          {isDelivery && (
            <p className="flex justify-between"><span>{t.deliveryFee}</span><span className="tabular-nums">{price.deliverySen === null ? t.feeTbc : formatRM(price.deliverySen)}</span></p>
          )}
          <p className="flex justify-between text-2xl font-extrabold text-chili">
            <span>{t.total}</span>
            <span className="tabular-nums">{formatRM(price.totalSen)}{price.feeToBeConfirmed && " +"}</span>
          </p>
        </div>
      </section>

      {/* 6. PAY + SEND */}
      <section className={card}>
        <h2 className={h2}>{t.s6}</h2>
        {price.feeToBeConfirmed ? (
          <p className="mt-3 rounded-2xl bg-gold/20 p-4">{t.payLater}</p>
        ) : (
          <div className="mt-3 text-center">
            <p className="text-2xl font-extrabold text-chili">{t.scanToPay(formatRM(price.totalSen))}</p>
            {/* eslint-disable-next-line @next/next/no-img-element -- plain img so long-press "save image" works on phones */}
            <img src={shop.qrImage} alt="DuitNow QR" className="mx-auto mt-3 w-full max-w-xs rounded-2xl border-4 border-[#ED2C67] bg-white" />
            <p className="mt-2 text-sm">{t.qrHelp}</p>
          </div>
        )}

        {!ready && (
          <div className="mt-4 rounded-2xl bg-chili/10 p-4 text-sm" aria-live="polite">
            <p className="font-bold">{t.needs}</p>
            <ul className="list-disc pl-5">
              {[...new Set(missing)].map((m) => <li key={m}>{t.problems[m]}</li>)}
            </ul>
          </div>
        )}

        <a
          href={ready ? whatsappLink(shop.whatsapp, message) : undefined}
          target="_blank"
          rel="noopener"
          aria-disabled={!ready}
          onClick={(e) => !ready && e.preventDefault()}
          className={`mt-4 flex min-h-14 items-center justify-center rounded-full px-4 py-3 text-center text-lg font-extrabold text-white ${ready ? "bg-[#1fa855]" : "cursor-not-allowed bg-ink/30"}`}
        >
          {price.feeToBeConfirmed ? t.sendNoPay : t.send}
        </a>
        {!price.feeToBeConfirmed && <p className="mt-2 text-center text-sm">{t.attachNote}</p>}
      </section>
    </main>
  );
}
