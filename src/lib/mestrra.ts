export const money = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
export const shortDate = (value: string) =>
  new Date(value.length === 10 ? `${value}T12:00:00` : value).toLocaleDateString("pt-BR");
export const phoneMask = (value: string) =>
  value
    .replace(/\D/g, "")
    .slice(0, 11)
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d{1,4})$/, "$1-$2");
export function priceCalculation(
  materials: number,
  minutes: number,
  hourly: number,
  fixedPercent: number,
  taxPercent: number,
  margin: number,
) {
  const labor = (minutes / 60) * hourly;
  const fixed = ((materials + labor) * fixedPercent) / 100;
  const cost = materials + labor + fixed;
  const denominator = 1 - (taxPercent + margin) / 100;
  if (denominator <= 0) return { labor, fixed, cost, price: 0, tax: 0, profit: 0, valid: false };
  const price = cost / denominator;
  return {
    labor,
    fixed,
    cost,
    price,
    tax: (price * taxPercent) / 100,
    profit: (price * margin) / 100,
    valid: true,
  };
}
export function unitCost(regular: number, promo: number | null, quantity: number, active: boolean) {
  if (!Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(regular) || regular < 0)
    return 0;
  return (active && promo && promo > 0 ? promo : regular) / quantity;
}

export function inventoryUnitCost(
  item: {
    regular_price: number;
    promo_price: number | null;
    package_quantity: number;
    is_promo_active: boolean;
  },
  regular = false,
) {
  return unitCost(
    item.regular_price,
    item.promo_price,
    item.package_quantity,
    !regular && item.is_promo_active,
  );
}

export const preciseMoney = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 4,
    maximumFractionDigits: 6,
  }).format(value);

export function fixedAllocationPercent(materials: number, labor: number, allocation: number) {
  const direct = materials + labor;
  return direct > 0 ? (allocation / direct) * 100 : 0;
}

export function inventoryInputError(input: {
  regular: number;
  promo: number;
  quantity: number;
  stock: number;
  active: boolean;
  unit: string;
}) {
  if (!["g", "ml", "un", "cm"].includes(input.unit)) return "Selecione a unidade base do insumo.";
  if (!Number.isFinite(input.quantity) || input.quantity <= 0)
    return "Informe a quantidade real da embalagem na unidade base.";
  if (
    ![input.regular, input.promo, input.stock].every(
      (value) => Number.isFinite(value) && value >= 0,
    )
  )
    return "Preços e estoque devem ser valores válidos, sem negativos.";
  if (input.active && input.promo <= 0)
    return "Informe um preço promocional maior que zero antes de ativá-lo.";
  return null;
}

export function suggestedHourlyRate(goal: number, hours: number) {
  return Number.isFinite(goal) && goal >= 0 && Number.isFinite(hours) && hours > 0
    ? goal / hours
    : null;
}

export type PricingValidation = {
  name: string;
  totalMinutes: number;
  hourly: number;
  fixedPercent: number;
  taxPercent: number;
  margin: number;
  promo: number;
  cost: number;
  price: number;
  priceValid: boolean;
  recipes: { inventory_item_id: string; quantity_used: number }[];
};

export function pricingError(input: PricingValidation): string | null {
  if (!input.name.trim()) return "Informe o nome do item.";
  if (!input.recipes.length) {
    return "Adicione pelo menos 1 insumo do estoque com quantidade usada.";
  }
  if (!input.priceValid || input.price <= 0) {
    return "Ajuste taxas e margem para obter um preço válido.";
  }
  const values = [
    input.totalMinutes,
    input.hourly,
    input.fixedPercent,
    input.taxPercent,
    input.margin,
    input.promo,
    input.cost,
  ];
  if (values.some((value) => !Number.isFinite(value) || value < 0)) {
    return "Valores negativos ou inválidos não são permitidos.";
  }
  if (
    input.recipes.some(
      (row) =>
        !row.inventory_item_id || !Number.isFinite(row.quantity_used) || row.quantity_used <= 0,
    )
  ) {
    return "Informe um insumo e uma quantidade maior que zero em cada linha da ficha técnica.";
  }
  if (input.promo > 0 && input.promo < input.cost) {
    return "O preço promocional não pode ficar abaixo do custo.";
  }
  return null;
}
export const routeMeta = (title: string, description: string) => ({
  meta: [
    { title: `${title} · mestrra` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} · mestrra` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
export type ContentInput = {
  name: string;
  target_audience?: string | null;
  main_benefit?: string | null;
  pain_point_solved?: string | null;
  suggested_price: number;
  promo_sale_price?: number | null;
  is_promo_sale_active?: boolean;
};
export function generateCopy(item: ContentInput, tone: string, channel: string, link = "") {
  const price = money(
    item.is_promo_sale_active && item.promo_sale_price
      ? item.promo_sale_price
      : item.suggested_price,
  );
  const audience = item.target_audience || "quem busca qualidade e cuidado";
  const benefit = item.main_benefit || "qualidade e atenção em cada detalhe";
  const pain = item.pain_point_solved || "a dificuldade de encontrar a solução certa";
  const opening =
    tone === "urgente"
      ? `Hoje é o dia de conhecer ${item.name}!`
      : tone === "educativo"
        ? `O que você precisa saber antes de escolher ${item.name}?`
        : tone === "objecao"
          ? `Vale a pena investir em ${item.name}?`
          : `Um cuidado especial para você: ${item.name}.`;
  const cta = `Quer saber mais? Me chame e vamos conversar!${link ? `\n${link}` : ""}`;
  if (channel === "whatsapp")
    return [
      {
        title: "Apresentação irresistível",
        tag: "PRIMEIRO CONTATO",
        text: `Olá! Que bom receber seu contato. 😊\n\n${opening}\nFoi pensado para ${audience}, com foco em ${benefit}.\n\nO investimento é de ${price}. Posso te explicar como funciona?${link ? `\n${link}` : ""}`,
      },
      {
        title: "Quebra de objeção",
        tag: "VALOR, NÃO SÓ PREÇO",
        text: `Entendo que você queira avaliar com calma. ${item.name} não é só uma compra: é uma forma de lidar com ${pain} e ter ${benefit}.\n\nO valor é ${price}. Qual ponto você gostaria de entender melhor antes de decidir?`,
      },
      {
        title: "Follow-up educado",
        tag: "RETOMAR A CONVERSA",
        text: `Oi! Passando para saber se ficou alguma dúvida sobre ${item.name}. 😊\n\nEstou por aqui para ajudar na sua escolha, sem pressa. Faz sentido para o que você precisa hoje?\n\n${cta}`,
      },
      {
        title: "Reativação e pós-venda",
        tag: "CULTIVAR RELACIONAMENTOS",
        text: `Olá! Como foi sua experiência com a gente? Sua opinião importa muito.\n\nLembrei de você porque ${item.name} pode ser uma ótima escolha para ter ${benefit} de novo.\n\nSe quiser, te conto os detalhes. ${price}. ${cta}`,
      },
    ];
  return [
    {
      title: "Roteiro de Reels",
      tag: "30–45 SEGUNDOS · AIDA",
      text: `[0–3s · GANCHO]\n${opening}\n\n[3–18s · DESENVOLVIMENTO]\nMostre como ${item.name} ajuda a resolver ${pain}. Apresente o processo com imagens reais.\n\n[18–30s · DIFERENCIAL]\nDestaque ${benefit} e mostre um detalhe concreto do produto ou atendimento.\n\n[30–45s · CHAMADA]\nPara ${audience}. A partir de ${price}. ${cta}`,
    },
    {
      title: "Sequência de Stories",
      tag: "4 STORIES · PAS",
      text: `STORY 1 · CONVERSA\nVocê também sente ${pain}? Enquete: “Sim” / “Quero saber mais”.\n\nSTORY 2 · BASTIDORES\nMostre como ${item.name} é preparado, com cuidado em cada detalhe.\n\nSTORY 3 · BENEFÍCIO\n${benefit}. Responda uma dúvida real que você costuma receber.\n\nSTORY 4 · OFERTA\n${item.name} por ${price}. ${cta}`,
    },
    {
      title: "Legenda para Feed",
      tag: "FEED & CARROSSEL · ANTES–DEPOIS–PONTE",
      text: `${opening}\n\nAntes: ${pain}.\nDepois: ${benefit}.\nA ponte entre os dois? ${item.name}, pensado para ${audience}.\n\nCada detalhe importa. Conheça o processo e escolha o que faz sentido para você.\n\n${price}\n${cta}\n\n#${item.name.replace(/[^a-zA-ZÀ-ÿ0-9]/g, "")} #PequenosNegócios #FeitoComCuidado #Empreendedorismo`,
    },
  ];
}
