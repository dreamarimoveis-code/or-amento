import { useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { brDate, money, uid } from "@/lib/format";
import { calc } from "@/lib/calc";
import { exportPdf } from "@/lib/pdf";
import { bumpCounter, useApp } from "@/state/AppState";
import type { HistoryEntry } from "@/types";

export function HistoryView({ onOpen }: { onOpen: () => void }) {
  const { history, setHistory, replaceQuote, prices, setPrices, company, setCompany, nextNumber } = useApp();
  const file = useRef<HTMLInputElement>(null);

  const open = (h: HistoryEntry) => {
    const { savedAt, total, ...q } = JSON.parse(JSON.stringify(h)) as HistoryEntry;
    replaceQuote(q);
    onOpen();
  };
  const dup = (h: HistoryEntry) => {
    const c: HistoryEntry = JSON.parse(JSON.stringify(h));
    c.id = uid();
    c.num = nextNumber();
    c.date = new Date().toISOString().slice(0, 10);
    c.items.forEach((i) => (i.id = uid()));
    c.savedAt = Date.now();
    c.total = calc(c).total;
    setHistory((x) => [c, ...x]);
    bumpCounter(parseInt(c.num, 10));
    toast.success("Cópia criada");
  };
  const del = (h: HistoryEntry) => {
    if (!window.confirm("Apagar este orçamento? Não dá para desfazer.")) return;
    setHistory((x) => x.filter((i) => i.id !== h.id));
  };
  const exportBackup = () => {
    const blob = new Blob([JSON.stringify({ history, prices, company }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "copia-orca-mais.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const importBackup = async (f: File) => {
    try {
      const d = JSON.parse(await f.text());
      if (Array.isArray(d.history)) setHistory(d.history);
      if (Array.isArray(d.prices)) setPrices(d.prices);
      if (d.company) setCompany(d.company);
      toast.success("Cópia recuperada");
    } catch {
      toast.error("Esse arquivo não é válido");
    }
  };

  return (
    <div className="animate-fade-up">
      <div className="mb-3.5">
        <h2 className="text-[26px] font-semibold tracking-tight sm:text-[30px]">Meus orçamentos</h2>
        <p className="text-base text-steel-5">Aqui ficam os orçamentos que você salvou neste aparelho.</p>
      </div>
      <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-soft">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 font-semibold sm:px-5">
          <span>Orçamentos salvos</span>
          <span className="flex w-full flex-wrap gap-2 sm:w-auto">
            <Button size="sm" variant="outline" onClick={exportBackup}>
              Fazer cópia de segurança
            </Button>
            <Button size="sm" variant="outline" onClick={() => file.current?.click()}>
              Recuperar cópia
            </Button>
            <input
              ref={file}
              type="file"
              accept=".json"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) importBackup(f);
                e.target.value = "";
              }}
            />
          </span>
        </header>
        {history.length === 0 ? (
          <div className="px-2 py-8 text-center text-steel-5">
            <b className="mb-1 block text-base font-medium text-foreground">Nenhum orçamento salvo ainda</b>
            Quando você fizer um, ele aparece aqui.
          </div>
        ) : (
          history.map((h) => (
            <div key={h.id} className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3.5 last:border-0 sm:px-5">
              <span className="rounded-md bg-steel-1 px-2.5 py-1 text-sm font-medium text-ink-3">Nº {h.num}</span>
              <div className="min-w-[180px] flex-1">
                <b>{h.client?.name || "Cliente sem nome"}</b>
                <small className="block text-steel-5">
                  {brDate(h.date)} · {h.items.length} itens{h.obra?.addr ? " · " + h.obra.addr : ""}
                </small>
              </div>
              <span className="text-lg font-semibold">{money(h.total || 0)}</span>
              <div className="grid w-full grid-cols-4 gap-1.5 sm:flex sm:w-auto">
                <Button size="sm" className="px-2" onClick={() => open(h)}>
                  Abrir
                </Button>
                <Button size="sm" variant="outline" className="px-2" onClick={() => exportPdf(h, company)}>
                  PDF
                </Button>
                <Button size="sm" variant="outline" className="px-2" onClick={() => dup(h)}>
                  Copiar
                </Button>
                <Button size="sm" variant="danger" className="px-2" onClick={() => del(h)}>
                  Apagar
                </Button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
