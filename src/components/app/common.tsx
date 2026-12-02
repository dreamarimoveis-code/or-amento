import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Campo com rótulo grande acima */
export function Field({ label, children, className }: { label: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-[15px] font-medium text-ink-3">{label}</span>
      {children}
    </label>
  );
}

/** Cartão simples com título */
export function Card({ title, sub, children, className }: { title: ReactNode; sub?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("mb-4 rounded-2xl border border-border bg-white p-4 shadow-soft sm:p-5", className)}>
      <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[17px] font-semibold">{title}</h3>
        {sub && <span className="text-sm text-steel-5">{sub}</span>}
      </header>
      {children}
    </section>
  );
}

/** Pílula clicável */
export function Chip({ on, children, onClick }: { on?: boolean; children: ReactNode; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "min-h-10 shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-[15px] font-medium transition",
        on ? "border-ink bg-ink text-white" : "border-input bg-white hover:bg-secondary",
      )}
    >
      {children}
    </button>
  );
}

/** Opção grande (cartão clicável) */
export function Opt({ on, title, small, onClick }: { on?: boolean; title: ReactNode; small?: ReactNode; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn("flex min-h-[68px] flex-col gap-0.5 rounded-xl border px-3.5 py-3 text-left transition", on ? "border-ink bg-brand-light ring-1 ring-ink" : "border-input bg-white hover:bg-secondary")}
    >
      <b className="text-base font-semibold">{title}</b>
      {small && <small className={"text-sm font-normal text-steel-5"}>{small}</small>}
    </button>
  );
}

/** Botão "?" com explicação curta */
export function Hint({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  return (
    <span ref={ref} className="relative ml-1 inline-block align-middle">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-label="Explicação" className="h-5 w-5 rounded-full border border-input bg-white text-xs font-semibold text-steel-5 hover:bg-secondary">
        ?
      </button>
      {open && (
        <span role="tooltip" className="absolute left-0 top-8 z-40 w-64 rounded-xl bg-ink p-3 text-sm font-normal leading-snug text-white shadow-pop">
          {text}
        </span>
      )}
    </span>
  );
}
