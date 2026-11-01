// Cliente de demonstração (marca fictícia). Serve de modelo para novos clientes.
// Os valores de priceRange são exemplos para a apresentação, não tabela real.

import windowSliding from '../../assets/products/window-sliding.jpg'
import windowAwning from '../../assets/products/window-awning.jpg'
import doorSliding from '../../assets/products/door-sliding.jpg'
import doorSwing from '../../assets/products/door-swing.jpg'
import bathroomBox from '../../assets/products/bathroom-box.jpg'
import type { ClientConfig } from '../types'

// Preferência do cliente; a equipe confirma o vidro indicado para o vão
const glassPreferences = [
  'Comum (float)',
  'Temperado',
  'Laminado',
  'A definir com a equipe',
]

export const esquadriasPrime: ClientConfig = {
  slug: 'esquadrias-prime',
  brand: { name: 'Esquadrias', highlight: 'Prime' },
  // Valor de demonstração: chave fictícia, não recebe pagamento de verdade.
  // Num cliente real, use a chave Pix, o nome e a cidade da conta dele.
  pix: {
    key: 'pix@esquadriasprime.com.br',
    name: 'Esquadrias Prime',
    city: 'Sao Paulo',
  },
  depositPercent: 30,
  finishes: [
    { name: 'Preto', swatch: '#1c1c1e' },
    { name: 'Branco', swatch: '#f4f4f2' },
    { name: 'Natural', swatch: '#c8c4bb' },
    { name: 'Bronze', swatch: '#6e5644' },
  ],
  products: [
    {
      id: 1,
      name: 'Janela de correr',
      category: 'Janelas',
      description:
        'Uma solução elegante para ampliar a entrada de luz e aproveitar melhor os ambientes.',
      details: ['Abertura deslizante', 'Sob medida', 'Alumínio'],
      accent: 'window',
      priceRange: { minPerM2: 900, maxPerM2: 1400 },
      image: windowSliding,
      materials: ['Alumínio'],
      glassOptions: glassPreferences,
    },
    {
      id: 2,
      name: 'Janela Maxim-ar',
      category: 'Janelas',
      description:
        'Abertura projetante para ambientes que precisam de ventilação e praticidade.',
      details: ['Alta ventilação', 'Sob medida', 'Alumínio'],
      accent: 'awning',
      priceRange: { minPerM2: 1000, maxPerM2: 1500 },
      image: windowAwning,
      materials: ['Alumínio'],
      glassOptions: glassPreferences,
    },
    {
      id: 3,
      name: 'Porta de correr',
      category: 'Portas',
      description:
        'Grandes vãos, linhas limpas e integração entre ambientes internos e externos.',
      details: ['Grandes vãos', 'Sob medida', 'Alumínio'],
      accent: 'sliding-door',
      priceRange: { minPerM2: 1000, maxPerM2: 1600 },
      image: doorSliding,
      materials: ['Alumínio'],
      glassOptions: glassPreferences,
    },
    {
      id: 4,
      name: 'Porta de giro',
      category: 'Portas',
      description:
        'Uma solução clássica com acabamento contemporâneo para diferentes projetos.',
      details: ['Abertura tradicional', 'Sob medida', 'Alumínio'],
      accent: 'door',
      priceRange: { minPerM2: 1100, maxPerM2: 1700 },
      image: doorSwing,
      materials: ['Alumínio'],
      glassOptions: [...glassPreferences, 'Sem vidro (porta fechada)'],
    },
    {
      id: 5,
      name: 'Box para banheiro',
      category: 'Banheiro',
      description:
        'Projeto sob medida pensado para aproveitar o espaço com leveza e funcionalidade.',
      details: ['Vidro temperado', 'Sob medida', 'Acabamento premium'],
      accent: 'bathroom',
      priceRange: { minPerM2: 450, maxPerM2: 700 },
      image: bathroomBox,
      materials: [],
      glassOptions: ['Vidro temperado'],
    },
  ],
}
