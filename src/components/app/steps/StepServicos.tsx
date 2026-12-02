import { forwardRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/app/common";
import { StepHead } from "@/components/app/StepHead";
import { ItemsList } from "@/components/app/ItemsList";
import { ServiceDialog } from "@/components/app/ServiceDialog";
import { CatalogDialog } from "@/components/app/CatalogDialog";
import { CustomDialog } from "@/components/app/CustomDialog";
import { SERVICOS } from "@/data/catalog";
import { uid } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useApp } from "@/state/AppState";
import type { Item, Service } from "@/types";

export const StepServicos = forwardRef<HTMLDivElement, { shake: boolean }>(function StepServicos({ shake }, gridRef) {
  const { quote, setQuote } = useApp();
  const [svc, setSvc] = useState<Service | null>(null);
  const [catalog, setCatalog] = useState(false);
  const [custom, setCustom] = useState(false);

  const addItems = (list: Omit<Item, "id">[]) =>
    setQuote((q) => {
      const items = [...q.items];
      list.forEach((n) => {
        const same = n.cat === "mat" ? items.find((i) => i.cat === "mat" && i.nome === n.nome && i.un === n.un && Number(i.price) === Number(n.price)) : undefined;
        if (same) same.qty = Math.round((Number(same.qty) + Number(n.qty)) * 100) / 100;
        else items.push({ id: uid(), ...n });
      });
      return { ...q, items: items.map((i) => ({ ...i })) };
    });

  return (
    <div className="animate-fade-up">
      <StepHead
        n={2}
        title="O que você vai fazer?"
        lead={
          <>
            Toque no serviço. Pode escolher <b>vários</b>. O Orça mais já calcula o material pra você.
          </>
        }
        speak="Passo 2. O que você vai fazer? Toque no serviço que você vai executar. Pode escolher vários. O aplicativo calcula o material sozinho. Depois toque em Continuar."
      />

      <div ref={gridRef} className={cn("mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]", shake && "animate-shake")}>
        {SERVICOS.map((s) => {
          const n = quote.items.filter((i) => i.svc === s.id && i.cat === "mo").length;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSvc(s)}
              className="relative flex min-h-[108px] flex-col items-center justify-center gap-1 rounded-xl border border-border bg-white px-2.5 py-3 text-center shadow-soft transition hover:border-ink active:scale-[.98]"
            >
              {n > 0 && (
                <span className="absolute right-2 top-2 grid h-6 min-w-6 place-items-center rounded-full bg-ink px-1.5 text-xs font-semibold text-white">
                  {n}
                </span>
              )}
              <span className="text-[30px] leading-none">{s.icone}</span>
              <b className="mt-1 text-base font-semibold leading-tight">{s.nome}</b>
              <small className="text-xs leading-tight text-steel-5">{s.dica}</small>
            </button>
          );
        })}
      </div>

      <div className="mb-5 grid gap-2">
        <Button variant="outline" className="w-full justify-start" onClick={() => setCatalog(true)}>
          Outro serviço ou material (lista completa)
        </Button>
        <Button variant="outline" className="w-full justify-start" onClick={() => setCustom(true)}>
          Item que não está na lista
        </Button>
      </div>

      <Card title="Itens do orçamento" sub={quote.items.length ? `${quote.items.length} ${quote.items.length === 1 ? "item" : "itens"}` : undefined}>
        <ItemsList />
      </Card>

      <ServiceDialog svc={svc} onClose={() => setSvc(null)} onAdd={addItems} />
      <CatalogDialog open={catalog} onClose={() => setCatalog(false)} onAdd={addItems} />
      <CustomDialog open={custom} onClose={() => setCustom(false)} onAdd={addItems} />
    </div>
  );
});
