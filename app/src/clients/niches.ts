// Textos que mudam de um ramo para outro. O cliente escolhe o ramo em
// ClientConfig.niche; cada produto ainda pode trocar cores e perguntas.

import type { Hero } from './brands'
import type { Niche } from './types'

type Question = { label: string; choices: string[] }

export type NicheCopy = {
  hero: Required<Hero>
  // bloco 01 da etapa 1
  measureText: string
  placeholders: { width: string; height: string }
  // nome do campo de cor quando produto e cliente não definem
  finishLabel: string
  // bloco 03 da etapa 1
  aboutTitle: string
  work: Question
  installation: Question
  addressLabel: string
  notesPlaceholder: string
  quick: { photoHint: string; notesPlaceholder: string }
  // "Vamos configurar <...>" por categoria
  subjects: Record<string, string>
}

const installation: Question = {
  label: 'Instalação',
  choices: ['Com instalação', 'Só fornecimento', 'Ainda não sei'],
}

export const niches: Record<Niche, NicheCopy> = {
  esquadrias: {
    hero: {
      eyebrow: 'Esquadrias sob medida',
      title: 'O detalhe que transforma um espaço.',
      text: 'Escolha seu projeto, informe as medidas e solicite um orçamento de forma simples, visual e organizada.',
    },
    measureText: 'Largura e altura do vão.',
    placeholders: { width: '1800', height: '1200' },
    finishLabel: 'Cor dos perfis',
    aboutTitle: 'Sobre a obra',
    work: {
      label: 'Tipo de obra',
      choices: ['Construção nova', 'Reforma', 'Troca de esquadria existente'],
    },
    installation,
    addressLabel: 'Endereço da obra',
    notesPlaceholder: 'Ex.: vão voltado para a varanda, preciso de vidro fumê…',
    quick: {
      photoHint: 'Se puder, com a trena aberta no vão.',
      notesPlaceholder: 'Ex.: trocar a janela da sala, mais ou menos 2 metros…',
    },
    subjects: {
      Janelas: 'sua janela',
      Portas: 'sua porta',
      Banheiro: 'seu box',
      Portões: 'seu portão',
      Persianas: 'sua persiana',
      Sacadas: 'sua sacada',
      Envidraçamento: 'seu envidraçamento',
      Ambientes: 'seu ambiente',
    },
  },
  cortinas: {
    hero: {
      eyebrow: 'Cortinas e persianas sob medida',
      title: 'A luz certa para cada ambiente.',
      text: 'Escolha o modelo, informe as medidas da janela e receba o orçamento pelo WhatsApp.',
    },
    measureText: 'Largura e altura da área a cobrir.',
    placeholders: { width: '2400', height: '2500' },
    finishLabel: 'Cor do tecido',
    aboutTitle: 'Sobre o ambiente',
    work: {
      label: 'Situação',
      choices: ['Apartamento novo', 'Troca', 'Primeira cortina'],
    },
    installation,
    addressLabel: 'Endereço da instalação',
    notesPlaceholder: 'Ex.: quero escurecer o quarto, tem ar-condicionado em cima…',
    quick: {
      photoHint: 'Da janela inteira, do teto ao chão.',
      notesPlaceholder: 'Ex.: cortina para a sala, janela de uns 2 metros…',
    },
    subjects: {
      Cortinas: 'sua cortina',
      Persianas: 'sua persiana',
    },
  },
  planejados: {
    hero: {
      eyebrow: 'Móveis planejados sob medida',
      title: 'Cada centímetro do seu espaço, bem usado.',
      text: 'Escolha o ambiente, informe as medidas da parede e receba o orçamento pelo WhatsApp.',
    },
    measureText: 'Largura e altura da parede.',
    placeholders: { width: '3200', height: '2700' },
    finishLabel: 'Acabamento (MDF)',
    aboutTitle: 'Sobre o projeto',
    work: {
      label: 'Tipo de obra',
      choices: ['Imóvel novo', 'Reforma', 'Troca de móveis'],
    },
    installation: {
      label: 'Projeto',
      choices: ['Já tenho projeto', 'Preciso do projeto', 'Ainda não sei'],
    },
    addressLabel: 'Endereço da obra',
    notesPlaceholder: 'Ex.: cozinha em L, quero torre quente e puxador cava…',
    quick: {
      photoHint: 'Da parede inteira, de frente.',
      notesPlaceholder: 'Ex.: cozinha em L, parede de uns 3 metros…',
    },
    subjects: {
      Cozinha: 'sua cozinha',
      Dormitório: 'seu armário',
      Sala: 'seu painel',
      Banheiro: 'seu gabinete',
    },
  },
}
