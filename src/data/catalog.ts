import type { Cat, PriceRow, Service } from "@/types";

/* Tabela de referência de preços — serviços e materiais de pedreiro.
   Valores médios aproximados do mercado brasileiro (variam por região, época e fornecedor).
   Tudo é editável na tela "Preços" e fica salvo no navegador do usuário. */

export const CATEGORIAS: Record<Cat, string> = {
  mo: "Mão de obra",
  mat: "Materiais",
  out: "Equipamentos e outros",
};

type Row = Omit<PriceRow, "id">;
const r = (cat: Cat, nome: string, un: string, min: number, med: number, max: number, k?: string): Row => ({ cat, nome, un, min, med, max, k });

export const PRECOS_PADRAO: Row[] = [
  // ---------- MÃO DE OBRA ----------
  r("mo", "Diária de pedreiro", "dia", 180, 250, 350, "diaria"),
  r("mo", "Diária de servente / ajudante", "dia", 110, 140, 180, "servente"),
  r("mo", "Alvenaria de tijolo / bloco cerâmico (vedação)", "m²", 35, 50, 70, "alv"),
  r("mo", "Alvenaria de bloco de concreto", "m²", 45, 65, 90),
  r("mo", "Chapisco", "m²", 6, 9, 14, "chapisco"),
  r("mo", "Emboço / reboco", "m²", 25, 35, 50, "reboco"),
  r("mo", "Massa única (reboco paulista)", "m²", 30, 42, 60),
  r("mo", "Contrapiso / regularização de piso", "m²", 25, 38, 55, "contrapiso"),
  r("mo", "Assentamento de piso cerâmico / porcelanato", "m²", 40, 60, 100, "piso"),
  r("mo", "Assentamento de revestimento de parede", "m²", 40, 60, 95, "revest"),
  r("mo", "Assentamento de rodapé", "m", 8, 12, 18),
  r("mo", "Rejuntamento", "m²", 8, 12, 18),
  r("mo", "Impermeabilização (laje, banheiro, baldrame)", "m²", 35, 55, 90, "imper"),
  r("mo", "Pintura de parede (2 demãos, c/ massa)", "m²", 18, 28, 45, "pintura"),
  r("mo", "Demolição de alvenaria", "m²", 30, 50, 80, "demol"),
  r("mo", "Retirada de piso / revestimento", "m²", 20, 35, 55),
  r("mo", "Concretagem de laje (mão de obra)", "m²", 80, 120, 180, "laje"),
  r("mo", "Fundação — baldrame / sapata (mão de obra)", "m", 80, 130, 200),
  r("mo", "Muro (alvenaria + reboco 2 faces)", "m²", 70, 100, 150, "muro"),
  r("mo", "Calçada / piso de concreto", "m²", 35, 55, 85, "calcada"),
  r("mo", "Instalação de porta / janela (chumbamento)", "un", 80, 150, 250),
  r("mo", "Ponto hidráulico (água / esgoto)", "pt", 80, 130, 200),
  r("mo", "Ponto elétrico (eletroduto + caixa)", "pt", 60, 100, 160),
  r("mo", "Limpeza final de obra", "m²", 5, 10, 18),

  // ---------- MATERIAIS ----------
  r("mat", "Cimento CP-II 50 kg", "saco", 32, 38, 46, "cimento"),
  r("mat", "Areia média", "m³", 110, 150, 220, "areia"),
  r("mat", "Areia fina", "m³", 120, 160, 230),
  r("mat", "Brita 1", "m³", 120, 160, 220),
  r("mat", "Tijolo cerâmico 8 furos (9x19x19)", "milheiro", 650, 850, 1100, "tijolo"),
  r("mat", "Bloco de concreto 14x19x39", "un", 3.8, 4.8, 6.5),
  r("mat", "Cal hidratada 20 kg", "saco", 15, 20, 28, "cal"),
  r("mat", "Argamassa colante AC-I 20 kg", "saco", 14, 20, 28),
  r("mat", "Argamassa colante AC-II 20 kg", "saco", 22, 30, 42, "acii"),
  r("mat", "Argamassa colante AC-III 20 kg", "saco", 32, 45, 65),
  r("mat", "Rejunte 1 kg", "un", 5, 9, 16, "rejunte"),
  r("mat", "Vergalhão CA-50 6,3 mm (barra 12 m)", "barra", 22, 30, 40),
  r("mat", "Vergalhão CA-50 8 mm (barra 12 m)", "barra", 35, 45, 60),
  r("mat", "Vergalhão CA-50 10 mm (barra 12 m)", "barra", 50, 65, 85),
  r("mat", "Tela soldada Q-92 (painel 2x3 m)", "painel", 70, 95, 130, "tela"),
  r("mat", "Concreto usinado fck 25 MPa", "m³", 400, 480, 580, "concreto"),
  r("mat", "Impermeabilizante / manta líquida 18 L", "balde", 180, 260, 380, "imperprod"),
  r("mat", "Piso cerâmico", "m²", 25, 45, 90, "pisoc"),
  r("mat", "Porcelanato", "m²", 45, 80, 180),
  r("mat", "Tubo PVC esgoto 100 mm (barra 6 m)", "barra", 45, 60, 85),
  r("mat", "Tinta acrílica 18 L", "lata", 180, 280, 450, "tinta"),
  r("mat", "Massa corrida 18 L", "lata", 70, 100, 150, "massa"),
  r("mat", "Arame recozido", "kg", 14, 18, 25),
  r("mat", "Prego", "kg", 14, 18, 26),

  // ---------- EQUIPAMENTOS E OUTROS ----------
  r("out", "Caçamba de entulho 4 m³", "un", 250, 350, 500, "cacamba"),
  r("out", "Frete de material", "viagem", 80, 150, 300),
  r("out", "Aluguel de andaime (módulo)", "mês", 40, 60, 90),
  r("out", "Aluguel de betoneira", "dia", 40, 60, 90),
  r("out", "Aluguel de martelete / rompedor", "dia", 80, 120, 180),
  r("out", "Projeto / ART / laudo técnico", "vb", 300, 600, 1500),
  r("out", "Deslocamento / mobilização de equipe", "vb", 50, 120, 300),
];

/* Serviços em botões grandes + consumo estimado de material por unidade (com 10% de perda aplicada no cálculo).
   per = quantidade por m² (ou por unidade). div = preço vem por milheiro → vira por unidade. */
export const SERVICOS: Service[] = [
  { id: "alv", icone: "🧱", nome: "Levantar parede", dica: "Parede de tijolo ou bloco", un: "m²", k: "alv",
    mats: [{ k: "tijolo", per: 25, un: "un", div: 1000 }, { k: "cimento", per: 0.09 }, { k: "areia", per: 0.02 }, { k: "cal", per: 0.05 }] },
  { id: "chapisco", icone: "🪣", nome: "Chapisco", dica: "Primeira camada na parede", un: "m²", k: "chapisco",
    mats: [{ k: "cimento", per: 0.05 }, { k: "areia", per: 0.004 }] },
  { id: "reboco", icone: "🧽", nome: "Rebocar parede", dica: "Massa para alisar a parede", un: "m²", k: "reboco",
    mats: [{ k: "cimento", per: 0.12 }, { k: "areia", per: 0.025 }, { k: "cal", per: 0.08 }] },
  { id: "contrapiso", icone: "⬜", nome: "Contrapiso", dica: "Base antes de colocar o piso", un: "m²", k: "contrapiso",
    mats: [{ k: "cimento", per: 0.32 }, { k: "areia", per: 0.045 }] },
  { id: "piso", icone: "🔲", nome: "Assentar piso", dica: "Cerâmica ou porcelanato no chão", un: "m²", k: "piso",
    mats: [{ k: "pisoc", per: 1 }, { k: "acii", per: 0.25 }, { k: "rejunte", per: 0.4 }] },
  { id: "revest", icone: "🚿", nome: "Azulejo na parede", dica: "Banheiro, cozinha, fachada", un: "m²", k: "revest",
    mats: [{ k: "pisoc", per: 1 }, { k: "acii", per: 0.25 }, { k: "rejunte", per: 0.3 }] },
  { id: "laje", icone: "🏠", nome: "Laje", dica: "Teto de concreto", un: "m²", k: "laje",
    mats: [{ k: "concreto", per: 0.12 }, { k: "tela", per: 0.18 }] },
  { id: "muro", icone: "🧱", nome: "Muro", dica: "Muro completo com reboco", un: "m²", k: "muro",
    mats: [{ k: "tijolo", per: 25, un: "un", div: 1000 }, { k: "cimento", per: 0.35 }, { k: "areia", per: 0.07 }, { k: "cal", per: 0.1 }] },
  { id: "calcada", icone: "🛣️", nome: "Calçada / piso de concreto", dica: "Quintal, garagem, calçada", un: "m²", k: "calcada",
    mats: [{ k: "concreto", per: 0.07 }, { k: "tela", per: 0.18 }] },
  { id: "imper", icone: "💧", nome: "Impermeabilizar", dica: "Contra infiltração e goteira", un: "m²", k: "imper",
    mats: [{ k: "imperprod", per: 0.04 }] },
  { id: "pintura", icone: "🎨", nome: "Pintar parede", dica: "Massa corrida e tinta", un: "m²", k: "pintura",
    mats: [{ k: "massa", per: 0.015 }, { k: "tinta", per: 0.01 }] },
  { id: "demol", icone: "🔨", nome: "Quebrar / demolir", dica: "Derrubar parede ou piso", un: "m²", k: "demol",
    mats: [{ k: "cacamba", per: 0.05 }] },
  { id: "diaria", icone: "👷", nome: "Diária de pedreiro", dica: "Cobrar por dia de trabalho", un: "dia", k: "diaria", mats: [] },
  { id: "servente", icone: "🧑‍🔧", nome: "Diária de ajudante", dica: "Servente / auxiliar", un: "dia", k: "servente", mats: [] },
];

export const FRASES_OBS = [
  "O material é por conta do cliente.",
  "Não inclui a retirada do entulho.",
  "O cliente deve garantir água e energia no local.",
  "O serviço começa após o pagamento da entrada.",
  "Alterações no serviço podem mudar o valor.",
];

export const TIER_NAME = { min: "Mais barato", med: "Normal", max: "Mais caro" } as const;
