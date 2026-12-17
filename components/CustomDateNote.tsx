import { t } from "@/lib/copy";
import { shop } from "@/lib/shop";

/** Client note under the custom-order cards: any day of the week, minimum 15 pieces. */
export function CustomDateNote({ className = "" }: { className?: string }) {
  return (
    <div className={`rounded-2xl border-2 border-gold/60 bg-gold/15 p-4 ${className}`}>
      <p className="font-display text-lg leading-tight font-extrabold text-maroon-dark">{t.customDateTitle}</p>
      <p className="mt-1 text-sm">{t.customDateText(shop.customOrders.minQty, shop.customOrders.daysNotice)}</p>
    </div>
  );
}
