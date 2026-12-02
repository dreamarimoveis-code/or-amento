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

      <div ref={gridRef} className={cn("mb-3.5 grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]", shake && "animate-shake")}>
        {SERVICOS.map((s) => {
          const n = quote.items.filter((i) => i.svc === s.id && i.cat === "mo").length;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSvc(s)}
              className="relative flex min-h-[140px] flex-col items-center gap-1 rounded-2xl border-[3px] border-ink bg-white px-2.5 py-3.5 text-center shadow-[0_4px_0_#111] transition hover:bg-brand-light active:translate-y-[3px] active:shadow-[0_1px_0_#111]"
            >
              {n > 0 && (
                <span className="absolute -right-2 -top-2.5 grid h-[30px] min-w-[30px] place-items-center rounded-full border-[3px] border-white bg-[#1faa59] px-2 text-sm font-black text-white">
                  ✔ {n > 1 ? `${n}x` : ""}
                </span>
              )}
              <span className="text-[42px] leading-[1.1]">{s.icone}</span>
              <b className="text-lg leading-tight">{s.nome}</b>
              <small className="text-[13px] leading-tight text-steel-5">{s.dica}</small>
            </button>
          );
        })}
      </div>

      <div className="mb-[18px] grid gap-2.5">
        <Button variant="outline" size="lg" className="w-full justify-start" onClick={() => setCatalog(true)}>
          🔎 Outro serviço ou material (lista completa)
        </Button>
        <Button variant="outline" size="lg" className="w-full justify-start" onClick={() => setCustom(true)}>
          ✏️ Item que não está na lista
        </Button>
      </div>

      <Card title="🧾 Itens do orçamento" sub={quote.items.length ? `${quote.items.length} ${quote.items.length === 1 ? "item" : "itens"}` : undefined}>
        <ItemsList />
      </Card>

      <ServiceDialog svc={svc} onClose={() => setSvc(null)} onAdd={addItems} />
      <CatalogDialog open={catalog} onClose={() => setCatalog(false)} onAdd={addItems} />
      <CustomDialog open={custom} onClose={() => setCustom(false)} onAdd={addItems} />
    </div>
  );
});
