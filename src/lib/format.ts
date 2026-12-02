export const num = (v: unknown): number => {
  const n = parseFloat(String(v ?? "").replace(",", "."));
  return isFinite(n) ? n : 0;
};

export const r2 = (n: number) => Math.round(n * 100) / 100;

export const money = (v: number) =>
  "R$ " + r2(v).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmtQty = (v: unknown) => num(v).toLocaleString("pt-BR", { maximumFractionDigits: 3 });

export const uid = () => Math.random().toString(36).slice(2, 10);

export const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
};

export const brDate = (iso: string) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};
