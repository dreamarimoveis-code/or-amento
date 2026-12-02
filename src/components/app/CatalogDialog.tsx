import { useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CATEGORIAS } from "@/data/catalog";
import { money } from "@/lib/format";
import { useApp } from "@/state/AppState";
import type { Cat, Item } from "@/types";

export function CatalogDialog({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (items: Omit<Item, "id">[]) => void }) {
  const { prices } = useApp();
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const groups = (Object.keys(CATEGORIAS) as Cat[])
    .map((cat) => ({ cat, list: prices.filter((p) => p.cat === cat && (!term || p.nome.toLowerCase().includes(term))) }))
    .filter((g) => g.list.length);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Lista completa</DialogTitle>
        </DialogHeader>
        <DialogDescription>Procure e toque no item para adicionar ao orçamento.</DialogDescription>
        <DialogBody>
          <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Digite para procurar (ex.: cimento, areia, reboco)" autoComplete="off" />
          <div className="mt-2.5 max-h-[55vh] overflow-auto">
            {groups.length === 0 && (
              <div className="p-6 text-center text-steel-5">
                <b className="block text-base font-medium text-foreground">Nada encontrado</b>Use “Item que não está na lista”.
              </div>
            )}
            {groups.map((g) => (
              <div key={g.cat}>
                <div className="mt-3 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-steel-5">{CATEGORIAS[g.cat]}</div>
                {g.list.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onAdd([{ cat: p.cat, nome: p.nome, un: p.un, qty: 1, price: p.med, ref: "med", min: p.min, med: p.med, max: p.max }]);
                      toast.success("Adicionado: " + p.nome);
                      setQ("");
                      onClose();
                    }}
                    className="flex min-h-[52px] w-full items-center justify-between gap-2.5 border-b border-steel-2 p-3 text-left hover:bg-steel-1"
                  >
                    <b>{p.nome}</b>
                    <span className="whitespace-nowrap text-sm text-steel-5">
                      {money(p.med)} / {p.un}
                    </span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
