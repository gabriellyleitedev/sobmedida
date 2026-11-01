// Tudo o que muda de uma empresa para outra fica na configuração do cliente.
// Para criar um novo, copie a pasta de um cliente existente e ajuste os dados.

import type { Brand, Hero } from './brands'

export type Product = {
  id: number
  name: string
  category: string
  description: string
  details: string[]
  accent: string
  image: string
  // Materiais oferecidos para o produto (vazio = não se aplica)
  materials: string[]
  // Opções de vidro; ausente = sem vidro, uma única opção = vidro fixo
  glassOptions?: string[]
  // Tabela da empresa em R$/m². Sem ela, o site não mostra estimativa.
  priceRange?: { minPerM2: number; maxPerM2: number }
}

export type Finish = {
  name: string
  swatch: string
}

export type ClientConfig = {
  // Caminho do link: seusite.com/<slug>
  slug: string
  // Exibido como "Esquadrias" + "Prime" (a segunda parte em cinza)
  brand: Brand
  // WhatsApp que recebe as solicitações, só dígitos com DDI e DDD
  whatsapp?: string
  // URL do Apps Script que registra cada solicitação numa planilha
  leadsWebhook?: string
  // Textos da abertura; o que faltar usa o texto padrão
  hero?: Hero
  // Empresa em prospecção: o rodapé diz para quem a demonstração foi feita
  prospect?: boolean
  // Quem recebe o sinal do orçamento por link. Sem isso, o cliente aprova
  // pelo WhatsApp. A chave vem sempre daqui, nunca do link.
  pix?: { key: string; name: string; city: string }
  // Sinal padrão do orçamento, em % do total (sem ele, 30)
  depositPercent?: number
  finishes: Finish[]
  products: Product[]
}
