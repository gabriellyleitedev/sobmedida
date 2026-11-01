// Cliente de demonstração do ramo de cortinas e persianas (marca fictícia).
// Os valores de priceRange são exemplos para a apresentação, não tabela real.

import blindDouble from '../../assets/products/blind-double.svg'
import blindRoller from '../../assets/products/blind-roller.svg'
import curtainBlackout from '../../assets/products/curtain-blackout.svg'
import curtainWave from '../../assets/products/curtain-wave.svg'
import type { ClientConfig, ProductOption } from '../types'

const mounting: ProductOption = { label: 'Fixação', choices: ['Teto', 'Parede'] }

const position: ProductOption = {
  label: 'Posição',
  choices: ['Dentro do vão', 'Fora do vão'],
}

const drive: ProductOption = {
  label: 'Acionamento',
  choices: ['Manual', 'Motorizado'],
}

const pleat: ProductOption = {
  label: 'Prega',
  choices: ['Wave', 'Prega macho', 'Ilhós'],
}

export const cortinasDemo: ClientConfig = {
  slug: 'cortinas-demo',
  niche: 'cortinas',
  brand: { name: 'Trama', highlight: 'Cortinas' },
  // Valor de demonstração: chave fictícia, não recebe pagamento de verdade.
  pix: {
    key: 'pix@tramacortinas.com.br',
    name: 'Trama Cortinas',
    city: 'Sao Paulo',
  },
  depositPercent: 50,
  finishes: [
    { name: 'Branco', swatch: '#f6f5f1' },
    { name: 'Off-white', swatch: '#ece6da' },
    { name: 'Areia', swatch: '#d6c8b0' },
    { name: 'Cinza', swatch: '#a3a3a0' },
  ],
  products: [
    {
      id: 1,
      name: 'Cortina de tecido',
      category: 'Cortinas',
      description:
        'Caimento leve em linho ou voil, com prega wave ou tradicional, para salas e quartos.',
      details: ['Linho ou voil', 'Prega wave', 'Sob medida'],
      accent: 'curtain',
      image: curtainWave,
      materials: [],
      options: [
        { label: 'Tecido', choices: ['Linho', 'Voil', 'Linho + voil'] },
        pleat,
        mounting,
      ],
      priceRange: { minPerM2: 120, maxPerM2: 320 },
    },
    {
      id: 2,
      name: 'Persiana rolô',
      category: 'Persianas',
      description:
        'Prática e discreta: controla a luz ocupando o mínimo de espaço na janela.',
      details: ['Tela solar ou blackout', 'Corrente ou motor', 'Sob medida'],
      accent: 'blind',
      image: blindRoller,
      materials: [],
      options: [
        { label: 'Tela', choices: ['Tela solar', 'Translúcida', 'Blackout'] },
        position,
        drive,
      ],
      priceRange: { minPerM2: 150, maxPerM2: 350 },
    },
    {
      id: 3,
      name: 'Persiana double vision',
      category: 'Persianas',
      description:
        'Faixas que se alinham ou se alternam: luz filtrada ou privacidade com um puxão.',
      details: ['Faixas duplas', 'Corrente ou motor', 'Sob medida'],
      accent: 'blind',
      image: blindDouble,
      materials: [],
      options: [position, drive],
      priceRange: { minPerM2: 180, maxPerM2: 380 },
    },
    {
      id: 4,
      name: 'Cortina blackout',
      category: 'Cortinas',
      description:
        'Bloqueia a luz para quartos e home theater, com tecido encorpado e bom caimento.',
      details: ['100% blackout', 'Prega wave', 'Sob medida'],
      accent: 'curtain',
      image: curtainBlackout,
      finishes: [
        { name: 'Cinza', swatch: '#a3a3a0' },
        { name: 'Grafite', swatch: '#3f444d' },
        { name: 'Areia', swatch: '#d6c8b0' },
        { name: 'Azul-marinho', swatch: '#27324a' },
      ],
      materials: [],
      options: [pleat, mounting],
      priceRange: { minPerM2: 200, maxPerM2: 420 },
    },
  ],
}
