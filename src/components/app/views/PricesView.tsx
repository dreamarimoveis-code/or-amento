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

const cell = "min-h-11 border-2 px-2 py-1.5 text-base";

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
      <section className="rounded-2xl border border-border bg-white p-5 shadow-soft">
        <div className="mb-4 rounded-xl bg-brand-light px-4 py-3 text-[15px]">
          Cada item tem 3 preços: <b>Mais barato</b>, <b>Normal</b> (médio) e <b>Mais caro</b>. No orçamento você escolhe qual usar. Os valores são estimativas e variam por cidade e fornecedor.
        </div>
        <div className="mb-3.5 flex flex-wrap items-center gap-2.5">
          <Input type="search" className="min-w-[200px] flex-1" placeholder="Procurar (ex.: cimento, reboco, piso)" value={q} onChange={(e) => setQ(e.target.value)} />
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
        <div className="mb-3.5 flex flex-wrap gap-2">
          <Chip on={cat === ""} onClick={() => setCat("")}>
            Todos
          </Chip>
          {(Object.keys(CATEGORIAS) as Cat[]).map((k) => (
            <Chip key={k} on={cat === k} onClick={() => setCat(k)}>
              {k === "out" ? "Equipamentos" : CATEGORIAS[k]}
            </Chip>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-border text-left text-xs font-medium text-steel-5">
                {["Tipo", "Nome", "Unidade", "Mais barato", "Normal", "Mais caro", ""].map((h, i) => (
                  <th key={i} className="whitespace-nowrap p-2.5">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-steel-5">
                    <b className="text-xl text-foreground">Nada encontrado</b>
                  </td>
                </tr>
              )}
              {list.map((p) => (
                <tr key={p.id} className="border-b border-steel-2">
                  <td className="p-1.5">
                    <select value={p.cat} onChange={(e) => edit(p.id, { cat: e.target.value as Cat })} className={`${cell} w-[150px] rounded-lg border-input bg-white`} aria-label="Tipo">
                      {(Object.keys(CATEGORIAS) as Cat[]).map((k) => (
                        <option key={k} value={k}>
                          {CATEGORIAS[k]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-1.5">
                    <Input className={`${cell} min-w-[230px] text-base`} value={p.nome} onChange={(e) => edit(p.id, { nome: e.target.value })} aria-label="Nome" />
                  </td>
                  <td className="p-1.5">
                    <Input className={`${cell} w-[84px] text-base`} value={p.un} onChange={(e) => edit(p.id, { un: e.target.value })} aria-label="Unidade" />
                  </td>
                  {(["min", "med", "max"] as const).map((f) => (
                    <td key={f} className="p-1.5">
                      <Input
                        type="number"
                        step="0.01"
                        min={0}
                        className={`${cell} w-[112px] text-base ${f === "med" ? "font-semibold" : ""}`}
                        value={p[f]}
                        onChange={(e) => edit(p.id, { [f]: num(e.target.value) })}
                        aria-label={f}
                      />
                    </td>
                  ))}
                  <td className="p-1.5">
                    <button
                      type="button"
                      aria-label="Apagar"
                      title="Apagar"
                      onClick={() => window.confirm("Apagar este item da tabela de preços?") && setPrices((x) => x.filter((r) => r.id !== p.id))}
                      className="grid h-11 w-11 place-items-center rounded-xl text-steel-5 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[15px] text-steel-5">
          Mostrando {list.length} de {prices.length} itens.
        </p>
      </section>
    </div>
  );
}
