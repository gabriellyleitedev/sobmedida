// Empresas em prospecção: marca e textos vêm de brands.ts; aqui fica o
// catálogo de cada uma, montado com as fotos, preços e desenhos do cliente
// demo. Os nomes das linhas vêm do que a própria empresa publica. Quando uma
// fechar, ela vira uma pasta completa em src/clients/ com fotos e tabela reais.

import balconyGlass from '../assets/products/balcony-glass.jpg'
import doorWood from '../assets/products/door-wood.jpg'
import gate from '../assets/products/gate.jpg'
import windowBlinds from '../assets/products/window-blinds.jpg'
import { prospectBrands } from './brands'
import { esquadriasPrime } from './esquadrias-prime'
import type { ClientConfig, Product } from './types'

type Base = 'window' | 'awning' | 'sliding-door' | 'door' | 'bathroom'

type Item = Omit<Product, 'id'>

const base = (accent: Base) =>
  esquadriasPrime.products.find((product) => product.accent === accent)!

// um produto do catálogo da empresa, com foto, desenho e preço do modelo base
function item(
  accent: Base,
  name: string,
  category: string,
  description: string,
  details: string[],
  extra: Partial<Product> = {},
): Item {
  return { ...base(accent), name, category, description, details, ...extra }
}

const acousticGlass = [
  'Vidro duplo acústico',
  'Vidro laminado acústico',
  'A definir com a equipe',
]

const enclosureGlass = ['Temperado', 'Laminado', 'A definir com a equipe']

const woodDoor = {
  image: doorWood,
  materials: ['Madeira'],
  glassOptions: ['Sem vidro (porta fechada)'],
}

const gateOptions = {
  image: gate,
  glassOptions: ['Sem vidro (portão fechado)', 'A definir com a equipe'],
}

// empresas sem catálogo aqui (Kalumínios, SCF) ficam com o catálogo padrão
const catalogs: Record<string, Item[]> = {
  projemaxi: [
    item('window', 'Janela de correr', 'Janelas', 'Alumínio sob medida para ampliar a luz e a ventilação do ambiente.', ['Linha Gold', 'Sob medida', 'Alumínio']),
    item('awning', 'Janela Maxim-ar', 'Janelas', 'Abertura projetante para banheiros, cozinhas e áreas de serviço.', ['Ventilação', 'Sob medida', 'Alumínio']),
    item('window', 'Janela com veneziana e grade', 'Janelas', 'Segurança e controle de luz para quartos, sem abrir mão da ventilação.', ['Veneziana', 'Grade', 'Alumínio']),
    item('sliding-door', 'Porta de correr', 'Portas', 'Grandes vãos com linhas limpas entre os ambientes.', ['Grandes vãos', 'Sob medida', 'Alumínio']),
    item('door', 'Porta de alumínio anodizado', 'Portas', 'Acabamento anodizado resistente para entradas e áreas externas.', ['Anodizado', 'Sob medida', 'Alumínio']),
  ],
  'esquadrias-colibri': [
    item('window', 'Janela veneziana', 'Janelas', 'Controle de luz e ventilação para quartos, em alumínio sob medida.', ['Linha Suprema', 'Sob medida', 'Alumínio']),
    item('awning', 'Janela Maxim-ar', 'Janelas', 'Abertura projetante para banheiros, cozinhas e áreas de serviço.', ['Ventilação', 'Sob medida', 'Alumínio']),
    item('window', 'Janela com bandeira', 'Janelas', 'Bandeira superior para mais luz e ventilação permanente.', ['Bandeira', 'Linha Gold', 'Alumínio']),
    item('door', 'Porta de alumínio', 'Portas', 'Portas sob medida para entradas, áreas de serviço e varandas.', ['Sob medida', 'Linha Gold', 'Alumínio']),
    item('bathroom', 'Box de vidro temperado', 'Banheiro', 'Box sob medida com vidro temperado e instalação pela equipe.', ['Vidro temperado', 'Sob medida', 'Instalação']),
  ],
  'modo-acustico': [
    item('window', 'Janela acústica de correr', 'Janelas', 'Reduz o ruído externo com instalação sobre a janela existente, sem mexer na fachada.', ['Antirruído', 'Sobreposta', 'Alumínio'], { glassOptions: acousticGlass }),
    item('awning', 'Janela acústica de abrir', 'Janelas', 'Vedação reforçada para quartos e escritórios que precisam de silêncio.', ['Antirruído', 'Vedação Q-Lon', 'Alumínio'], { glassOptions: acousticGlass }),
    item('sliding-door', 'Porta de alumínio acústica', 'Portas', 'Isolamento acústico para varandas e grandes vãos.', ['Antirruído', 'Grandes vãos', 'Alumínio'], { glassOptions: acousticGlass }),
    item('door', 'Porta de madeira acústica', 'Portas', 'Porta maciça para home theater, estúdios e salas de reunião.', ['Antirruído', 'Sob medida', 'Madeira'], woodDoor),
    item('window', 'Esquadria convencional', 'Janelas', 'Para os ambientes que não precisam de tratamento acústico.', ['Sob medida', 'NBR 10.821', 'Alumínio']),
  ],
  isolar: [
    item('window', 'Janela antirruído de correr sobreposta', 'Janelas', 'Instalada sobre a janela existente para bloquear o ruído da rua.', ['Termoacústica', 'Sobreposta', 'PVC ou alumínio'], { materials: ['PVC', 'Alumínio'], glassOptions: acousticGlass }),
    item('awning', 'Janela antirruído de abertura lateral', 'Janelas', 'Abertura lateral com vedação termoacústica e vidro insulado.', ['Termoacústica', 'Vidro insulado', 'PVC ou alumínio'], { materials: ['PVC', 'Alumínio'], glassOptions: acousticGlass }),
    item('window', 'Janela de correr Unique Max', 'Janelas', 'Linha de alto desempenho acústico com opção blackout.', ['Alto desempenho', 'Blackout', 'Alumínio'], { image: windowBlinds, glassOptions: acousticGlass }),
    item('sliding-door', 'Porta antirruído de abertura total', 'Portas', 'Para varandas e salas voltadas para avenidas.', ['Termoacústica', 'Abertura total', 'PVC ou alumínio'], { materials: ['PVC', 'Alumínio'], glassOptions: acousticGlass }),
    item('door', 'Porta de madeira termoacústica', 'Portas', 'Isolamento para quartos, home offices e estúdios.', ['Termoacústica', 'Sob medida', 'Madeira'], woodDoor),
  ],
  ezutto: [
    item('window', 'Janela com persiana integrada', 'Janelas', 'Persiana embutida entre os vidros, com controle de luz sem cortinas.', ['Persiana integrada', 'Linha Suprema', 'Alumínio'], { image: windowBlinds }),
    item('window', 'Janela veneziana para quartos', 'Janelas', 'Escurecimento e ventilação para dormitórios.', ['Veneziana', 'Linha Gold', 'Alumínio']),
    item('sliding-door', 'Porta de correr com persiana integrada', 'Portas', 'Grandes vãos com privacidade e controle de luz.', ['Persiana integrada', 'Linha 42', 'Alumínio']),
    item('door', 'Porta de lambril', 'Portas', 'Porta fechada em lambril de alumínio para áreas externas e de serviço.', ['Lambril', 'Sob medida', 'Alumínio'], { image: doorWood, glassOptions: ['Sem vidro (porta fechada)'] }),
    item('bathroom', 'Box', 'Banheiro', 'Box sob medida com vidro temperado e perfis no acabamento da obra.', ['Vidro temperado', 'Sob medida', 'Alumínio']),
  ],
  structta: [
    item('window', 'Janelas', 'Janelas', 'Janelas de alumínio sob medida para residências de alto padrão.', ['Alto padrão', 'Sob medida', 'Alumínio']),
    item('sliding-door', 'Portas', 'Portas', 'Portas de correr e de giro para grandes vãos e integração de ambientes.', ['Grandes vãos', 'Sob medida', 'Alumínio']),
    item('sliding-door', 'Envidraçamentos', 'Envidraçamento', 'Fechamento em vidro para varandas, sacadas e áreas gourmet.', ['Vidro temperado', 'Sob medida', 'Alumínio'], { image: balconyGlass, glassOptions: enclosureGlass }),
    item('door', 'Portões', 'Portões', 'Portões de alumínio com acabamento no padrão da fachada.', ['Fachada', 'Sob medida', 'Alumínio'], gateOptions),
    item('bathroom', 'Box', 'Banheiro', 'Box em vidro temperado sob medida, com acabamento premium.', ['Vidro temperado', 'Sob medida', 'Acabamento premium']),
  ],
  gutierrez: [
    item('window', 'Janelas', 'Janelas', 'Janelas de alumínio sob medida, com fabricação própria.', ['Fabricação própria', 'Sob medida', 'Alumínio']),
    item('sliding-door', 'Portas', 'Portas', 'Portas de correr e de giro para residências e comércios.', ['Sob medida', 'Instalação própria', 'Alumínio']),
    item('door', 'Portões', 'Portões', 'Portões de alumínio sob medida para garagens e entradas.', ['Sob medida', 'Instalação própria', 'Alumínio'], gateOptions),
    item('sliding-door', 'Fechamentos e pele de vidro', 'Envidraçamento', 'Fechamentos em vidro para varandas, fachadas e áreas gourmet.', ['Vidro', 'Sob medida', 'Alumínio'], { image: balconyGlass, glassOptions: enclosureGlass }),
    item('bathroom', 'Box', 'Banheiro', 'Box em vidro temperado sob medida.', ['Vidro temperado', 'Sob medida', 'Instalação própria']),
  ],
  solid: [
    item('sliding-door', 'Envidraçamento de sacada Allglass Premium', 'Sacadas', 'Painéis de vidro em perfis de alumínio estrutural, com abertura total.', ['Allglass Premium', 'Abertura total', 'Alumínio estrutural'], { image: balconyGlass, materials: ['Alumínio estrutural'], glassOptions: ['Temperado', 'Laminado', 'Acústico', 'A definir com a equipe'] }),
    item('sliding-door', 'Envidraçamento automatizado', 'Sacadas', 'Abertura e fechamento motorizados, no controle ou no celular.', ['Automatizado', 'Allglass Premium', 'Alumínio estrutural'], { materials: ['Alumínio estrutural'], glassOptions: ['Temperado', 'Laminado', 'Acústico'] }),
    item('window', 'Envidraçamento com isolamento acústico', 'Sacadas', 'Para sacadas voltadas para avenidas e ruas movimentadas.', ['Isolamento acústico', 'Allglass Premium', 'Alumínio estrutural'], { materials: ['Alumínio estrutural'], glassOptions: ['Acústico'] }),
    item('sliding-door', 'Envidraçamento de ambientes', 'Ambientes', 'Divisões e fechamentos em vidro para áreas internas e gourmet.', ['Sob medida', 'Vidro', 'Alumínio estrutural'], { materials: ['Alumínio estrutural'] }),
    item('window', 'Esquadrias de alumínio', 'Janelas', 'Esquadrias de alto padrão no mesmo projeto do envidraçamento.', ['Alto padrão', 'Sob medida', 'Alumínio']),
  ],
}

export const prospects: ClientConfig[] = prospectBrands.map(
  ({ slug, brand, hero }) => {
    const catalog = catalogs[slug]

    return {
      ...esquadriasPrime,
      slug,
      brand,
      hero,
      prospect: true,
      products: catalog
        ? catalog.map((product, index) => ({ ...product, id: index + 1 }))
        : esquadriasPrime.products,
    }
  },
)
