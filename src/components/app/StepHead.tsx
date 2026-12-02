import type { ReactNode } from "react";
import { SpeakButton } from "@/components/app/SpeakButton";

export function StepHead({ n, title, lead, speak }: { n: number; title: ReactNode; lead: ReactNode; speak: string }) {
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div>
        <span className="eyebrow">Passo {n} de 4</span>
        <h2 className="mt-0.5 text-[26px] font-semibold leading-tight tracking-tight sm:text-[30px]">{title}</h2>
        <p className="mt-1 text-base text-steel-5">{lead}</p>
      </div>
      <SpeakButton text={speak} />
    </div>
  );
}
