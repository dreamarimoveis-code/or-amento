import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Chip, Field, Opt } from "@/components/app/common";
import { TIER_NAME } from "@/data/catalog";
import { planService } from "@/lib/calc";
import { fmtQty, money, num, r2 } from "@/lib/format";
import { useApp } from "@/state/AppState";
import type { Item, Service, Tier } from "@/types";

interface Props {
  svc: Service | null;
  onClose: () => void;
  onAdd: (items: Omit<Item, "id">[]) => void;
}

export function ServiceDialog({ svc, onClose, onAdd }: Props) {
  return (
    <Dialog open={!!svc} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>{svc && <Inner key={svc.id} svc={svc} onClose={onClose} onAdd={onAdd} />}</DialogContent>
    </Dialog>
  );
}

function Inner({ svc, onClose, onAdd }: { svc: Service; onClose: () => void; onAdd: Props["onAdd"] }) {
  const { prices } = useApp();
  const [qty, setQty] = useState("");
  const [buy, setBuy] = useState(true);
  const [tier, setTier] = useState<Tier>("med");
  const [calcOpen, setCalcOpen] = useState(false);
  const [w, setW] = useState("");
  const [h, setH] = useState("");
  const isDia = svc.un === "dia";
  const hasMats = svc.mats.length > 0;
  const area = num(w) * num(h);
  const q = num(qty);

  const items = useMemo(() => (q > 0 ? planService(svc, q, buy && hasMats, tier, prices) : []), [svc, q, buy, hasMats, tier, prices]);
  const mo = items.filter((i) => i.cat === "mo");
  const mat = items.filter((i) => i.cat === "mat");
  const sum = (l: typeof items) => l.reduce((a, i) => a + num(i.qty) * num(i.price), 0);

  const add = () => {
    if (!items.length) {
      toast.error("Esse serviço não está na tabela de preços.");
      return;
    }
    onAdd(items);
    onClose();
    toast.success("Adicionado: " + svc.nome);
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {svc.icone} {svc.nome}
        </DialogTitle>
      </DialogHeader>
      <DialogDescription>Informe a quantidade para calcular o valor do serviço.</DialogDescription>
      <DialogBody>
        <div className="mb-5">
          <span className="mb-2 block text-[19px] font-black">{isDia ? "1. Quantos dias de trabalho?" : "1. Quantos m² (metros quadrados)?"}</span>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Menos" onClick={() => setQty(String(Math.max(0, num(qty) - 1)))} className="h-16 w-16 rounded-2xl border-[3px] border-ink bg-brand text-4xl font-black leading-none">
              −
            </button>
            <Input type="number" inputMode="decimal" min={0} step="any" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="0" className="min-h-16 text-center text-3xl font-black" />
            <button type="button" aria-label="Mais" onClick={() => setQty(String(num(qty) + 1))} className="h-16 w-16 rounded-2xl border-[3px] border-ink bg-brand text-4xl font-black leading-none">
              +
            </button>
            <span className="min-w-11 text-[22px] font-extrabold">{svc.un}</span>
          </div>

          {!isDia && (
            <>
              <div className="mt-2.5">
                <Chip onClick={() => setCalcOpen((o) => !o)}>📏 Não sei os m² — calcular</Chip>
              </div>
              {calcOpen && (
                <div className="mt-2.5 rounded-xl bg-steel-1 p-3.5">
                  <small className="text-steel-5">Meça e escreva em metros. Ex.: parede de 5 m de largura e 2,5 m de altura.</small>
                  <div className="mt-2 grid grid-cols-2 gap-2.5">
                    <Field label="Largura (m)">
                      <Input type="number" inputMode="decimal" step="any" value={w} onChange={(e) => setW(e.target.value)} />
                    </Field>
                    <Field label="Altura / comprimento (m)">
                      <Input type="number" inputMode="decimal" step="any" value={h} onChange={(e) => setH(e.target.value)} />
                    </Field>
                  </div>
                  <div className="mt-2.5 font-extrabold">{area > 0 ? `${fmtQty(w)} × ${fmtQty(h)} = ${fmtQty(r2(area))} m²` : ""}</div>
                  <Button
                    variant="dark"
                    size="sm"
                    className="mt-2"
                    disabled={!(area > 0)}
                    onClick={() => {
                      setQty(String(r2(area)));
                      setCalcOpen(false);
                      toast.success("Metragem colocada: " + fmtQty(r2(area)) + " m²");
                    }}
                  >
                    Usar este valor
                  </Button>
                </div>
              )}
            </>
          )}
        </div>

        {hasMats && (
          <div className="mb-5">
            <span className="mb-2 block text-[19px] font-black">2. Quem vai comprar o material?</span>
            <div className="grid grid-cols-2 gap-2.5">
              <Opt on={buy} onClick={() => setBuy(true)} title="Eu compro" small="Entra no orçamento" />
              <Opt on={!buy} onClick={() => setBuy(false)} title="O cliente compra" small="Só cobro meu trabalho" />
            </div>
          </div>
        )}

        <div className="mb-5">
          <span className="mb-2 block text-[19px] font-black">{hasMats ? "3" : "2"}. Qual preço usar?</span>
          <div className="flex flex-wrap gap-2">
            {(["min", "med", "max"] as Tier[]).map((t) => (
              <Chip key={t} on={tier === t} onClick={() => setTier(t)}>
                {TIER_NAME[t]}
              </Chip>
            ))}
          </div>
          <small className="text-steel-5">“Normal” é o preço médio. Você pode mudar depois.</small>
        </div>

        <div className="rounded-2xl border-[3px] border-brand bg-brand-light p-3.5 text-base">
          {q <= 0 ? (
            <>Escreva {isDia ? "quantos dias" : "quantos m²"} acima para ver o valor.</>
          ) : (
            <>
              <div className="mt-1 text-[13px] font-black uppercase">👷 Seu trabalho</div>
              {mo.map((i, n) => (
                <div key={n} className="flex justify-between gap-2.5 py-0.5">
                  <span>
                    {fmtQty(i.qty)} {i.un} × {money(num(i.price))}
                  </span>
                  <b>{money(num(i.qty) * num(i.price))}</b>
                </div>
              ))}
              {mat.length > 0 && (
                <>
                  <div className="mt-2 text-[13px] font-black uppercase">🧱 Material que precisa comprar</div>
                  {mat.map((i, n) => (
                    <div key={n} className="flex justify-between gap-2.5 py-0.5">
                      <span>
                        {fmtQty(i.qty)} {i.un} de {i.nome.split(" (")[0]}
                      </span>
                      <b>{money(num(i.qty) * num(i.price))}</b>
                    </div>
                  ))}
                </>
              )}
              <div className="mt-2 flex justify-between border-t-2 border-ink pt-2 text-xl font-black">
                <span>Total</span>
                <span>{money(sum(items))}</span>
              </div>
            </>
          )}
        </div>

        <div className="mt-5 grid gap-2.5">
          <Button size="xl" disabled={!(q > 0)} onClick={add}>
            ✔ Adicionar ao orçamento
          </Button>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
        </div>
      </DialogBody>
    </>
  );
}
