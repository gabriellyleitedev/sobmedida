// Um único deploy atende vários clientes: o primeiro trecho do caminho
// (seusite.com/<slug>) escolhe a configuração. Sem slug, ou com um slug
// desconhecido, abre o cliente padrão.

import { esquadriasPrime } from './esquadrias-prime'
import { prospects } from './prospects'
import type { ClientConfig } from './types'

// Para adicionar um cliente: importe a configuração e inclua na lista
const clients: ClientConfig[] = [esquadriasPrime, ...prospects]

const defaultClient = esquadriasPrime

function resolveClient() {
  const slug = window.location.pathname.split('/')[1]?.toLowerCase()
  return clients.find((item) => item.slug === slug) ?? defaultClient
}

export const client = resolveClient()

export const brandName = [client.brand.name, client.brand.highlight]
  .filter(Boolean)
  .join(' ')

const digits = (value: string) => value.replace(/\D/g, '')

// a configuração do cliente tem prioridade; a variável de ambiente é o padrão
export const companyWhatsApp = digits(
  client.whatsapp ?? import.meta.env.VITE_WHATSAPP_NUMBER ?? '',
)

export const leadsWebhook =
  client.leadsWebhook ?? import.meta.env.VITE_LEADS_WEBHOOK ?? ''

export const whatsappLink = (text: string) =>
  `https://wa.me/${companyWhatsApp}?text=${encodeURIComponent(text)}`

// mensagem de quem prefere conversar sem passar pelo configurador
export const directMessage = `Olá! Vim pelo site da ${brandName} e gostaria de falar sobre um orçamento.`
