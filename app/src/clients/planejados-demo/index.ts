// Cliente de demonstração do ramo de móveis planejados (marca fictícia).
// Os valores de priceRange são exemplos para a apresentação, não tabela real:
// planejado se cota por metro linear (largura da parede × quantidade).

import kitchen from '../../assets/products/kitchen.svg'
import tvPanel from '../../assets/products/tv-panel.svg'
import vanity from '../../assets/products/vanity.svg'
import wardrobe from '../../assets/products/wardrobe.svg'
import type { ClientConfig, ProductOption } from '../types'

const handle: ProductOption = {
  label: 'Puxador',
  choices: ['Cava', 'Perfil', 'Tradicional'],
}

export const planejadosDemo: ClientConfig = {
  slug: 'planejados-demo',
  niche: 'planejados',
  brand: { name: 'Veio', highlight: 'Planejados' },
  // Valor de demonstração: chave fictícia, não recebe pagamento de verdade.
  pix: {
    key: 'pix@veioplanejados.com.br',
    name: 'Veio Planejados',
    city: 'Sao Paulo',
  },
  depositPercent: 30,
  finishes: [
    { name: 'Branco TX', swatch: '#f4f3ef' },
    { name: 'Off-white', swatch: '#ece6da' },
    { name: 'Freijó', swatch: '#b98b5f' },
    { name: 'Grafite', swatch: '#4a4d52' },
  ],
  products: [
    {
      id: 1,
      name: 'Cozinha planejada',
      category: 'Cozinha',
      description:
        'Armários aéreos e inferiores feitos para a sua parede, com espaço para cada eletro.',
      details: ['MDF', 'Ferragens com amortecedor', 'Projeto incluso'],
      accent: 'wall',
      image: kitchen,
      materials: [],
      options: [
        { label: 'Formato', choices: ['Linear', 'Em L', 'Em U', 'Com ilha'] },
        handle,
      ],
      priceRange: { minPerMeter: 2200, maxPerMeter: 3200 },
    },
    {
      id: 2,
      name: 'Guarda-roupa',
      category: 'Dormitório',
      description:
        'Do chão ao teto, com divisões pensadas para o que você guarda.',
      details: ['MDF', 'Portas de abrir ou correr', 'Sob medida'],
      accent: 'wall',
      image: wardrobe,
      materials: [],
      options: [
        { label: 'Portas', choices: ['De abrir', 'De correr'] },
        handle,
      ],
      priceRange: { minPerMeter: 1800, maxPerMeter: 2800 },
    },
    {
      id: 3,
      name: 'Home e painel de TV',
      category: 'Sala',
      description:
        'Painel, rack e nichos na medida da parede, com a fiação escondida.',
      details: ['MDF', 'Fiação embutida', 'Sob medida'],
      accent: 'wall',
      image: tvPanel,
      materials: [],
      options: [
        { label: 'Painel', choices: ['Liso', 'Ripado'] },
        { label: 'Rack', choices: ['Suspenso', 'No chão'] },
      ],
      priceRange: { minPerMeter: 1800, maxPerMeter: 2600 },
    },
    {
      id: 4,
      name: 'Gabinete de banheiro',
      category: 'Banheiro',
      description:
        'Gabinete e espelheira resistentes à umidade, no tamanho exato da bancada.',
      details: ['MDF resistente à umidade', 'Suspenso', 'Sob medida'],
      accent: 'wall',
      image: vanity,
      materials: [],
      options: [
        { label: 'Gabinete', choices: ['Suspenso', 'Até o chão'] },
        { label: 'Espelheira', choices: ['Sim', 'Não'], optional: true },
      ],
      priceRange: { minPerMeter: 1900, maxPerMeter: 3000 },
    },
  ],
}
