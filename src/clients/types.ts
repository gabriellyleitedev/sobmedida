// Tudo o que muda de uma empresa para outra fica na configuração do cliente.
// Para criar um novo, copie a pasta de um cliente existente e ajuste os dados.

import type { Brand, Hero } from './brands'

// Ramo da empresa: define os textos, o guia de medida e o desenho do
// configurador (veja niches.ts). Sem ele, vale 'esquadrias'.
export type Niche = 'esquadrias' | 'cortinas' | 'planejados'

// Pergunta extra do produto, respondida com um toque (uma opção só).
// Uma única opção = fixa, só exibida. Obrigatória, a menos que optional.
export type ProductOption = {
  label: string
  choices: string[]
  optional?: boolean
}

// Tabela da empresa: por m² (largura × altura) ou por metro linear (só a
// largura, como em móveis planejados). Sem ela, o site não mostra estimativa.
export type PriceRange =
  | { minPerM2: number; maxPerM2: number }
  | { minPerMeter: number; maxPerMeter: number }

export type Product = {
  id: number
  name: string
  category: string
  description: string
  details: string[]
  // Desenho do produto: esquadrias usam window, awning, sliding-door, door,
  // bathroom; curtain, blind e wall trocam o guia de medida e a prévia
  accent: string
  image: string
  // Materiais oferecidos para o produto (vazio = não se aplica)
  materials: string[]
  // Opções de vidro; ausente = sem vidro, uma única opção = vidro fixo
  glassOptions?: string[]
  // Cores do produto e o nome do campo; sem elas, valem as do cliente.
  // Lista vazia = sem escolha de cor
  finishes?: Finish[]
  finishLabel?: string
  // Perguntas extras da etapa 1 (tecido, acionamento, puxador…)
  options?: ProductOption[]
  // "Vamos configurar <subject>": sem ele, sai pela categoria
  subject?: string
  priceRange?: PriceRange
}

export type Finish = {
  name: string
  swatch: string
}

export type ClientConfig = {
  // Caminho do link: seusite.com/<slug>
  slug: string
  niche?: Niche
  // Exibido como "Esquadrias" + "Prime" (a segunda parte em cinza)
  brand: Brand
  // WhatsApp que recebe as solicitações, só dígitos com DDI e DDD
  whatsapp?: string
  // URL do Apps Script que registra cada solicitação numa planilha
  leadsWebhook?: string
  // Textos da abertura; o que faltar usa o texto padrão do ramo
  hero?: Hero
  // Empresa em prospecção: o rodapé diz para quem a demonstração foi feita
  prospect?: boolean
  // Quem recebe o sinal do orçamento por link. Sem isso, o cliente aprova
  // pelo WhatsApp. A chave vem sempre daqui, nunca do link.
  pix?: { key: string; name: string; city: string }
  // Sinal padrão do orçamento, em % do total (sem ele, 30)
  depositPercent?: number
  // Cores padrão dos produtos e o nome do campo (sem ele, o padrão do ramo)
  finishes: Finish[]
  finishLabel?: string
  products: Product[]
}
