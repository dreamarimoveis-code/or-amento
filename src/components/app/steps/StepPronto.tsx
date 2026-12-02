import { Fragment } from "react";
import { FileDown, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StepHead } from "@/components/app/StepHead";
import { CATEGORIAS } from "@/data/catalog";
import { calc, validUntil } from "@/lib/calc";
import { brDate, fmtQty, money, num } from "@/lib/format";
import { exportPdf } from "@/lib/pdf";
import { whatsappUrl } from "@/lib/whatsapp";
import { useApp } from "@/state/AppState";
import type { Cat } from "@/types";

export function StepPronto({ onNew }: { onNew: () => void }) {
  const { quote: q, company, saveToHistory } = useApp();
  const c = calc(q);

  const pay: string[] = [];
  if (c.entrada > 0) pay.push(`Entrada de ${money(c.entrada)} (${fmtQty(q.entrada)}%)`);
  if (c.resto > 0)
    pay.push(c.parc > 1 ? `Restante em ${c.parc}x de ${money(c.valorParcela)}` : `${c.entrada > 0 ? "Restante" : "Pagamento"}: ${money(c.resto)} ${c.entrada > 0 ? "no fim da obra" : "à vista"}`);

  const pdf = async () => {
    if (await exportPdf(q, company)) saveToHistory(true);
  };
  const wa = () => {
    saveToHistory(true);
    window.open(whatsappUrl(q, company), "_blank", "noopener");
  };

  return (
    <div className="animate-fade-up">
      <StepHead
        n={4}
        title="Pronto!"
        lead="Confira os dados. Depois baixe o PDF ou mande pelo WhatsApp."
        speak="Passo 4. Pronto! Seu orçamento está pronto. Confira o valor e toque no botão amarelo para baixar o PDF. Você também pode enviar pelo WhatsApp."
      />
      <div className="mb-4 grid gap-3">
        <Button size="xl" onClick={pdf}>
          <FileDown className="h-5 w-5" /> Baixar PDF
        </Button>
        <Button variant="whatsapp" size="xl" onClick={wa}>
          <MessageCircle className="h-5 w-5" /> Enviar pelo WhatsApp
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-soft">
        <div className="flex flex-wrap justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <b className="block text-lg font-semibold">{company.name || "Seu nome / empresa"}</b>
            <small className="block text-steel-5">{[company.phone, company.email].filter(Boolean).join(" · ")}</small>
          </div>
          <div className="text-right">
            <b className="block text-lg font-semibold">Orçamento nº {q.num}</b>
            <small className="block text-steel-5">
              {brDate(q.date)}
              {validUntil(q) ? ` · válido até ${validUntil(q)}` : ""}
            </small>
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <div>
              <span className="text-xs font-medium text-steel-5">Cliente</span>
              <div>
                <b>{q.client.name || "—"}</b>
              </div>
              <div>{q.client.phone}</div>
            </div>
            <div>
              <span className="text-xs font-medium text-steel-5">Local da obra</span>
              <div>{q.obra.addr || "—"}</div>
            </div>
          </div>
          {q.obra.desc && <p className="mb-3">{q.obra.desc}</p>}

          <div className="overflow-x-auto">
            <table className="mb-3.5 w-full border-collapse text-base">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium text-steel-5">
                  <th className="p-2">Descrição</th>
                  <th className="p-2 text-right">Qtd.</th>
                  <th className="p-2 text-right">Unitário</th>
                  <th className="p-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(CATEGORIAS) as Cat[]).map((cat) => {
                  const list = q.items.filter((i) => i.cat === cat);
                  if (!list.length) return null;
                  return (
                    <Fragment key={cat}>
                      <tr className="bg-steel-1 text-xs font-semibold uppercase tracking-wide text-ink-3">
                        <td colSpan={4} className="p-2">
                          {CATEGORIAS[cat]}
                        </td>
                      </tr>
                      {list.map((i) => (
                        <tr key={i.id} className="border-b border-steel-2 align-top">
                          <td className="p-2">{i.nome || "—"}</td>
                          <td className="p-2 text-right">
                            {fmtQty(i.qty)} {i.un}
                          </td>
                          <td className="p-2 text-right">{money(num(i.price))}</td>
                          <td className="p-2 text-right">
                            <b>{money(num(i.qty) * num(i.price))}</b>
                          </td>
                        </tr>
                      ))}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {c.bdi > 0 && (
            <>
              <div className="flex justify-between border-b border-border py-1.5">
                <span>Subtotal</span>
                <b>{money(c.sub)}</b>
              </div>
              <div className="flex justify-between border-b border-border py-1.5">
                <span>Lucro e despesas ({fmtQty(q.bdi)}%)</span>
                <b>{money(c.bdi)}</b>
              </div>
            </>
          )}
          {c.disc > 0 && (
            <div className="flex justify-between border-b border-border py-1.5">
              <span>Desconto</span>
              <b>- {money(c.disc)}</b>
            </div>
          )}
          <div className="mt-3 flex items-center justify-between rounded-xl bg-steel-1 px-4 py-3 font-medium">
            <span>Total</span>
            <b className="text-2xl font-semibold">{money(c.total)}</b>
          </div>

          {pay.length > 0 && (
            <div className="mt-3 rounded-xl bg-steel-1 px-3.5 py-2.5 text-sm text-ink-3">
              <b>Pagamento:</b> {pay.join(" · ")}
              {q.pagto && (
                <>
                  <br />
                  Aceito: {q.pagto}
                </>
              )}
            </div>
          )}
          {(q.prazo || q.garantia) && (
            <div className="mt-3 rounded-xl bg-steel-1 px-3.5 py-2.5 text-sm text-ink-3">
              {q.prazo && (
                <>
                  <b>Prazo:</b> {q.prazo}
                </>
              )}
              {q.prazo && q.garantia && " · "}
              {q.garantia && (
                <>
                  <b>Garantia:</b> {q.garantia}
                </>
              )}
            </div>
          )}
          {q.obs && <div className="mt-3 whitespace-pre-line rounded-xl bg-steel-1 px-3.5 py-2.5 text-sm text-ink-3">{q.obs}</div>}
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Button variant="outline" onClick={() => saveToHistory()}>
          Salvar em “Meus orçamentos”
        </Button>
        <Button variant="outline" onClick={onNew}>
          Fazer outro orçamento
        </Button>
      </div>
    </div>
  );
}
