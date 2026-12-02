import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, Opt } from "@/components/app/common";
import { num } from "@/lib/format";
import type { Cat, Item } from "@/types";

export function CustomDialog({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (items: Omit<Item, "id">[]) => void }) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>{open && <Inner onClose={onClose} onAdd={onAdd} />}</DialogContent>
    </Dialog>
  );
}

function Inner({ onClose, onAdd }: { onClose: () => void; onAdd: (items: Omit<Item, "id">[]) => void }) {
  const [nome, setNome] = useState("");
  const [qty, setQty] = useState("1");
  const [un, setUn] = useState("un");
  const [price, setPrice] = useState("");
  const [cat, setCat] = useState<Cat>("mo");

  const add = () => {
    if (!nome.trim()) {
      toast.error("Escreva o nome do item");
      return;
    }
    onAdd([{ cat, nome: nome.trim(), un: un.trim() || "un", qty: num(qty) || 1, price: num(price), ref: "custom" }]);
    toast.success("Item adicionado");
    onClose();
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Item que não está na lista</DialogTitle>
      </DialogHeader>
      <DialogDescription>Crie um serviço ou material com o seu próprio preço.</DialogDescription>
      <DialogBody className="grid gap-4">
        <Field label="Nome do serviço ou material">
          <Input autoFocus value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Instalar portão" />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Quantidade">
            <Input type="number" inputMode="decimal" min={0} step="any" value={qty} onChange={(e) => setQty(e.target.value)} />
          </Field>
          <Field label="Unidade">
            <Input value={un} onChange={(e) => setUn(e.target.value)} placeholder="un, m², dia..." />
          </Field>
        </div>
        <Field label="Preço de cada (R$)">
          <Input type="number" inputMode="decimal" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-2.5">
          <Opt on={cat === "mo"} onClick={() => setCat("mo")} title="Mão de obra" small="Meu trabalho" />
          <Opt on={cat === "mat"} onClick={() => setCat("mat")} title="Material" small="Coisas que compro" />
        </div>
        <Button size="xl" onClick={add}>
          Adicionar ao orçamento
        </Button>
      </DialogBody>
    </>
  );
}
