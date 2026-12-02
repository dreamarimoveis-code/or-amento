import { Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { CATEGORIAS, TIER_NAME } from "@/data/catalog";
import { calc } from "@/lib/calc";
import { money, num, r2 } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useApp } from "@/state/AppState";
import type { Cat, Item, Tier } from "@/types";

export function ItemsList() {
  const { quote, setQuote } = useApp();
  const c = calc(quote);

  const update = (id: string, p: Partial<Item>) => setQuote((q) => ({ ...q, items: q.items.map((i) => (i.id === id ? { ...i, ...p } : i)) }));
  const remove = (it: Item) => {
    if (!window.confirm(`Tirar "${it.nome || "este item"}" do orçamento?`)) return;
    setQuote((q) => ({ ...q, items: q.items.filter((i) => i.id !== it.id) }));
  };
  const bump = (it: Item, dir: number) => {
    const step = it.un === "m³" ? 0.5 : 1;
    update(it.id, { qty: String(Math.max(0, r2(num(it.qty) + step * dir))) });
  };
  const setPrice = (it: Item, v: string) => {
    const ref: Item["ref"] = it.min != null ? (["min", "med", "max"] as Tier[]).find((k) => num(it[k]) === num(v)) || "custom" : it.ref;
    update(it.id, { price: v, ref });
  };

  if (!quote.items.length) {
    return (
      <div className="px-2 py-6 text-center text-steel-5">
        <b className="mb-1 block text-base font-medium text-foreground">Ainda não tem nenhum item</b>
        Toque num serviço acima para começar.
      </div>
    );
  }

  return (
    <div>
      {(Object.keys(CATEGORIAS) as Cat[]).map((cat) => {
        const list = quote.items.filter((i) => i.cat === cat);
        if (!list.length) return null;
        return (
          <div key={cat}>
            <div className="mb-2 mt-5 flex justify-between border-b border-border pb-1.5 text-[13px] font-semibold uppercase tracking-wide text-steel-5 first:mt-0">
              <span>{CATEGORIAS[cat]}</span>
              <span>{money(c.sums[cat])}</span>
            </div>
            {list.map((it) => (
              <div key={it.id} className="mb-2.5 grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-2.5 rounded-xl border border-border bg-white p-3">
                <Input className="min-h-11 font-medium" aria-label="Nome do item" value={it.nome} onChange={(e) => update(it.id, { nome: e.target.value })} placeholder="Nome do item" />
                <button type="button" onClick={() => remove(it)} title="Tirar este item" aria-label="Tirar este item" className="grid h-10 w-10 place-items-center rounded-lg text-steel-5 hover:bg-red-50 hover:text-red-700">
                  <Trash2 className="h-5 w-5" />
                </button>

                <div className="col-span-2 flex flex-wrap items-end gap-x-2 gap-y-3">
                  <div className="w-full">
                    <span className="mb-0.5 block text-xs font-medium text-steel-5">Quantidade</span>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => bump(it, -1)} aria-label="Menos" className="h-11 w-11 rounded-lg border border-input bg-white text-xl leading-none hover:bg-secondary active:bg-secondary">
                        −
                      </button>
                      <Input type="number" inputMode="decimal" min={0} step="any" value={it.qty} onChange={(e) => update(it.id, { qty: e.target.value })} className="min-h-11 w-[68px] px-1 text-center" />
                      <button type="button" onClick={() => bump(it, 1)} aria-label="Mais" className="h-11 w-11 rounded-lg border border-input bg-white text-xl leading-none hover:bg-secondary active:bg-secondary">
                        +
                      </button>
                      <span className="min-w-[28px] pl-1 text-sm text-steel-5">{it.un}</span>
                    </div>
                  </div>
                  <div className="w-[104px]">
                    <span className="mb-0.5 block text-xs font-medium text-steel-5">Preço (R$)</span>
                    <Input type="number" inputMode="decimal" min={0} step="0.01" value={it.price} onChange={(e) => setPrice(it, e.target.value)} className="min-h-11 text-right" />
                  </div>
                  {it.min != null && (
                    <div className="min-w-0 flex-1">
                      <span className="mb-0.5 block text-xs font-medium text-steel-5">Faixa de preço</span>
                      <div className="flex overflow-hidden rounded-lg border border-input">
                        {(["min", "med", "max"] as Tier[]).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => update(it.id, { ref: t, price: it[t] })}
                            className={cn("min-h-11 flex-1 border-r border-input px-1 text-[13px] font-medium last:border-0 sm:px-2.5 sm:text-sm", it.ref === t ? "bg-ink text-white" : "bg-white")}
                          >
                            {TIER_NAME[t]}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="flex w-full items-center justify-between border-t border-border pt-2.5">
                    <span className="text-sm text-steel-5">Total do item</span>
                    <b className="whitespace-nowrap text-xl font-semibold">{money(num(it.qty) * num(it.price))}</b>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      })}
      <div className="mt-4 flex items-center justify-between border-t border-border pt-4 font-medium">
        <span>Total dos itens</span>
        <b className="text-2xl font-semibold">{money(c.sub)}</b>
      </div>
    </div>
  );
}
