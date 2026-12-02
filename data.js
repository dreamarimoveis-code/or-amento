/* Tabela de referência de preços — serviços e materiais de pedreiro.
   Valores médios aproximados do mercado brasileiro (podem variar por região, época e fornecedor).
   Tudo é editável na aba "Tabela de preços" e fica salvo no navegador. */
const CATEGORIAS = {
  mo: "Mão de obra",
  mat: "Materiais",
  out: "Equipamentos e outros",
};

const PRECOS_PADRAO = [
  // ---------- MÃO DE OBRA ----------
  { cat: "mo", nome: "Diária de pedreiro", un: "dia", min: 180, med: 250, max: 350 },
  { cat: "mo", nome: "Diária de servente / ajudante", un: "dia", min: 110, med: 140, max: 180 },
  { cat: "mo", nome: "Alvenaria de tijolo / bloco cerâmico (vedação)", un: "m²", min: 35, med: 50, max: 70 },
  { cat: "mo", nome: "Alvenaria de bloco de concreto", un: "m²", min: 45, med: 65, max: 90 },
  { cat: "mo", nome: "Chapisco", un: "m²", min: 6, med: 9, max: 14 },
  { cat: "mo", nome: "Emboço / reboco", un: "m²", min: 25, med: 35, max: 50 },
  { cat: "mo", nome: "Massa única (reboco paulista)", un: "m²", min: 30, med: 42, max: 60 },
  { cat: "mo", nome: "Contrapiso / regularização de piso", un: "m²", min: 25, med: 38, max: 55 },
  { cat: "mo", nome: "Assentamento de piso cerâmico / porcelanato", un: "m²", min: 40, med: 60, max: 100 },
  { cat: "mo", nome: "Assentamento de revestimento de parede", un: "m²", min: 40, med: 60, max: 95 },
  { cat: "mo", nome: "Assentamento de rodapé", un: "m", min: 8, med: 12, max: 18 },
  { cat: "mo", nome: "Rejuntamento", un: "m²", min: 8, med: 12, max: 18 },
  { cat: "mo", nome: "Impermeabilização (laje, banheiro, baldrame)", un: "m²", min: 35, med: 55, max: 90 },
  { cat: "mo", nome: "Pintura de parede (2 demãos, c/ massa)", un: "m²", min: 18, med: 28, max: 45 },
  { cat: "mo", nome: "Demolição de alvenaria", un: "m²", min: 30, med: 50, max: 80 },
  { cat: "mo", nome: "Retirada de piso / revestimento", un: "m²", min: 20, med: 35, max: 55 },
  { cat: "mo", nome: "Concretagem de laje (mão de obra)", un: "m²", min: 80, med: 120, max: 180 },
  { cat: "mo", nome: "Fundação — baldrame / sapata (mão de obra)", un: "m", min: 80, med: 130, max: 200 },
  { cat: "mo", nome: "Muro (alvenaria + reboco 2 faces)", un: "m²", min: 70, med: 100, max: 150 },
  { cat: "mo", nome: "Calçada / piso de concreto", un: "m²", min: 35, med: 55, max: 85 },
  { cat: "mo", nome: "Instalação de porta / janela (chumbamento)", un: "un", min: 80, med: 150, max: 250 },
  { cat: "mo", nome: "Ponto hidráulico (água / esgoto)", un: "pt", min: 80, med: 130, max: 200 },
  { cat: "mo", nome: "Ponto elétrico (eletroduto + caixa)", un: "pt", min: 60, med: 100, max: 160 },
  { cat: "mo", nome: "Limpeza final de obra", un: "m²", min: 5, med: 10, max: 18 },

  // ---------- MATERIAIS ----------
  { cat: "mat", nome: "Cimento CP-II 50 kg", un: "saco", min: 32, med: 38, max: 46 },
  { cat: "mat", nome: "Areia média", un: "m³", min: 110, med: 150, max: 220 },
  { cat: "mat", nome: "Areia fina", un: "m³", min: 120, med: 160, max: 230 },
  { cat: "mat", nome: "Brita 1", un: "m³", min: 120, med: 160, max: 220 },
  { cat: "mat", nome: "Tijolo cerâmico 8 furos (9x19x19)", un: "milheiro", min: 650, med: 850, max: 1100 },
  { cat: "mat", nome: "Bloco de concreto 14x19x39", un: "un", min: 3.8, med: 4.8, max: 6.5 },
  { cat: "mat", nome: "Cal hidratada 20 kg", un: "saco", min: 15, med: 20, max: 28 },
  { cat: "mat", nome: "Argamassa colante AC-I 20 kg", un: "saco", min: 14, med: 20, max: 28 },
  { cat: "mat", nome: "Argamassa colante AC-II 20 kg", un: "saco", min: 22, med: 30, max: 42 },
  { cat: "mat", nome: "Argamassa colante AC-III 20 kg", un: "saco", min: 32, med: 45, max: 65 },
  { cat: "mat", nome: "Rejunte 1 kg", un: "un", min: 5, med: 9, max: 16 },
  { cat: "mat", nome: "Vergalhão CA-50 6,3 mm (barra 12 m)", un: "barra", min: 22, med: 30, max: 40 },
  { cat: "mat", nome: "Vergalhão CA-50 8 mm (barra 12 m)", un: "barra", min: 35, med: 45, max: 60 },
  { cat: "mat", nome: "Vergalhão CA-50 10 mm (barra 12 m)", un: "barra", min: 50, med: 65, max: 85 },
  { cat: "mat", nome: "Tela soldada Q-92 (painel 2x3 m)", un: "painel", min: 70, med: 95, max: 130 },
  { cat: "mat", nome: "Concreto usinado fck 25 MPa", un: "m³", min: 400, med: 480, max: 580 },
  { cat: "mat", nome: "Impermeabilizante / manta líquida 18 L", un: "balde", min: 180, med: 260, max: 380 },
  { cat: "mat", nome: "Piso cerâmico", un: "m²", min: 25, med: 45, max: 90 },
  { cat: "mat", nome: "Porcelanato", un: "m²", min: 45, med: 80, max: 180 },
  { cat: "mat", nome: "Tubo PVC esgoto 100 mm (barra 6 m)", un: "barra", min: 45, med: 60, max: 85 },
  { cat: "mat", nome: "Tinta acrílica 18 L", un: "lata", min: 180, med: 280, max: 450 },
  { cat: "mat", nome: "Massa corrida 18 L", un: "lata", min: 70, med: 100, max: 150 },
  { cat: "mat", nome: "Arame recozido", un: "kg", min: 14, med: 18, max: 25 },
  { cat: "mat", nome: "Prego", un: "kg", min: 14, med: 18, max: 26 },

  // ---------- EQUIPAMENTOS E OUTROS ----------
  { cat: "out", nome: "Caçamba de entulho 4 m³", un: "un", min: 250, med: 350, max: 500 },
  { cat: "out", nome: "Frete de material", un: "viagem", min: 80, med: 150, max: 300 },
  { cat: "out", nome: "Aluguel de andaime (módulo)", un: "mês", min: 40, med: 60, max: 90 },
  { cat: "out", nome: "Aluguel de betoneira", un: "dia", min: 40, med: 60, max: 90 },
  { cat: "out", nome: "Aluguel de martelete / rompedor", un: "dia", min: 80, med: 120, max: 180 },
  { cat: "out", nome: "Projeto / ART / laudo técnico", un: "vb", min: 300, med: 600, max: 1500 },
  { cat: "out", nome: "Deslocamento / mobilização de equipe", un: "vb", min: 50, med: 120, max: 300 },
];

/* ---------- Chaves para achar preços por código (mesmo se o nome for editado) ---------- */
const CHAVES = {
  diaria: "Diária de pedreiro", servente: "Diária de servente / ajudante",
  alv: "Alvenaria de tijolo / bloco cerâmico (vedação)", chapisco: "Chapisco", reboco: "Emboço / reboco",
  contrapiso: "Contrapiso / regularização de piso", piso: "Assentamento de piso cerâmico / porcelanato",
  revest: "Assentamento de revestimento de parede", imper: "Impermeabilização (laje, banheiro, baldrame)",
  pintura: "Pintura de parede (2 demãos, c/ massa)", demol: "Demolição de alvenaria",
  laje: "Concretagem de laje (mão de obra)", muro: "Muro (alvenaria + reboco 2 faces)", calcada: "Calçada / piso de concreto",
  cimento: "Cimento CP-II 50 kg", areia: "Areia média", tijolo: "Tijolo cerâmico 8 furos (9x19x19)", cal: "Cal hidratada 20 kg",
  acii: "Argamassa colante AC-II 20 kg", rejunte: "Rejunte 1 kg", pisoc: "Piso cerâmico",
  tela: "Tela soldada Q-92 (painel 2x3 m)", concreto: "Concreto usinado fck 25 MPa",
  imperprod: "Impermeabilizante / manta líquida 18 L", tinta: "Tinta acrílica 18 L", massa: "Massa corrida 18 L",
  cacamba: "Caçamba de entulho 4 m³",
};
PRECOS_PADRAO.forEach((p) => { const k = Object.keys(CHAVES).find((x) => CHAVES[x] === p.nome); if (k) p.k = k; });

/* ---------- Serviços em botões grandes + consumo estimado de material por unidade ----------
   per = quantidade de material por m² (ou por unidade). div = preço vem por milheiro → vira por unidade.
   Estimativas médias com 10% de perda. */
const SERVICOS = [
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

/* ---------- Frases prontas (toque para adicionar) ---------- */
const FRASES_OBS = [
  "O material é por conta do cliente.",
  "Não inclui a retirada do entulho.",
  "O cliente deve garantir água e energia no local.",
  "O serviço começa após o pagamento da entrada.",
  "Alterações no serviço podem mudar o valor.",
];
