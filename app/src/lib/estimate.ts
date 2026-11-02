// Faixa de preço a partir da tabela do cliente: por m² (largura × altura) ou
// por metro linear (só a largura). Só existe para produtos com priceRange
// configurado; sem medidas válidas, não há estimativa.

import type { Product } from '../clients/types'

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})

const number = (value: number) =>
  value.toLocaleString('pt-BR', { maximumFractionDigits: 2 })

export type Estimate = {
  // "R$ 1.944 a R$ 3.024"
  range: string
  // de onde veio a conta: "2,16 m² · R$ 900 a R$ 1.400 por m²"
  basis: string
}

export function estimatePrice(
  product: Product,
  widthMm: number,
  heightMm: number,
  quantity: number,
): Estimate | null {
  const price = product.priceRange
  if (!price || !widthMm || !heightMm) return null

  const [amount, min, max, unit, per] =
    'minPerMeter' in price
      ? [
          (widthMm / 1000) * quantity,
          price.minPerMeter,
          price.maxPerMeter,
          'm linear',
          'metro linear',
        ]
      : [
          (widthMm / 1000) * (heightMm / 1000) * quantity,
          price.minPerM2,
          price.maxPerM2,
          'm²',
          'm²',
        ]

  return {
    range: `${currency.format(amount * min)} a ${currency.format(amount * max)}`,
    basis: `${number(amount)} ${unit} · ${currency.format(min)} a ${currency.format(max)} por ${per}`,
  }
}

// uma linha só, para a mensagem do WhatsApp e a planilha
export const estimateText = (estimate: Estimate | null) =>
  estimate ? `${estimate.range} (${estimate.basis})` : ''
