import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FRASES_OBS, SERVICOS } from "@/data/catalog";
import { planService } from "@/lib/calc";
import { uid } from "@/lib/format";
import { blankQuote, KEY, useApp } from "@/state/AppState";

export function WelcomeDialog({ open, onClose, onExample }: { open: boolean; onClose: () => void; onExample: () => void }) {
  const { prices, replaceQuote } = useApp();

  const done = () => {
    localStorage.setItem(KEY.welcomed, "1");
    onClose();
  };
  const example = () => {
    const q = blankQuote();
    q.client = { ...q.client, name: "Maria da Silva", phone: "(11) 91234-5678" };
    q.obra = { addr: "Rua das Flores, 120 — Jardim Primavera", desc: "Levantar a parede da área de serviço, rebocar e assentar o piso." };
    ([["alv", 20], ["reboco", 40], ["piso", 25]] as [string, number][]).forEach(([id, n]) => {
      const svc = SERVICOS.find((s) => s.id === id)!;
      q.items.push(...planService(svc, n, true, "med", prices).map((i) => ({ id: uid(), ...i })));
    });
    Object.assign(q, { entrada: 50, parcelas: 1, prazo: "15 dias", garantia: "90 dias", bdi: 10, obs: FRASES_OBS[1] });
    replaceQuote(q);
    done();
    onExample();
    toast("Este é um exemplo. Toque em “Fazer outro orçamento” para começar o seu.", { duration: 6000 });
  };

  const steps = ["Diga quem é o cliente e onde é a obra.", "Toque nos serviços. O material é calculado sozinho.", "Escolha o pagamento e o prazo.", "Baixe o PDF ou mande pelo WhatsApp."];

  return (
    <Dialog open={open} onOpenChange={(o) => !o && done()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            👋 Bem-vindo ao <span className="text-brand">Orça mais</span>
          </DialogTitle>
        </DialogHeader>
        <DialogDescription>Como usar o Orça mais em quatro passos.</DialogDescription>
        <DialogBody>
          <p className="mb-3 text-lg text-ink-3">
            Faça um orçamento de obra em poucos minutos. <b>É grátis</b> e <b>não precisa de login</b>.
          </p>
          <ol className="my-3.5 grid gap-2.5">
            {steps.map((t, i) => (
              <li key={i} className="flex items-center gap-3 rounded-xl bg-steel-1 px-3 py-2.5">
                <b className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-full border-[3px] border-ink bg-brand text-lg">{i + 1}</b>
                <span>{t}</span>
              </li>
            ))}
          </ol>
          <p className="text-[15px] text-steel-5">
            🔊 Em cada passo tem o botão <b>Ouvir</b> que lê as instruções em voz alta.
          </p>
          <div className="mt-4 grid gap-2.5">
            <Button size="xl" onClick={done}>
              Começar meu orçamento
            </Button>
            <Button variant="outline" onClick={example}>
              Ver um exemplo pronto
            </Button>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
