import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Lê as instruções do passo em voz alta (acessibilidade para quem lê pouco). */
export function SpeakButton({ text }: { text: string }) {
  const can = typeof window !== "undefined" && "speechSynthesis" in window;
  const [on, setOn] = useState(false);

  useEffect(() => {
    return () => {
      if (can) window.speechSynthesis.cancel();
    };
  }, [can]);

  if (!can) return null;

  const toggle = () => {
    const s = window.speechSynthesis;
    if (on) {
      s.cancel();
      setOn(false);
      return;
    }
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "pt-BR";
    u.rate = 0.92;
    const voices = s.getVoices();
    const v = voices.find((x) => /pt[-_]BR/i.test(x.lang)) || voices.find((x) => /^pt/i.test(x.lang));
    if (v) u.voice = v;
    u.onend = u.onerror = () => setOn(false);
    setOn(true);
    s.speak(u);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className={cn("shrink-0 rounded-full border-2 border-ink px-3.5 py-2 text-[15px] font-extrabold", on ? "bg-brand" : "bg-white")}
    >
      {on ? "⏹ Parar" : "🔊 Ouvir"}
    </button>
  );
}
