import type { Item, PriceRow, Quote, Service, Tier } from "@/types";
import { brDate, num, r2 } from "@/lib/format";

export interface Totals {
  sums: { mo: number; mat: number; out: number };
  sub: number;
  bdi: number;
  disc: number;
  total: number;
  entrada: number;
  resto: number;
  parc: number;
  valorParcela: number;
}

export function calc(q: Quote): Totals {
  const sums = { mo: 0, mat: 0, out: 0 };
  q.items.forEach((it) => {
    sums[it.cat] += num(it.qty) * num(it.price);
  });
  const sub = sums.mo + sums.mat + sums.out;
  const bdi = sub * (num(q.bdi) / 100);
  const base = sub + bdi;
  let disc = q.discType === "pct" ? base * (num(q.disc) / 100) : num(q.disc);
  disc = Math.min(Math.max(disc, 0), base);
  const total = base - disc;
  const entrada = total * (Math.min(Math.max(num(q.entrada), 0), 100) / 100);
  const resto = total - entrada;
  const parc = Math.max(1, Math.round(num(q.parcelas)) || 1);
  return { sums, sub, bdi, disc, total, entrada, resto, parc, valorParcela: resto / parc };
}

/** Monta os itens de um serviço: mão de obra + material estimado (10% de perda). */
export function planService(svc: Service, qty: number, buyMat: boolean, tier: Tier, prices: PriceRow[]): Omit<Item, "id">[] {
  const find = (k: string) => prices.find((p) => p.k === k);
  const out: Omit<Item, "id">[] = [];
  const lab = find(svc.k);
  if (!lab) return out;
  out.push({ cat: "mo", nome: `${svc.nome} (mão de obra)`, un: lab.un, qty, price: lab[tier], ref: tier, min: lab.min, med: lab.med, max: lab.max, svc: svc.id });
  if (buyMat) {
    svc.mats.forEach((m) => {
      const p = find(m.k);
      if (!p) return;
      const div = m.div || 1;
      let q = qty * m.per * 1.1;
      q = m.un === "un" || p.un !== "m³" ? Math.ceil(q - 1e-9) : Math.ceil(q * 100 - 1e-9) / 100;
      if (q <= 0) q = 1;
      out.push({
        cat: "mat", nome: p.nome, un: m.un || p.un, qty: q, price: r2(p[tier] / div), ref: tier,
        min: r2(p.min / div), med: r2(p.med / div), max: r2(p.max / div), svc: svc.id,
      });
    });
  }
  return out;
}

export function validUntil(q: Quote): string {
  const v = num(q.validity);
  if (!v) return "";
  const d = new Date(q.date + "T12:00:00");
  d.setDate(d.getDate() + v);
  return brDate(d.toISOString().slice(0, 10));
}
