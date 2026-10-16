// Catalogo de produtos da empresa, com informações detalhadas sobre cada item.

import windowSliding from '../assets/products/window-sliding.jpg'
import windowAwning from '../assets/products/window-awning.jpg'
import doorSliding from '../assets/products/door-sliding.jpg'
import doorSwing from '../assets/products/door-swing.jpg'
import bathroomBox from '../assets/products/bathroom-box.jpg'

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
}

// Preferência do cliente; a equipe confirma o vidro indicado para o vão
const glassPreferences = [
  'Comum (float)',
  'Temperado',
  'Laminado',
  'A definir com a equipe',
]

export const products: Product[] = [
  {
    id: 1,
    name: 'Janela de correr',
    category: 'Janelas',
    description:
      'Uma solução elegante para ampliar a entrada de luz e aproveitar melhor os ambientes.',
    details: ['Abertura deslizante', 'Sob medida', 'Alumínio'],
    accent: 'window',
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
    image: bathroomBox,
    materials: [],
    glassOptions: ['Vidro temperado'],
  },
]