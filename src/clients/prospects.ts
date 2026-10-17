// Empresas em prospecção: cada uma ganha marca e link próprios, mas reaproveita
// produtos, fotos e preços do cliente demo. Quando uma fechar, ela vira uma
// pasta completa em src/clients/ com os dados reais.

import { esquadriasPrime } from './esquadrias-prime'
import type { ClientConfig } from './types'

function prospect(slug: string, name: string, highlight?: string): ClientConfig {
  return { ...esquadriasPrime, slug, brand: { name, highlight } }
}

export const prospects: ClientConfig[] = [
  prospect('projemaxi', 'Projemaxi'),
  prospect('esquadrias-colibri', 'Esquadrias', 'Colibri'),
  prospect('modo-acustico', 'Modo', 'Acústico'),
  prospect('isolar', 'Isolar', 'Esquadrias'),
  prospect('kaluminios', 'Kalumínios'),
  prospect('ezutto', 'EZutto'),
  prospect('structta', 'Structta', 'Esquadrias'),
  prospect('scf', 'SCF', 'Esquadrias'),
  prospect('gutierrez', 'Gutierrez', 'Esquadrias'),
  prospect('solid', 'SOLID', 'Envidraçamentos'),
]
