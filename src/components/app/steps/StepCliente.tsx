import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, Field } from "@/components/app/common";
import { StepHead } from "@/components/app/StepHead";
import { useApp } from "@/state/AppState";

export function StepCliente({ onCompany }: { onCompany: () => void }) {
  const { quote, setQuote, company } = useApp();
  const setClient = (k: keyof typeof quote.client, v: string) => setQuote((q) => ({ ...q, client: { ...q.client, [k]: v } }));
  const setObra = (k: keyof typeof quote.obra, v: string) => setQuote((q) => ({ ...q, obra: { ...q.obra, [k]: v } }));

  return (
    <div className="animate-fade-up">
      <StepHead
        n={1}
        title="Quem é o cliente?"
        lead="Escreva o nome de quem pediu o serviço e onde vai ser a obra."
        speak="Passo 1. Quem é o cliente? Escreva o nome do cliente, o telefone e o endereço onde vai ser a obra. Depois toque em Continuar."
      />
      <div className="mb-4 rounded-2xl border border-border bg-white p-4 shadow-soft sm:p-5">
        <div className="grid gap-4">
          <Field label="Nome do cliente">
            <Input value={quote.client.name} onChange={(e) => setClient("name", e.target.value)} placeholder="Ex.: Maria da Silva" autoComplete="off" />
          </Field>
          <Field label="Telefone / WhatsApp do cliente">
            <Input type="tel" inputMode="tel" value={quote.client.phone} onChange={(e) => setClient("phone", e.target.value)} placeholder="(00) 00000-0000" />
          </Field>
          <Field label="Onde vai ser a obra?">
            <Input value={quote.obra.addr} onChange={(e) => setObra("addr", e.target.value)} placeholder="Rua, número, bairro, cidade" />
          </Field>
          <Field
            label={
              <>
                Resumo do serviço <small className="font-normal text-steel-5">(opcional)</small>
              </>
            }
          >
            <Textarea value={quote.obra.desc} onChange={(e) => setObra("desc", e.target.value)} placeholder="Ex.: Fazer o muro da frente e rebocar a cozinha." />
          </Field>
          <details className="group">
            <summary className="cursor-pointer py-2 text-[15px] font-medium text-ink-3">
              + Mais dados do cliente <small className="block font-normal text-steel-5">CPF/CNPJ, e-mail — não é obrigatório</small>
            </summary>
            <div className="mt-3 grid gap-4">
              <Field label="CPF ou CNPJ">
                <Input inputMode="numeric" value={quote.client.doc} onChange={(e) => setClient("doc", e.target.value)} />
              </Field>
              <Field label="E-mail">
                <Input type="email" value={quote.client.email} onChange={(e) => setClient("email", e.target.value)} />
              </Field>
            </div>
          </details>
        </div>
      </div>

      {!company.name && !company.phone && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-brand-light px-4 py-3 text-[15px]">
          <span>
            Coloque o seu nome e telefone para aparecerem no PDF.
          </span>
          <Button size="sm" variant="outline" onClick={onCompany}>
            Preencher meus dados
          </Button>
        </div>
      )}
    </div>
  );
}
