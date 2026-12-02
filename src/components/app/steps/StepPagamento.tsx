import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, Chip, Field, Hint, Opt } from "@/components/app/common";
import { StepHead } from "@/components/app/StepHead";
import { FRASES_OBS } from "@/data/catalog";
import { num } from "@/lib/format";
import { useApp } from "@/state/AppState";

const PRESETS: [number, number][] = [
  [0, 1],
  [50, 1],
  [30, 3],
];

export function StepPagamento() {
  const { quote, patch } = useApp();
  const e = num(quote.entrada);
  const p = Math.round(num(quote.parcelas)) || 1;
  const presetIdx = PRESETS.findIndex(([a, b]) => a === e && b === p);

  const toggleObs = (f: string) => {
    const lines = (quote.obs || "").split(/\r?\n/).filter(Boolean);
    patch({ obs: (lines.includes(f) ? lines.filter((l) => l !== f) : [...lines, f]).join("\n") });
  };

  return (
    <div className="animate-fade-up">
      <StepHead
        n={3}
        title="Como vai ser o pagamento?"
        lead="Escolha uma opção. Se não souber, deixe como está."
        speak="Passo 3. Pagamento. Escolha como o cliente vai pagar, o prazo da obra e a garantia. Se quiser, coloque o seu lucro. Depois toque em Continuar."
      />

      <Card title="Forma de pagamento">
        <div className="grid grid-cols-2 gap-2.5">
          <Opt on={presetIdx === 0} onClick={() => patch({ entrada: 0, parcelas: 1 })} title="À vista" small="Paga tudo no fim" />
          <Opt on={presetIdx === 1} onClick={() => patch({ entrada: 50, parcelas: 1 })} title="50% de entrada" small="e 50% quando acabar" />
          <Opt on={presetIdx === 2} onClick={() => patch({ entrada: 30, parcelas: 3 })} title="30% de entrada" small="e o resto em 3 vezes" />
          <Opt on={presetIdx === -1} title="Outro jeito" small="Eu escolho abaixo" />
        </div>
        <div className="mt-3.5 grid gap-4 sm:grid-cols-2">
          <Field label="Entrada (%)">
            <Input type="number" inputMode="decimal" min={0} max={100} value={quote.entrada} onChange={(ev) => patch({ entrada: ev.target.value })} />
          </Field>
          <Field label="Resto em quantas vezes?">
            <Input type="number" inputMode="numeric" min={1} value={quote.parcelas} onChange={(ev) => patch({ parcelas: ev.target.value })} />
          </Field>
        </div>
        <Field label="Formas aceitas" className="mt-3.5">
          <Input value={quote.pagto} onChange={(ev) => patch({ pagto: ev.target.value })} placeholder="PIX, dinheiro, transferência..." />
        </Field>
      </Card>

      <Card title="Prazo da obra">
        <div className="flex flex-wrap gap-2">
          {["1 dia", "3 dias", "1 semana", "15 dias", "30 dias", "A combinar"].map((t) => (
            <Chip key={t} on={quote.prazo.toLowerCase() === t.toLowerCase()} onClick={() => patch({ prazo: t })}>
              {t}
            </Chip>
          ))}
        </div>
        <Field label="Ou escreva aqui" className="mt-3">
          <Input value={quote.prazo} onChange={(ev) => patch({ prazo: ev.target.value })} placeholder="Ex.: 10 dias úteis" />
        </Field>
      </Card>

      <Card title="Garantia do serviço">
        <div className="flex flex-wrap gap-2">
          {["30 dias", "90 dias", "6 meses", "1 ano"].map((t) => (
            <Chip key={t} on={quote.garantia.toLowerCase() === t.toLowerCase()} onClick={() => patch({ garantia: t })}>
              {t}
            </Chip>
          ))}
        </div>
        <Field label="Ou escreva aqui" className="mt-3">
          <Input value={quote.garantia} onChange={(ev) => patch({ garantia: ev.target.value })} placeholder="Ex.: 90 dias contra defeito do serviço" />
        </Field>
      </Card>

      <Card title="Avisos para o cliente" sub="toque para adicionar">
        <div className="flex flex-wrap gap-2">
          {FRASES_OBS.map((f) => (
            <Chip key={f} on={(quote.obs || "").includes(f)} onClick={() => toggleObs(f)}>
              {f}
            </Chip>
          ))}
        </div>
        <Field label="Avisos que vão no PDF" className="mt-3">
          <Textarea value={quote.obs} onChange={(ev) => patch({ obs: ev.target.value })} placeholder="Escreva outros avisos aqui..." />
        </Field>
      </Card>

      <Card title="Ajustes do valor" sub="opcional">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={
              <>
                Lucro e despesas extras (%)
                <Hint text="Um valor a mais em cima do total para cobrir gasolina, ferramenta, imprevistos e o seu lucro. Ex.: 10 coloca 10% a mais." />
              </>
            }
          >
            <Input type="number" inputMode="decimal" min={0} step="0.5" value={quote.bdi} onChange={(ev) => patch({ bdi: ev.target.value })} />
          </Field>
          <Field
            label={
              <>
                Desconto
                <Hint text="Quanto você vai abater do total. Escolha se é em porcentagem (%) ou em reais (R$)." />
              </>
            }
          >
            <div className="flex gap-2">
              <Input type="number" inputMode="decimal" min={0} step="0.01" value={quote.disc} onChange={(ev) => patch({ disc: ev.target.value })} />
              <select
                value={quote.discType}
                onChange={(ev) => patch({ discType: ev.target.value as "pct" | "val" })}
                className="min-h-12 w-24 rounded-xl border border-input bg-white px-2 text-[17px]"
                aria-label="Tipo de desconto"
              >
                <option value="pct">%</option>
                <option value="val">R$</option>
              </select>
            </div>
          </Field>
          <Field
            label={
              <>
                Validade do orçamento (dias)
                <Hint text="Por quantos dias esse preço vale. Depois disso o preço dos materiais pode mudar." />
              </>
            }
          >
            <Input type="number" inputMode="numeric" min={1} value={quote.validity} onChange={(ev) => patch({ validity: ev.target.value })} />
          </Field>
          <Field label="Número do orçamento">
            <Input value={quote.num} onChange={(ev) => patch({ num: ev.target.value })} />
          </Field>
          <Field label="Data">
            <Input type="date" value={quote.date} onChange={(ev) => patch({ date: ev.target.value })} />
          </Field>
        </div>
      </Card>
    </div>
  );
}
