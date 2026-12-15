"use client";
/* "Custom order" button + short form. The customer fills in the details here,
   then WhatsApp opens with a complete, tidy message for the owners. */
import { useEffect, useRef, useState } from "react";
import { shop } from "@/lib/shop";
import { t } from "@/lib/copy";
import { buildCustomMessage, whatsappLink, type CustomOrder as Form } from "@/lib/whatsapp";

const input = "mt-1 w-full rounded-2xl border-2 border-maroon/30 bg-cream px-4 py-3 text-lg focus:border-maroon focus:outline-none";
const label = "block font-bold";

function tomorrow() {
  const d = new Date(Date.now() + 864e5);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function CustomOrderButton({ item, className = "" }: { item: string; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [minDate, setMinDate] = useState<string>();
  const [f, setF] = useState<Form>({ item, qty: "", date: "", occasion: "", area: "", name: "", phone: "", address: "", notes: "" });
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const missing = !f.qty || Number(f.qty) < 1 ? t.custom.needQty
    : !f.date ? t.custom.needDate
    : !f.area ? t.custom.needArea
    : !f.name.trim() ? t.custom.needName
    : f.phone.replace(/\D/g, "").length < 9 ? t.custom.needPhone
    : !f.address.trim() ? t.custom.needAddress
    : "";

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (missing) return;
    window.open(whatsappLink(shop.whatsapp, buildCustomMessage(f)), "_blank", "noopener");
    setSent(true);
  };

  return (
    <>
      <button type="button" onClick={() => { setSent(false); setMinDate(tomorrow()); setOpen(true); }} className={`press inline-flex min-h-11 items-center rounded-full bg-[#117a41] px-4 text-sm font-extrabold text-white shadow-[0_3px_0_#0b5a2f] ${className}`}>
        {t.customCta}
      </button>
      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
        className="sheet m-0 mt-auto w-full max-w-none rounded-t-3xl border-t-4 border-gold bg-white p-0 text-ink backdrop:bg-maroon-dark/60 sm:m-auto sm:max-w-lg sm:rounded-3xl sm:border-4"
        aria-labelledby={`co-${item}`}
      >
        <form onSubmit={send} className="max-h-[88dvh] overflow-y-auto p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold tracking-wide text-maroon uppercase">{t.comingSoon}</p>
              <h2 id={`co-${item}`} className="font-display text-2xl leading-tight font-extrabold text-maroon-dark">{item}</h2>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="press h-11 w-11 shrink-0 rounded-full border-2 border-maroon/30 text-xl font-bold text-maroon" aria-label="Close">×</button>
          </div>

          {sent ? (
            <div className="anim-step py-6 text-center">
              <p className="font-display text-2xl font-extrabold text-maroon-dark">{t.sentTitle}</p>
              <p className="mt-2">{t.custom.sentText}</p>
              <button type="button" onClick={() => window.open(whatsappLink(shop.whatsapp, buildCustomMessage(f)), "_blank", "noopener")} className="press mt-5 inline-flex h-12 items-center rounded-full bg-[#117a41] px-6 font-extrabold text-white shadow-[0_3px_0_#0b5a2f]">{t.custom.again}</button>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <p className="text-sm text-ink/80">{t.custom.intro}</p>
              <div className="grid grid-cols-2 gap-3">
                <label className={label}>{t.custom.qty}
                  <input className={input} type="number" inputMode="numeric" min={1} placeholder="e.g. 30" value={f.qty} onChange={set("qty")} />
                </label>
                <label className={label}>{t.custom.date}
                  <input className={input} type="date" min={minDate} value={f.date} onChange={set("date")} />
                </label>
              </div>
              <label className={label}>{t.custom.occasion}
                <select className={input} value={f.occasion} onChange={set("occasion")}>
                  <option value="">{t.custom.choose}</option>
                  {t.custom.occasions.map((o) => <option key={o}>{o}</option>)}
                </select>
              </label>
              <label className={label}>{t.chooseArea}
                <select className={input} value={f.area} onChange={set("area")}>
                  <option value="">{t.custom.choose}</option>
                  {shop.delivery.areas.map((a) => <option key={a.id}>{a.name}</option>)}
                </select>
              </label>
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
              <button type="submit" disabled={!!missing} className="press flex h-14 w-full items-center justify-center rounded-full bg-[#117a41] text-lg font-extrabold text-white shadow-[0_4px_0_#0b5a2f] disabled:bg-ink/20 disabled:text-ink/60 disabled:shadow-none">
                {missing || t.custom.send}
              </button>
              <p className="text-center text-xs text-ink/70">{t.custom.privacy}</p>
            </div>
          )}
        </form>
      </dialog>
    </>
  );
}
