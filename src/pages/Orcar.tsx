import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Check, CircleHelp, ClipboardList, FolderOpen, HardHat, Plus, Tags, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StepCliente } from "@/components/app/steps/StepCliente";
import { StepServicos } from "@/components/app/steps/StepServicos";
import { StepPagamento } from "@/components/app/steps/StepPagamento";
import { StepPronto } from "@/components/app/steps/StepPronto";
import { HistoryView } from "@/components/app/views/HistoryView";
import { PricesView } from "@/components/app/views/PricesView";
import { CompanyView } from "@/components/app/views/CompanyView";
import { WelcomeDialog } from "@/components/app/WelcomeDialog";
import { calc } from "@/lib/calc";
import { money } from "@/lib/format";
import { exportPdf } from "@/lib/pdf";
import { cn } from "@/lib/utils";
import { AppStateProvider, KEY, useApp } from "@/state/AppState";

type View = "novo" | "historico" | "precos" | "empresa";
const MENU: { id: View; icon: LucideIcon; label: string }[] = [
  { id: "novo", icon: ClipboardList, label: "Novo orçamento" },
  { id: "historico", icon: FolderOpen, label: "Orçamentos" },
  { id: "precos", icon: Tags, label: "Preços" },
  { id: "empresa", icon: HardHat, label: "Meus dados" },
];
const STEPS = ["Cliente", "Serviços", "Pagamento", "Pronto!"];

function Builder() {
  const { quote, company, newQuote, saveToHistory } = useApp();
  const [view, setView] = useState<View>("novo");
  const [step, setStep] = useState(1);
  const [welcome, setWelcome] = useState(false);
  const [shake, setShake] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const total = calc(quote).total;

  useEffect(() => {
    if (!localStorage.getItem(KEY.welcomed)) {
      const t = setTimeout(() => setWelcome(true), 300);
      return () => clearTimeout(t);
    }
  }, []);

  const go = (v: View) => {
    setView(v);
    window.scrollTo({ top: 0 });
  };

  const goStep = (n: number) => {
    if (n > 2 && !quote.items.length) {
      toast.error("👆 Escolha pelo menos 1 serviço para continuar");
      setStep(2);
      setShake(false);
      requestAnimationFrame(() => {
        setShake(true);
        gridRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      return;
    }
    setStep(Math.min(4, Math.max(1, n)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = async () => {
    if (step === 4) {
      if (await exportPdf(quote, company)) saveToHistory(true);
    } else goStep(step + 1);
  };

  const fresh = () => {
    if (quote.items.length && !window.confirm("Fazer outro orçamento? Este fica salvo em “Meus orçamentos”.")) return;
    newQuote();
    setStep(1);
    setView("novo");
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-screen pb-28">
      <header className="sticky top-0 z-30 border-b border-border bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2">
          <Link to="/" className="flex items-center gap-2 text-foreground no-underline" aria-label="Orça mais — página inicial">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand">
              <Plus className="h-5 w-5 text-ink" strokeWidth={3} />
            </span>
            <b className="text-lg font-semibold tracking-tight">Orça mais</b>
          </Link>
          <nav className="flex w-full justify-between gap-0.5 sm:ml-auto sm:w-auto" aria-label="Menu principal">
            {MENU.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => go(m.id)}
                className={cn(
                  "flex flex-1 flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] font-medium sm:flex-none sm:flex-row sm:gap-1.5 sm:px-3 sm:py-2 sm:text-sm",
                  view === m.id ? "bg-secondary text-foreground" : "text-steel-5 hover:bg-secondary hover:text-foreground",
                )}
              >
                <m.icon className="h-[18px] w-[18px]" />
                <span>{m.label}</span>
              </button>
            ))}
            <button type="button" onClick={() => setWelcome(true)} className="flex flex-1 flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] font-medium text-steel-5 hover:bg-secondary hover:text-foreground sm:flex-none sm:flex-row sm:gap-1.5 sm:px-3 sm:py-2 sm:text-sm">
              <CircleHelp className="h-[18px] w-[18px]" />
              <span>Ajuda</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[760px] px-4 pb-2.5 pt-6">
        {view === "novo" && (
          <>
            <ol className="mb-7 flex" aria-label="Passos">
              {STEPS.map((s, i) => {
                const n = i + 1;
                const cur = n === step;
                const done = n < step;
                return (
                  <li key={s} className="relative flex-1 text-center">
                    {i > 0 && <span className={cn("absolute left-[-50%] top-3.5 h-px w-full", cur || done ? "bg-ink" : "bg-steel-3")} />}
                    <button type="button" onClick={() => goStep(n)} className="relative z-10 flex w-full flex-col items-center gap-1.5">
                      <b
                        className={cn(
                          "grid h-7 w-7 place-items-center rounded-full text-[13px] font-semibold transition",
                          cur ? "bg-ink text-white ring-4 ring-brand/50" : done ? "bg-brand text-ink" : "border border-steel-3 bg-white text-steel-5",
                        )}
                      >
                        {done ? <Check className="h-4 w-4" strokeWidth={3} /> : n}
                      </b>
                      <span className={cn("text-[13px] font-medium", cur ? "text-foreground" : "text-steel-5")}>{s}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            {step === 1 && <StepCliente onCompany={() => go("empresa")} />}
            {step === 2 && <StepServicos ref={gridRef} shake={shake} />}
            {step === 3 && <StepPagamento />}
            {step === 4 && <StepPronto onNew={fresh} />}
          </>
        )}
        {view === "historico" && (
          <HistoryView
            onOpen={() => {
              setStep(4);
              go("novo");
            }}
          />
        )}
        {view === "precos" && <PricesView />}
        {view === "empresa" && <CompanyView />}
      </main>

      <footer className="px-4 pb-5 pt-6 text-center text-xs text-steel-5">
        Grátis, sem login. Seus dados ficam só neste aparelho. Os preços são médias de referência.
      </footer>

      {view === "novo" && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-[760px] items-center justify-between gap-3 px-4 py-3">
            <div>
              <small className="block text-xs text-steel-5">Total até agora</small>
              <b className="text-xl font-semibold leading-none sm:text-2xl">{money(total)}</b>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className={cn(step === 1 && "invisible")} onClick={() => goStep(step - 1)}>
                Voltar
              </Button>
              <Button size="lg" onClick={next}>
                {step === 3 ? "Ver orçamento" : step === 4 ? "Baixar PDF" : "Continuar"}
              </Button>
            </div>
          </div>
        </div>
      )}

      <WelcomeDialog
        open={welcome}
        onClose={() => setWelcome(false)}
        onExample={() => {
          setView("novo");
          setStep(4);
          window.scrollTo({ top: 0 });
        }}
      />
    </div>
  );
}

export default function Orcar() {
  return (
    <AppStateProvider>
      <Builder />
    </AppStateProvider>
  );
}
