import type { Shop, Text } from "./shop";
import { toSen } from "./money";

export type Fulfilment = { type: "delivery"; areaId: string } | { type: "pickup" } | null;

export type Cart = {
  chang: Record<string, number>;
  addons: Record<string, number>; // number of chang pieces that get this add-on
  duckRice: Record<string, number>;
  fulfilment: Fulfilment;
};

export type Line = { id: string; name: Text; qty: number; unitSen: number; totalSen: number; kind: "chang" | "addon" | "duck" };

export type PriceProblem = "noItems" | "minChang" | "addonTooMany" | "noFulfilment";

export type PriceResult = {
  lines: Line[];
  changCount: number;
  itemsSen: number;
  deliverySen: number | null; // null = fee to be confirmed on WhatsApp
  totalSen: number; // items + delivery (delivery counted as 0 when unknown)
  feeToBeConfirmed: boolean;
  problems: PriceProblem[];
};

const qty = (n: number | undefined) => (n && n > 0 ? Math.floor(n) : 0);

export function calculate(cart: Cart, shop: Shop): PriceResult {
  const lines: Line[] = [];
  const problems: PriceProblem[] = [];

  let changCount = 0;
  for (const c of shop.chang) {
    const q = qty(cart.chang[c.id]);
    changCount += q;
    if (q) lines.push({ id: c.id, name: c.name, qty: q, unitSen: toSen(c.price), totalSen: q * toSen(c.price), kind: "chang" });
  }

  for (const a of shop.addons) {
    if (a.price === null) continue; // not on sale yet
    const q = qty(cart.addons[a.id]);
    if (q > changCount) problems.push("addonTooMany");
    if (q) lines.push({ id: a.id, name: a.name, qty: q, unitSen: toSen(a.price), totalSen: q * toSen(a.price), kind: "addon" });
  }

  let duckCount = 0;
  for (const d of shop.duckRice) {
    if (d.price === null) continue;
    const q = qty(cart.duckRice[d.id]);
    duckCount += q;
    if (q) lines.push({ id: d.id, name: d.name, qty: q, unitSen: toSen(d.price), totalSen: q * toSen(d.price), kind: "duck" });
  }

  if (changCount === 0 && duckCount === 0) problems.push("noItems");
  else if (changCount < shop.minChang) problems.push("minChang");

  let deliverySen: number | null = 0;
  if (!cart.fulfilment) problems.push("noFulfilment");
  else if (cart.fulfilment.type === "delivery") {
    const areaId = cart.fulfilment.areaId;
    const area = shop.delivery.areas.find((a) => a.id === areaId);
    if (!area) problems.push("noFulfilment");
    else deliverySen = area.fee === null ? null : toSen(area.fee);
  }

  const itemsSen = lines.reduce((s, l) => s + l.totalSen, 0);
  return {
    lines,
    changCount,
    itemsSen,
    deliverySen,
    totalSen: itemsSen + (deliverySen ?? 0),
    feeToBeConfirmed: deliverySen === null,
    problems: [...new Set(problems)],
  };
}
