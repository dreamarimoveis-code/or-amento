import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

const CTA = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <Button asChild size="lg" className={`min-h-[68px] rounded-2xl px-8 text-[22px] ${className}`}>
    <Link to="/app">{children}</Link>
  </Button>
);

const Kicker = ({ children, light }: { children: ReactNode; light?: boolean }) => (
  <span className={`mb-3 inline-block rounded-full px-3 py-1 text-[13px] font-black uppercase tracking-wider ${light ? "bg-brand text-ink" : "bg-ink text-brand"}`}>{children}</span>
);

const H2 = ({ children }: { children: ReactNode }) => <h2 className="mb-3 text-[clamp(28px,4vw,42px)] font-extrabold leading-[1.1] tracking-tight">{children}</h2>;

const STEPS = [
  ["1", "Cliente", "Escreva o nome do cliente e onde vai ser a obra."],
  ["2", "Serviços", "Toque no que vai fazer: parede, reboco, piso, laje… e diga quantos m²."],
  ["3", "Pagamento", "Escolha entrada, parcelas, prazo e garantia com um toque."],
  ["4", "Pronto!", "Baixe o PDF ou mande direto pelo WhatsApp do cliente."],
];

const FEATS = [
  ["📄", "PDF profissional", "Folha A4 com seu nome, telefone, itens, total, prazo, garantia e espaço para assinatura."],
  ["💬", "Envio pelo WhatsApp", "Um toque e o orçamento vai pronto na conversa com o cliente."],
  ["💰", "Preços de referência", "Tabela com mínimo, médio e máximo de mão de obra e materiais. Edite para a sua cidade."],
  ["🔊", "Ouvir as instruções", "Cada passo tem um botão que lê em voz alta. Ótimo para quem lê pouco."],
  ["🗂️", "Seus orçamentos salvos", "Guarde, abra de novo, copie ou apague. Faça cópia de segurança quando quiser."],
  ["📱", "Funciona no celular", "Abra no navegador do celular ou do computador. Não precisa instalar nada."],
];

const FAQ = [
  ["Precisa pagar ou fazer cadastro?", "Não. O Orça mais é grátis e não pede login, e-mail nem cartão. É só abrir e usar."],
  ["Onde ficam salvos os meus orçamentos?", "Ficam só no seu aparelho, dentro do navegador. Nada é enviado para nenhum servidor. Por isso, use a opção “Fazer cópia de segurança” em Meus orçamentos de vez em quando."],
  ["Os preços estão certos?", "São preços médios de referência, que variam por cidade, época e fornecedor. Eles servem de ponto de partida. Ajuste na aba Preços para a realidade da sua região."],
  ["O cálculo de material é exato?", "É uma estimativa média com 10% de perda. Cada obra é diferente, então confira com a sua experiência antes de fechar o valor."],
  ["Funciona no celular?", "Sim. A página foi feita pensando no celular, com botões grandes e fáceis de tocar."],
  ["Precisa de internet?", "Sim, para abrir a página e gerar o PDF. Os dados que você preenche continuam guardados no aparelho."],
];

const WHO = ["🧱 Pedreiro", "👷 Mestre de obras", "🛠️ Reformas", "🚿 Azulejista", "🎨 Pintor", "🏗️ Pequenas construtoras"];

const Index = () => (
  <div className="bg-white font-sans text-[19px]" id="topo">
    {/* NAV */}
    <header className="sticky top-0 z-50 bg-ink">
      <div className="mx-auto flex max-w-[1120px] items-center gap-4 px-5 py-2.5">
        <a href="#topo" className="flex items-center gap-2.5 text-white no-underline" aria-label="Orça mais">
          <span className="grid h-11 w-11 place-items-center rounded-xl border-2 border-brand bg-ink-2">
            <Plus className="h-7 w-7 text-brand" strokeWidth={4} />
          </span>
          <b className="text-[25px] leading-none">
            Orça <em className="not-italic text-brand">mais</em>
          </b>
        </a>
        <nav className="ml-auto flex items-center gap-5" aria-label="Seções">
          {[["#como", "Como funciona"], ["#recursos", "Recursos"], ["#duvidas", "Dúvidas"]].map(([h, t]) => (
            <a key={h} href={h} className="hidden text-base font-bold text-steel-3 no-underline hover:text-brand md:inline">
              {t}
            </a>
          ))}
          <Button asChild size="sm" className="min-h-11 px-4 text-base">
            <Link to="/app">Fazer orçamento</Link>
          </Button>
        </nav>
      </div>
      <div className="hazard" />
    </header>

    <main>
      {/* HERO */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="pointer-events-none absolute -right-28 -top-28 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(255,196,0,.22),transparent_65%)]" />
        <div className="relative mx-auto grid max-w-[1120px] items-center gap-10 px-5 pb-14 pt-9 md:grid-cols-[1.05fr_.95fr] md:gap-11 md:pb-16 md:pt-14">
          <div>
            <span className="mb-4 inline-block rounded-full border-[1.5px] border-brand bg-brand/15 px-3.5 py-1 text-sm font-extrabold uppercase tracking-wider text-brand">Feito para quem trabalha em obra</span>
            <h1 className="mb-4 text-[clamp(34px,5.4vw,58px)] font-extrabold leading-[1.05] tracking-tight">
              Orçamento de obra pronto em <mark className="whitespace-nowrap bg-transparent text-brand">poucos minutos.</mark>
            </h1>
            <p className="mb-7 max-w-[34ch] text-[clamp(19px,2.2vw,23px)] text-[#dcdcdc]">
              Escolha o serviço, diga quantos m² e pronto: o <b>material é calculado sozinho</b> e o PDF sai bonito, pronto para mandar no WhatsApp.
            </p>
            <CTA className="w-full sm:w-auto">👉 Fazer meu orçamento grátis</CTA>
            <p className="mt-3.5 text-[15px] text-steel-3">Não precisa de login, cadastro nem cartão.</p>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2.5">
              {["100% grátis", "Sem login", "Funciona no celular"].map((t) => (
                <li key={t} className="flex items-center gap-2 text-base font-bold">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-brand text-[13px] font-black text-ink">✔</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* orçamento de exemplo */}
          <div className="relative" aria-hidden="true">
            <div className="ml-auto max-w-[440px] rotate-[2.2deg] overflow-hidden rounded-lg border-t-[10px] border-brand bg-white text-[14px] text-ink shadow-[0_30px_60px_rgba(0,0,0,.5)] max-md:mx-auto max-md:rotate-[1.2deg]">
              <div className="flex justify-between gap-2.5 border-b-4 border-brand bg-ink px-4 py-3.5 text-white">
                <div>
                  <b className="block text-[15px]">João Silva Reformas</b>
                  <small className="text-xs text-steel-3">(11) 91234-5678</small>
                </div>
                <div className="text-right">
                  <b className="block text-[17px] text-brand">ORÇAMENTO Nº 0001</b>
                  <small className="text-xs text-steel-3">Válido por 15 dias</small>
                </div>
              </div>
              <div className="px-4 py-3.5">
                <div className="mb-3 grid grid-cols-2 gap-2.5">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-steel-5">Cliente</span>
                    <div>
                      <b>Maria da Silva</b>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-steel-5">Local da obra</span>
                    <div>Rua das Flores, 120</div>
                  </div>
                </div>
                <table className="mb-2.5 w-full border-collapse">
                  <thead>
                    <tr className="bg-ink-2 text-left text-[10px] uppercase text-brand">
                      <th className="p-1.5">Descrição</th>
                      <th className="p-1.5 text-right">Qtd.</th>
                      <th className="p-1.5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="text-[13px]">
                    <tr className="bg-brand text-[10px] font-extrabold uppercase">
                      <td colSpan={3} className="p-1.5">Mão de obra</td>
                    </tr>
                    {[["Levantar parede", "20 m²", "R$ 1.000,00"], ["Assentar piso", "25 m²", "R$ 1.500,00"]].map((r) => (
                      <tr key={r[0]} className="border-b border-steel-2">
                        <td className="p-1.5">{r[0]}</td><td className="p-1.5 text-right">{r[1]}</td><td className="p-1.5 text-right"><b>{r[2]}</b></td>
                      </tr>
                    ))}
                    <tr className="bg-brand text-[10px] font-extrabold uppercase">
                      <td colSpan={3} className="p-1.5">Materiais</td>
                    </tr>
                    {[["Tijolo 8 furos", "550 un", "R$ 467,50"], ["Cimento 50 kg", "2 sacos", "R$ 76,00"]].map((r) => (
                      <tr key={r[0]} className="border-b border-steel-2">
                        <td className="p-1.5">{r[0]}</td><td className="p-1.5 text-right">{r[1]}</td><td className="p-1.5 text-right"><b>{r[2]}</b></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="flex items-center justify-between rounded-lg bg-ink px-3.5 py-2.5 font-extrabold text-white">
                  <span>TOTAL</span>
                  <b className="text-[22px] text-brand">R$ 3.043,50</b>
                </div>
                <div className="mt-2.5 border-l-4 border-brand bg-steel-1 px-3 py-2 text-xs">
                  <b>Pagamento:</b> 50% de entrada e 50% ao final · <b>Garantia:</b> 90 dias
                </div>
              </div>
            </div>
            <span className="absolute bottom-10 left-1 -rotate-[4deg] rounded-full bg-[#1faa59] px-3.5 py-2 text-[15px] font-black text-white shadow-lg max-md:bottom-2.5">📄 PDF pronto!</span>
          </div>
        </div>
        <div className="hazard" />
      </section>

      {/* COMO FUNCIONA */}
      <section id="como" className="bg-steel-1 py-14 md:py-[72px]">
        <div className="mx-auto max-w-[1120px] px-5 text-center">
          <Kicker>Como funciona</Kicker>
          <H2>Quatro passos. Sem complicação.</H2>
          <p className="mx-auto mb-9 max-w-[44ch] text-[21px] text-ink-3">Se você sabe usar o WhatsApp, sabe usar o Orça mais.</p>
          <ol className="grid gap-[18px] text-left sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([n, t, d]) => (
              <li key={n} className="rounded-[18px] border-[3px] border-ink bg-white p-[22px] shadow-[0_5px_0_#111]">
                <div className="mb-3 grid h-[50px] w-[50px] place-items-center rounded-full border-[3px] border-ink bg-brand text-[22px] font-black">{n}</div>
                <h3 className="mb-1.5 text-[22px] font-extrabold">{t}</h3>
                <p className="text-[17px] text-ink-3">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-9">
            <CTA>Começar agora</CTA>
          </div>
        </div>
      </section>

      {/* MATERIAL */}
      <section className="bg-ink py-14 text-white md:py-[72px]">
        <div className="mx-auto grid max-w-[1120px] items-center gap-8 px-5 md:grid-cols-2 md:gap-11">
          <div>
            <Kicker light>Adeus conta de cabeça</Kicker>
            <H2>O material é calculado sozinho.</H2>
            <p className="mb-6 max-w-[44ch] text-[21px] text-[#d6d6d6]">Você só diz os m². O Orça mais calcula o que precisa comprar, já com a perda de obra.</p>
            <ul className="mb-6 grid gap-3.5">
              {["Tijolo, cimento, areia, cal, argamassa e rejunte", "Não sabe os m²? Digite largura e altura que ele calcula", "Escolha quem compra o material: você ou o cliente"].map((t) => (
                <li key={t} className="flex items-start gap-3.5 text-xl">
                  <span className="mt-0.5 grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full bg-brand text-[15px] font-black text-ink">✔</span>
                  {t}
                </li>
              ))}
            </ul>
            <Button asChild size="lg">
              <Link to="/app">Experimentar agora</Link>
            </Button>
          </div>
          <div className="rounded-[20px] border-2 border-ink-3 bg-ink-2 p-[22px]" aria-label="Exemplo de cálculo">
            <div className="mb-3.5 flex items-center gap-3 rounded-2xl bg-ink px-4 py-3.5">
              <span className="text-[15px] text-steel-3">🧱 Levantar parede</span>
              <b className="ml-auto text-3xl text-brand">20 m²</b>
            </div>
            {[["Tijolo cerâmico", "550 un"], ["Cimento 50 kg", "2 sacos"], ["Areia média", "0,44 m³"], ["Cal hidratada", "2 sacos"]].map(([a, b]) => (
              <div key={a} className="flex justify-between gap-2.5 border-b border-dashed border-ink-3 px-1 py-2.5 text-[17px]">
                <span>{a}</span>
                <b className="whitespace-nowrap text-brand">{b}</b>
              </div>
            ))}
            <div className="mt-1.5 flex justify-between gap-2.5 px-1 py-2.5 text-[21px] font-black">
              <span>Material estimado</span>
              <b className="text-[26px] text-brand">R$ 649,50</b>
            </div>
            <small className="mt-2.5 block text-[13px] text-steel-3">Exemplo com preços médios de referência. Ajuste à sua região.</small>
          </div>
        </div>
      </section>

      {/* RECURSOS */}
      <section id="recursos" className="py-14 md:py-[72px]">
        <div className="mx-auto max-w-[1120px] px-5 text-center">
          <Kicker>Tudo que você precisa</Kicker>
          <H2>Feito para ser fácil de verdade.</H2>
          <p className="mx-auto mb-9 max-w-[44ch] text-[21px] text-ink-3">Letras grandes, botões grandes e linguagem simples. Para qualquer pessoa usar.</p>
          <div className="grid gap-[18px] text-left sm:grid-cols-2 lg:grid-cols-3">
            {FEATS.map(([i, t, d]) => (
              <article key={t} className="rounded-[18px] border-t-[6px] border-brand bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,.1)]">
                <div className="mb-2.5 text-4xl leading-none">{i}</div>
                <h3 className="mb-1.5 text-[22px] font-extrabold">{t}</h3>
                <p className="text-[17px] text-ink-3">{d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PARA QUEM */}
      <section className="bg-steel-1 py-14 md:py-[72px]">
        <div className="mx-auto max-w-[1120px] px-5 text-center">
          <Kicker>Para quem é</Kicker>
          <H2>Se trabalha em obra, é pra você.</H2>
          <p className="mx-auto mb-9 max-w-[44ch] text-[21px] text-ink-3">Chega de orçamento no caderno ou mensagem solta. Passe mais confiança e feche mais serviços.</p>
          <div className="flex flex-wrap justify-center gap-3">
            {WHO.map((w) => (
              <span key={w} className="rounded-full border-[3px] border-ink bg-white px-5 py-2.5 text-lg font-extrabold">
                {w}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="duvidas" className="py-14 md:py-[72px]">
        <div className="mx-auto max-w-[1120px] px-5 text-center">
          <Kicker>Dúvidas</Kicker>
          <H2>Perguntas frequentes</H2>
          <p className="mx-auto mb-9 max-w-[44ch] text-[21px] text-ink-3">Respostas rápidas e sem enrolação.</p>
          <div className="mx-auto grid max-w-[780px] gap-3 text-left">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group overflow-hidden rounded-2xl border-[3px] border-ink bg-white">
                <summary className="flex min-h-[62px] cursor-pointer list-none items-center justify-between gap-3.5 px-[22px] py-[18px] text-xl font-black [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-brand text-2xl font-black group-open:after:content-['−'] after:content-['+']" />
                </summary>
                <p className="px-[22px] pb-5 text-lg text-ink-3">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="bg-brand py-14 text-center md:py-[72px]">
        <div className="mx-auto max-w-[1120px] px-5">
          <h2 className="mb-3 text-[clamp(30px,5vw,50px)] font-extrabold leading-[1.1]">Seu próximo orçamento pode estar pronto em 5 minutos.</h2>
          <p className="mb-7 text-[21px]">Grátis, sem login e sem complicação.</p>
          <Button asChild variant="dark" size="lg" className="min-h-[68px] rounded-2xl px-8 text-[22px] text-brand">
            <Link to="/app">👉 Fazer meu orçamento agora</Link>
          </Button>
        </div>
      </section>
    </main>

    <footer className="bg-ink px-5 py-8 text-center text-[15px] text-steel-3">
      <b className="text-white">Orça mais</b> — orçamento de obra fácil e grátis.
      <br />
      Os preços são médias de referência e não substituem a cotação da sua região.
    </footer>
  </div>
);

export default Index;
