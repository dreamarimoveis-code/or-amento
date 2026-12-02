import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Chip } from "@/components/app/common";
import { CATEGORIAS } from "@/data/catalog";
import { num, uid } from "@/lib/format";
import { defaultPrices, useApp } from "@/state/AppState";
import type { Cat, PriceRow } from "@/types";

export function PricesView() {
  const { prices, setPrices } = useApp();
  const [cat, setCat] = useState<Cat | "">("");
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const list = prices.filter((p) => (!cat || p.cat === cat) && (!term || p.nome.toLowerCase().includes(term)));

  const edit = (id: string, p: Partial<PriceRow>) => setPrices((x) => x.map((r) => (r.id === id ? { ...r, ...p } : r)));

  return (
    <div className="animate-fade-up">
      <div className="mb-3.5">
        <h2 className="text-[26px] font-semibold tracking-tight sm:text-[30px]">Tabela de preços</h2>
        <p className="text-base text-steel-5">
          Preços <b>médios</b> de referência. Mude para os preços da sua cidade — fica salvo.
        </p>
      </div>
      <section className="rounded-2xl border border-border bg-white p-4 shadow-soft sm:p-5">
        <div className="mb-4 rounded-xl bg-brand-light px-4 py-3 text-[15px]">
          Cada item tem 3 preços: <b>Mais barato</b>, <b>Normal</b> e <b>Mais caro</b>. No orçamento você escolhe qual usar.
        </div>
        <div className="mb-3.5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
          <Input type="search" className="col-span-2 sm:min-w-[200px] sm:flex-1" placeholder="Procurar (ex.: cimento, reboco, piso)" value={q} onChange={(e) => setQ(e.target.value)} />
          <Button
            onClick={() => {
              setPrices((x) => [{ id: uid(), cat: cat || "mo", nome: "Novo item", un: "un", min: 0, med: 0, max: 0 }, ...x]);
              setQ("");
            }}
          >
            + Novo item
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              if (!window.confirm("Voltar aos preços do aplicativo? O que você mudou será perdido.")) return;
              setPrices(defaultPrices());
              toast.success("Preços restaurados");
            }}
          >
            Voltar ao padrão
          </Button>
        </div>
        <div className="no-scrollbar -mx-4 mb-3.5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <Chip on={cat === ""} onClick={() => setCat("")}>
            Todos
          </Chip>
          {(Object.keys(CATEGORIAS) as Cat[]).map((k) => (
            <Chip key={k} on={cat === k} onClick={() => setCat(k)}>
              {k === "out" ? "Equipamentos" : CATEGORIAS[k]}
            </Chip>
          ))}
        </div>

        <div className="grid gap-2.5">
          {list.length === 0 && (
            <div className="p-8 text-center text-steel-5">
              <b className="text-base font-medium text-foreground">Nada encontrado</b>
            </div>
          )}
          {list.map((p) => (
            <div key={p.id} className="rounded-xl border border-border bg-white p-3">
              <div className="flex items-center gap-2">
                <Input className="min-h-11 flex-1 font-medium" value={p.nome} onChange={(e) => edit(p.id, { nome: e.target.value })} aria-label="Nome" />
                <button
                  type="button"
                  aria-label="Apagar"
                  title="Apagar"
                  onClick={() => window.confirm("Apagar este item da tabela de preços?") && setPrices((x) => x.filter((r) => r.id !== p.id))}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-steel-5 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-2.5 grid grid-cols-[1fr_88px] gap-2">
                <select value={p.cat} onChange={(e) => edit(p.id, { cat: e.target.value as Cat })} className="min-h-11 rounded-xl border border-input bg-white px-3 text-base" aria-label="Tipo">
                  {(Object.keys(CATEGORIAS) as Cat[]).map((k) => (
                    <option key={k} value={k}>
                      {CATEGORIAS[k]}
                    </option>
                  ))}
                </select>
                <Input className="min-h-11" value={p.un} onChange={(e) => edit(p.id, { un: e.target.value })} aria-label="Unidade" placeholder="un" />
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {(["min", "med", "max"] as const).map((f) => (
                  <label key={f} className="block">
                    <span className="mb-0.5 block text-xs font-medium text-steel-5">{f === "min" ? "Mais barato" : f === "med" ? "Normal" : "Mais caro"}</span>
                    <Input
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      min={0}
                      className={`min-h-11 px-2 text-right ${f === "med" ? "font-semibold" : ""}`}
                      value={p[f]}
                      onChange={(e) => edit(p.id, { [f]: num(e.target.value) })}
                      aria-label={f}
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[15px] text-steel-5">
          Mostrando {list.length} de {prices.length} itens.
        </p>
      </section>
    </div>
  );
}
