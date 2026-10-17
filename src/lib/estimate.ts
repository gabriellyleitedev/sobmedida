// Faixa de preço a partir da tabela R$/m² do cliente. Só existe para produtos
// com priceRange configurado; sem medidas válidas, não há estimativa.

import type { Product } from '../clients/types'

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})

export function estimatePrice(
  product: Product,
  widthMm: number,
  heightMm: number,
  quantity: number,
) {
  if (!product.priceRange || !widthMm || !heightMm) return null

  const area = (widthMm / 1000) * (heightMm / 1000) * quantity
  const min = area * product.priceRange.minPerM2
  const max = area * product.priceRange.maxPerM2

  return `${currency.format(min)} a ${currency.format(max)}`
}
