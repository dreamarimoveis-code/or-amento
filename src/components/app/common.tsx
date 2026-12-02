import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Campo com rótulo grande acima */
export function Field({ label, children, className }: { label: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-[17px] font-extrabold">{label}</span>
      {children}
    </label>
  );
}

/** Cartão com cabeçalho preto */
export function Card({ title, sub, children, className }: { title: ReactNode; sub?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("mb-4 overflow-hidden rounded-2xl bg-white shadow-md", className)}>
      <header className="flex flex-wrap items-center justify-between gap-2 bg-ink px-[18px] py-3 text-[17px] font-extrabold text-brand">
        <span>{title}</span>
        {sub && <span className="text-sm font-normal text-steel-3">{sub}</span>}
      </header>
      <div className="p-[18px]">{children}</div>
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
        "min-h-11 rounded-full border-[2.5px] px-4 py-1.5 text-base font-bold transition",
        on ? "border-ink bg-ink text-brand" : "border-steel-3 bg-white hover:bg-secondary",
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
      className={cn("flex min-h-[72px] flex-col gap-0.5 rounded-2xl border-[3px] px-3 py-3.5 text-left transition", on ? "border-ink bg-brand" : "border-steel-3 bg-white hover:bg-secondary")}
    >
      <b className="text-lg">{title}</b>
      {small && <small className={cn("text-sm font-normal", on ? "text-ink-2" : "text-steel-5")}>{small}</small>}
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
      <button type="button" onClick={() => setOpen((o) => !o)} aria-label="Explicação" className="h-6 w-6 rounded-full bg-ink text-sm font-black text-brand">
        ?
      </button>
      {open && (
        <span role="tooltip" className="absolute left-0 top-8 z-40 w-64 rounded-xl border-2 border-brand bg-ink p-3 text-base font-normal leading-snug text-white shadow-xl">
          {text}
        </span>
      )}
    </span>
  );
}
