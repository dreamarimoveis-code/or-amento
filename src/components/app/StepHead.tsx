import type { ReactNode } from "react";
import { SpeakButton } from "@/components/app/SpeakButton";

export function StepHead({ n, title, lead, speak }: { n: number; title: ReactNode; lead: ReactNode; speak: string }) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <span className="kicker mb-1.5">Passo {n} de 4</span>
        <h2 className="text-[26px] font-extrabold leading-tight sm:text-[30px]">{title}</h2>
        <p className="mt-1 text-lg text-ink-3">{lead}</p>
      </div>
      <SpeakButton text={speak} />
    </div>
  );
}
