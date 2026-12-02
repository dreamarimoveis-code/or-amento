import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calculator, FileText, FolderOpen, MessageCircle, Plus, Smartphone, Tags, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const STEPS = [
  ["Cliente", "Nome do cliente e local da obra."],
  ["Serviços", "Toque no que vai fazer e diga os m²."],
  ["Pagamento", "Entrada, parcelas, prazo e garantia."],
  ["Pronto", "Baixe o PDF ou envie pelo WhatsApp."],
];

const FEATS: [typeof FileText, string, string][] = [
  [FileText, "PDF profissional", "Folha A4 com seus dados, itens, total, prazo e garantia."],
  [MessageCircle, "WhatsApp", "Envie o orçamento direto para o cliente com um toque."],
  [Tags, "Preços de referência", "Mínimo, médio e máximo. Ajuste para a sua cidade."],
  [Volume2, "Instruções em voz alta", "Cada passo pode ser lido para você."],
  [FolderOpen, "Orçamentos salvos", "Abra, copie ou apague quando quiser."],
  [Smartphone, "Funciona no celular", "Abra no navegador. Não precisa instalar nada."],
];

const FAQ = [
  ["Precisa pagar ou fazer cadastro?", "Não. É grátis e não pede login, e-mail nem cartão."],
  ["Onde ficam salvos os meus orçamentos?", "Só no seu aparelho, dentro do navegador. Nada é enviado para servidor. Faça uma cópia de segurança de vez em quando em Orçamentos."],
  ["Os preços estão certos?", "São médias de referência. Variam por cidade e fornecedor. Ajuste na aba Preços para a sua região."],
  ["O cálculo de material é exato?", "É uma estimativa com 10% de perda. Confira com a sua experiência antes de fechar o valor."],
];

const CTA = ({ children, dark, full }: { children: ReactNode; dark?: boolean; full?: boolean }) => (
  <Button asChild size="lg" variant={dark ? "default" : "dark"} className={`px-7 ${full ? "w-full sm:w-auto" : ""}`}>
    <Link to="/app">
      {children} <ArrowRight className="h-4 w-4" />
    </Link>
  </Button>
);

const Label = ({ children }: { children: ReactNode }) => <p className="eyebrow mb-3">{children}</p>;
const H2 = ({ children }: { children: ReactNode }) => <h2 className="mb-3 text-[clamp(26px,3.6vw,38px)] font-semibold leading-[1.15] tracking-tight">{children}</h2>;

const Index = () => (
  <div className="bg-[#fafaf8] text-[17px]" id="topo">
    <header className="sticky top-0 z-50 border-b border-border bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-[1080px] items-center gap-4 px-5 py-3">
        <a href="#topo" className="flex items-center gap-2 no-underline" aria-label="Orça mais">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand">
            <Plus className="h-5 w-5" strokeWidth={3} />
          </span>
          <b className="text-lg font-semibold tracking-tight">Orça mais</b>
        </a>
        <nav className="ml-auto flex items-center gap-6" aria-label="Seções">
          {[["#como", "Como funciona"], ["#recursos", "Recursos"], ["#duvidas", "Dúvidas"]].map(([h, t]) => (
            <a key={h} href={h} className="hidden text-sm font-medium text-steel-5 no-underline hover:text-foreground md:inline">
              {t}
            </a>
          ))}
          <Button asChild size="sm" variant="dark">
            <Link to="/app">Fazer orçamento</Link>
          </Button>
        </nav>
      </div>
    </header>

    <main>
      {/* HERO */}
      <section className="mx-auto grid max-w-[1080px] items-center gap-12 px-5 pb-12 pt-10 md:grid-cols-[1.1fr_.9fr] md:pb-24 md:pt-24">
        <div>
          <h1 className="mb-5 text-[clamp(34px,5.6vw,60px)] font-semibold leading-[1.05] tracking-tight">
            Orçamento de obra pronto em <span className="rounded bg-brand px-1.5">minutos.</span>
          </h1>
          <p className="mb-7 max-w-[36ch] text-lg text-steel-5 sm:text-xl">Escolha o serviço, diga os m² e o material é calculado sozinho. O PDF sai pronto para enviar.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <CTA full>Fazer meu orçamento</CTA>
            <span className="text-sm text-steel-5">Grátis · sem login · sem cadastro</span>
          </div>
        </div>

        <div aria-hidden="true" className="mx-auto w-full max-w-[400px]">
          <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-pop">
            <div className="flex items-start justify-between border-b border-border px-5 py-4 text-sm">
              <div>
                <b className="block font-semibold">João Silva Reformas</b>
                <span className="text-steel-5">(11) 91234-5678</span>
              </div>
              <div className="text-right">
                <b className="block font-semibold">Orçamento nº 0001</b>
                <span className="text-steel-5">Válido por 15 dias</span>
              </div>
            </div>
            <div className="px-5 py-4 text-sm">
              <p className="mb-3 text-steel-5">
                Para <b className="font-medium text-foreground">Maria da Silva</b> · Rua das Flores, 120
              </p>
              {[
                ["Levantar parede · 20 m²", "R$ 1.000,00"],
                ["Assentar piso · 25 m²", "R$ 1.500,00"],
                ["Tijolo 8 furos · 550 un", "R$ 467,50"],
                ["Cimento 50 kg · 2 sacos", "R$ 76,00"],
              ].map(([a, b]) => (
                <div key={a} className="flex justify-between gap-3 border-b border-border py-2">
                  <span>{a}</span>
                  <b className="font-medium">{b}</b>
                </div>
              ))}
              <div className="mt-4 flex items-center justify-between rounded-xl bg-ink px-4 py-3 text-white">
                <span>Total</span>
                <b className="text-xl font-semibold text-brand">R$ 3.043,50</b>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section id="como" className="border-y border-border bg-white py-12 md:py-20">
        <div className="mx-auto max-w-[1080px] px-5">
          <Label>Como funciona</Label>
          <H2>Quatro passos, sem complicação.</H2>
          <ol className="mt-8 grid grid-cols-2 gap-x-5 gap-y-7 lg:grid-cols-4">
            {STEPS.map(([t, d], i) => (
              <li key={t}>
                <span className="mb-3 grid h-8 w-8 place-items-center rounded-full bg-brand text-sm font-semibold">{i + 1}</span>
                <h3 className="mb-1 text-base font-semibold sm:text-lg">{t}</h3>
                <p className="text-sm text-steel-5 sm:text-base">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* MATERIAL */}
      <section className="mx-auto grid max-w-[1080px] items-center gap-10 px-5 py-12 md:grid-cols-2 md:gap-16 md:py-24">
        <div>
          <Label>Material</Label>
          <H2>Você diz os m². Ele calcula o resto.</H2>
          <p className="mb-6 max-w-[40ch] text-steel-5">Tijolo, cimento, areia, cal, argamassa e rejunte, já com a perda de obra. Não sabe os m²? Digite largura e altura.</p>
          <CTA full>Experimentar</CTA>
        </div>
        <div className="rounded-2xl border border-border bg-white p-6 shadow-soft" aria-label="Exemplo de cálculo">
          <div className="mb-4 flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm text-steel-5">
              <Calculator className="h-4 w-4" /> Levantar parede
            </span>
            <b className="text-2xl font-semibold">20 m²</b>
          </div>
          {[["Tijolo cerâmico", "550 un"], ["Cimento 50 kg", "2 sacos"], ["Areia média", "0,44 m³"], ["Cal hidratada", "2 sacos"]].map(([a, b]) => (
            <div key={a} className="flex justify-between border-t border-border py-2.5 text-base">
              <span>{a}</span>
              <b className="font-medium">{b}</b>
            </div>
          ))}
          <div className="flex justify-between border-t border-border pt-3.5 text-base font-semibold">
            <span>Material estimado</span>
            <b>R$ 649,50</b>
          </div>
        </div>
      </section>

      {/* RECURSOS */}
      <section id="recursos" className="border-y border-border bg-white py-12 md:py-20">
        <div className="mx-auto max-w-[1080px] px-5">
          <Label>Recursos</Label>
          <H2>Simples de verdade.</H2>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-3 lg:gap-x-10">
            {FEATS.map(([Icon, t, d]) => (
              <article key={t}>
                <Icon className="mb-3 h-6 w-6" strokeWidth={1.75} />
                <h3 className="mb-1 text-base font-semibold sm:text-lg">{t}</h3>
                <p className="text-sm text-steel-5 sm:text-base">{d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="duvidas" className="mx-auto max-w-[760px] px-5 py-12 md:py-24">
        <Label>Dúvidas</Label>
        <H2>Perguntas frequentes</H2>
        <div className="mt-8 divide-y divide-border border-y border-border">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                {q}
                <span className="text-2xl font-light text-steel-5 after:content-['+'] group-open:after:content-['−']" />
              </summary>
              <p className="mt-2 max-w-[60ch] text-base text-steel-5">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="mx-auto max-w-[1080px] px-5 pb-14 md:pb-20">
        <div className="rounded-3xl bg-ink px-5 py-12 text-center text-white md:py-16">
          <h2 className="mx-auto mb-3 max-w-[20ch] text-[clamp(26px,4vw,40px)] font-semibold leading-[1.15] tracking-tight">Seu próximo orçamento em 5 minutos.</h2>
          <p className="mb-7 text-steel-3">Grátis, sem login e sem complicação.</p>
          <CTA dark full>Fazer meu orçamento</CTA>
        </div>
      </section>
    </main>

    <footer className="border-t border-border px-5 py-8 text-center text-sm text-steel-5">
      Orça mais — orçamento de obra fácil e grátis. Os preços são médias de referência e não substituem a cotação da sua região.
    </footer>
  </div>
);

export default Index;
