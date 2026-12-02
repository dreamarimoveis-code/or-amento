import { createContext, useCallback, useContext, useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { toast } from "sonner";
import type { Company, HistoryEntry, PriceRow, Quote } from "@/types";
import { PRECOS_PADRAO } from "@/data/catalog";
import { calc } from "@/lib/calc";
import { today, uid } from "@/lib/format";

// Mesmas chaves da primeira versão: quem já usou não perde os dados.
export const KEY = {
  prices: "orcamais.prices.v1",
  company: "orcamais.company.v1",
  history: "orcamais.history.v1",
  draft: "orcamais.draft.v1",
  counter: "orcamais.counter.v1",
  welcomed: "orcamais.welcomed.v1",
};

function load<T>(k: string, d: T): T {
  try {
    const v = localStorage.getItem(k);
    if (v == null) return d;
    return (JSON.parse(v) as T) ?? d;
  } catch {
    return d;
  }
}
function persist(k: string, v: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    toast.error("Não foi possível salvar (sem espaço no aparelho)");
  }
}

export const defaultPrices = (): PriceRow[] => PRECOS_PADRAO.map((p) => ({ id: uid(), ...p }));
const nextNumber = () => String(load<number>(KEY.counter, 0) + 1).padStart(4, "0");

export const blankQuote = (): Quote => ({
  id: uid(),
  num: nextNumber(),
  date: today(),
  validity: 15,
  prazo: "",
  client: { name: "", doc: "", phone: "", email: "" },
  obra: { addr: "", desc: "" },
  items: [],
  bdi: 0,
  disc: 0,
  discType: "pct",
  entrada: 0,
  parcelas: 1,
  pagto: "PIX, dinheiro ou transferência",
  garantia: "",
  obs: "",
});

function useStored<T>(key: string, init: () => T): [T, Dispatch<SetStateAction<T>>] {
  const [v, setV] = useState<T>(init);
  useEffect(() => persist(key, v), [key, v]);
  return [v, setV];
}

interface Ctx {
  quote: Quote;
  setQuote: Dispatch<SetStateAction<Quote>>;
  patch: (p: Partial<Quote>) => void;
  prices: PriceRow[];
  setPrices: Dispatch<SetStateAction<PriceRow[]>>;
  company: Company;
  setCompany: Dispatch<SetStateAction<Company>>;
  history: HistoryEntry[];
  setHistory: Dispatch<SetStateAction<HistoryEntry[]>>;
  saveToHistory: (silent?: boolean) => void;
  replaceQuote: (q: Quote) => void;
  newQuote: () => void;
  nextNumber: () => string;
}

const AppCtx = createContext<Ctx | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [quote, setQuote] = useStored<Quote>(KEY.draft, () => {
    const saved = load<Partial<Quote>>(KEY.draft, {});
    const b = blankQuote();
    return { ...b, ...saved, client: { ...b.client, ...saved.client }, obra: { ...b.obra, ...saved.obra }, items: saved.items ?? [] };
  });
  const [prices, setPrices] = useStored<PriceRow[]>(KEY.prices, () => {
    const p = load<PriceRow[] | null>(KEY.prices, null);
    return Array.isArray(p) && p.length ? p : defaultPrices();
  });
  const [company, setCompany] = useStored<Company>(KEY.company, () =>
    load<Company>(KEY.company, { name: "", doc: "", phone: "", email: "", addr: "", foot: "", logo: "" }),
  );
  const [history, setHistory] = useStored<HistoryEntry[]>(KEY.history, () => load<HistoryEntry[]>(KEY.history, []));

  const patch = useCallback((p: Partial<Quote>) => setQuote((q) => ({ ...q, ...p })), [setQuote]);

  const saveToHistory = useCallback(
    (silent = false) => {
      const copy: HistoryEntry = { ...JSON.parse(JSON.stringify(quote)), savedAt: Date.now(), total: calc(quote).total };
      setHistory((h) => {
        const i = h.findIndex((x) => x.id === copy.id);
        if (i >= 0) {
          const n = [...h];
          n[i] = copy;
          return n;
        }
        return [copy, ...h];
      });
      const used = parseInt(quote.num, 10);
      if (isFinite(used) && used > load<number>(KEY.counter, 0)) persist(KEY.counter, used);
      if (!silent) toast.success("Salvo em “Meus orçamentos”");
    },
    [quote, setHistory],
  );

  const replaceQuote = useCallback((q: Quote) => setQuote(q), [setQuote]);
  const newQuote = useCallback(() => {
    if (quote.items.length) saveToHistory(true);
    setQuote(blankQuote());
  }, [quote.items.length, saveToHistory, setQuote]);

  const value = useMemo<Ctx>(
    () => ({ quote, setQuote, patch, prices, setPrices, company, setCompany, history, setHistory, saveToHistory, replaceQuote, newQuote, nextNumber }),
    [quote, setQuote, patch, prices, setPrices, company, setCompany, history, setHistory, saveToHistory, replaceQuote, newQuote],
  );
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp precisa estar dentro de AppStateProvider");
  return c;
}

export function bumpCounter(n: number) {
  if (isFinite(n)) persist(KEY.counter, n);
}
