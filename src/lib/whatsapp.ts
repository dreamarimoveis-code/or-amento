import type { Company, Quote } from "@/types";
import { calc, validUntil } from "@/lib/calc";
import { fmtQty, money, num } from "@/lib/format";

export function whatsappText(q: Quote, company: Company): string {
  const c = calc(q);
  const L: string[] = [];
  L.push(`*ORÇAMENTO Nº ${q.num}*${company.name ? " — " + company.name : ""}`);
  if (q.client.name) L.push(`Cliente: ${q.client.name}`);
  if (q.obra.addr) L.push(`Obra: ${q.obra.addr}`);
  L.push("");
  q.items.forEach((i) => L.push(`• ${i.nome} — ${fmtQty(i.qty)} ${i.un} × ${money(num(i.price))} = ${money(num(i.qty) * num(i.price))}`));
  L.push("");
  if (c.bdi) L.push(`Lucro e despesas: ${money(c.bdi)}`);
  if (c.disc) L.push(`Desconto: - ${money(c.disc)}`);
  L.push(`*TOTAL: ${money(c.total)}*`);
  if (c.entrada > 0) L.push(`Entrada: ${money(c.entrada)}`);
  if (c.resto > 0 && c.parc > 1) L.push(`Restante: ${c.parc}x de ${money(c.valorParcela)}`);
  if (q.prazo) L.push(`Prazo: ${q.prazo}`);
  if (q.garantia) L.push(`Garantia: ${q.garantia}`);
  if (validUntil(q)) L.push(`Válido até ${validUntil(q)}`);
  if (company.phone) L.push("", `${company.name || ""} ${company.phone}`.trim());
  return L.join("\n");
}

export function whatsappUrl(q: Quote, company: Company): string {
  let d = (q.client.phone || "").replace(/\D/g, "");
  if (d.length >= 10 && d.length <= 11) d = "55" + d;
  const base = d.length >= 12 ? `https://wa.me/${d}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(whatsappText(q, company))}`;
}
