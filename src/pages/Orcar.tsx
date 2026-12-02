import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Plus } from "lucide-react";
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
const MENU: { id: View; icon: string; label: string }[] = [
  { id: "novo", icon: "📋", label: "Novo orçamento" },
  { id: "historico", icon: "🗂️", label: "Meus orçamentos" },
  { id: "precos", icon: "💰", label: "Preços" },
  { id: "empresa", icon: "👷", label: "Meus dados" },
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
      <header className="sticky top-0 z-30 bg-ink">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center gap-3.5 px-4 py-2.5">
          <Link to="/" className="flex items-center gap-2.5 text-white no-underline" aria-label="Orça mais — página inicial">
            <span className="grid h-[46px] w-[46px] place-items-center rounded-xl border-2 border-brand bg-ink-2">
              <Plus className="h-7 w-7 text-brand" strokeWidth={4} />
            </span>
            <span>
              <b className="block text-[26px] leading-none">
                Orça <em className="not-italic text-brand">mais</em>
              </b>
              <small className="hidden text-xs text-steel-3 sm:block">Orçamento de obra fácil e grátis</small>
            </span>
          </Link>
          <nav className="flex w-full justify-between gap-1 sm:ml-auto sm:w-auto" aria-label="Menu principal">
            {MENU.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => go(m.id)}
                className={cn(
                  "flex flex-1 flex-col items-center gap-0 rounded-xl px-1 py-1.5 text-xs font-bold sm:flex-none sm:flex-row sm:gap-1.5 sm:px-3 sm:py-2 sm:text-[15px]",
                  view === m.id ? "bg-brand text-ink" : "text-steel-3 hover:bg-ink-3 hover:text-white",
                )}
              >
                <i className="text-xl not-italic sm:text-lg">{m.icon}</i>
                <span>{m.label}</span>
              </button>
            ))}
            <button type="button" onClick={() => setWelcome(true)} className="flex flex-1 flex-col items-center rounded-xl px-1 py-1.5 text-xs font-bold text-steel-3 hover:bg-ink-3 hover:text-white sm:flex-none sm:flex-row sm:gap-1.5 sm:px-3 sm:py-2 sm:text-[15px]">
              <i className="text-xl not-italic sm:text-lg">❓</i>
              <span>Como usar</span>
            </button>
          </nav>
        </div>
        <div className="hazard !h-2" />
      </header>

      <main className="mx-auto max-w-[860px] px-3.5 pb-2.5 pt-[18px]">
        {view === "novo" && (
          <>
            <ol className="mb-[18px] flex" aria-label="Passos">
              {STEPS.map((s, i) => {
                const n = i + 1;
                const cur = n === step;
                const done = n < step;
                return (
                  <li key={s} className="relative flex-1 text-center">
                    {i > 0 && <span className={cn("absolute left-[-50%] top-5 h-1 w-full", cur || done ? "bg-ink" : "bg-steel-3")} />}
                    <button type="button" onClick={() => goStep(n)} className="relative z-10 flex w-full flex-col items-center gap-1">
                      <b
                        className={cn(
                          "grid h-[42px] w-[42px] place-items-center rounded-full border-[3px] text-[19px] transition",
                          cur ? "scale-110 border-ink bg-brand text-ink" : done ? "border-ink bg-ink text-brand" : "border-steel-3 bg-white text-steel-5",
                        )}
                      >
                        {n}
                      </b>
                      <span className={cn("text-sm font-bold", cur || done ? "text-ink" : "text-steel-5")}>{s}</span>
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

      <footer className="px-4 pb-5 pt-4 text-center text-sm text-steel-5">
        <b>Orça mais</b> — grátis, sem login e sem cadastro. Seus dados ficam só neste aparelho.
        <br />
        Os preços são médias de referência e não substituem a cotação da sua região.
      </footer>

      {view === "novo" && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t-[5px] border-brand bg-ink">
          <div className="mx-auto flex max-w-[860px] items-center justify-between gap-3 px-3.5 py-2.5">
            <div>
              <small className="block text-[13px] text-steel-3">Total até agora</small>
              <b className="text-xl leading-none text-brand sm:text-[26px]">{money(total)}</b>
            </div>
            <div className="flex gap-2">
              <Button variant="dark" size="lg" className={cn("border-2 border-ink-3 px-3.5 sm:px-5", step === 1 && "invisible")} onClick={() => goStep(step - 1)}>
                ← Voltar
              </Button>
              <Button size="lg" className="px-3.5 text-base sm:px-5 sm:text-xl" onClick={next}>
                {step === 3 ? "Ver orçamento pronto →" : step === 4 ? "📄 Baixar PDF" : "Continuar →"}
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
