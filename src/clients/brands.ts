// Marca e textos de cada empresa em prospecção, sem imagens: o site usa estes
// dados e o build também (vite.config.ts), para gerar a prévia do link de
// cada empresa no WhatsApp.

export type Brand = { name: string; highlight?: string }

export type Hero = { eyebrow?: string; title?: string; text?: string }

export type ProspectBrand = { slug: string; brand: Brand; hero?: Hero }

export const brandLabel = (brand: Brand) =>
  [brand.name, brand.highlight].filter(Boolean).join(' ')

export const prospectBrands: ProspectBrand[] = [
  {
    slug: 'projemaxi',
    brand: { name: 'Projemaxi' },
    hero: {
      eyebrow: 'Esquadrias de alumínio · São Paulo',
      title: 'Soluções em esquadrias, do vão ao acabamento.',
      text: 'Escolha o modelo, informe as medidas e receba o orçamento da fábrica sem precisar explicar tudo por mensagem.',
    },
  },
  {
    slug: 'esquadrias-colibri',
    brand: { name: 'Esquadrias', highlight: 'Colibri' },
    hero: {
      eyebrow: 'Fabricantes de esquadrias em alumínio · Vila Mariana',
      title: 'A tradição da fábrica, agora com orçamento online.',
      text: 'Escolha o modelo, informe as medidas e mande o pedido completo pelo WhatsApp, sem idas e vindas.',
    },
  },
  {
    slug: 'modo-acustico',
    brand: { name: 'Modo', highlight: 'Acústico' },
    hero: {
      eyebrow: 'Janelas e portas acústicas · São Paulo',
      title: 'Silêncio sob medida para o seu ambiente.',
      text: 'Escolha a solução, informe as medidas do vão e receba uma proposta acústica feita para o seu caso.',
    },
  },
  {
    slug: 'isolar',
    brand: { name: 'Isolar', highlight: 'Esquadrias' },
    hero: {
      eyebrow: 'Soluções termoacústicas · São Paulo',
      title: 'Menos ruído, mais conforto. Comece pelas medidas.',
      text: 'Escolha o modelo, informe o vão e conte o que te incomoda. O pedido chega pronto para a nossa equipe.',
    },
  },
  // sem site ou Instagram confirmados: fica com os textos padrão
  { slug: 'kaluminios', brand: { name: 'Kalumínios' } },
  {
    slug: 'ezutto',
    brand: { name: 'EZutto' },
    hero: {
      eyebrow: 'Esquadrias 100% alumínio · Alto padrão',
      title: 'Envie seu projeto. Receba o orçamento certo.',
      text: 'Escolha o modelo, a linha e o acabamento. O pedido chega organizado para o nosso atendimento personalizado.',
    },
  },
  {
    slug: 'structta',
    brand: { name: 'Structta', highlight: 'Esquadrias' },
    hero: {
      eyebrow: 'Alto padrão · Alphaville, Granja Viana e Zona Sul',
      title: 'Projetos que transformam espaços.',
      text: 'Escolha o modelo, informe as medidas e envie seu projeto. Nossa equipe responde com o orçamento pelo WhatsApp.',
    },
  },
  {
    slug: 'scf',
    brand: { name: 'SCF', highlight: 'Esquadrias' },
    hero: {
      eyebrow: 'Esquadrias de alumínio e vidros · Mogi das Cruzes',
      title: 'O melhor em esquadrias, com orçamento em poucos minutos.',
      text: 'Escolha o modelo, informe as medidas e mande tudo pronto pelo WhatsApp.',
    },
  },
  {
    slug: 'gutierrez',
    brand: { name: 'Gutierrez', highlight: 'Esquadrias' },
    hero: {
      eyebrow: 'Esquadrias de alto padrão · Guarulhos',
      title: 'Fabricação e instalação própria, do projeto à obra.',
      text: 'Escolha o modelo, informe as medidas e receba o orçamento sem precisar explicar tudo por mensagem.',
    },
  },
  {
    slug: 'solid',
    brand: { name: 'SOLID', highlight: 'Envidraçamentos' },
    hero: {
      eyebrow: 'Envidraçamento de sacadas · Alto padrão',
      title: 'Sua sacada, fechada com engenharia.',
      text: 'Informe as medidas da sacada, escolha o sistema e solicite uma visita técnica já com o projeto em mãos.',
    },
  },
]
