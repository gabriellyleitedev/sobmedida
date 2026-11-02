// Orçamento enviado ao cliente por link, sem servidor: os dados vão no próprio
// link (depois do #, em JSON compacto e base64url). Tudo o que vem do link é
// tratado como digitado por qualquer pessoa: textos e valores são limitados.
// A chave Pix nunca vai no link; ela vem da configuração da empresa.

export type QuoteItem = { description: string; value: number }

export type Quote = {
  code: string
  customer: string
  items: QuoteItem[]
  deadline: string
  validUntil: string // AAAA-MM-DD
  depositPercent: number
}

const MAX_ITEMS = 30
const MAX_VALUE = 10_000_000

const text = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''

const cents = (value: number) => Math.round(value * 100) / 100

function money(value: unknown) {
  const number = Number(value)
  if (!Number.isFinite(number) || number < 0) return 0
  return cents(Math.min(number, MAX_VALUE))
}

function percent(value: unknown) {
  const number = Number(value)
  if (!Number.isFinite(number)) return 0
  return Math.round(Math.min(Math.max(number, 0), 100))
}

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/

// limpa um orçamento vindo do formulário ou do link
export function sanitizeQuote(raw: Partial<Quote>): Quote {
  const items = (Array.isArray(raw.items) ? raw.items : [])
    .slice(0, MAX_ITEMS)
    .map((item) => ({
      description: text(item?.description, 120),
      value: money(item?.value),
    }))
    .filter((item) => item.description || item.value > 0)

  return {
    code: text(raw.code, 30),
    customer: text(raw.customer, 60),
    items,
    deadline: text(raw.deadline, 120),
    validUntil: isoDatePattern.test(raw.validUntil ?? '') ? raw.validUntil! : '',
    depositPercent: percent(raw.depositPercent),
  }
}

export const quoteTotal = (quote: Quote) =>
  cents(quote.items.reduce((sum, item) => sum + item.value, 0))

export const quoteDeposit = (quote: Quote) =>
  cents((quoteTotal(quote) * quote.depositPercent) / 100)

// chaves curtas para o link ficar curto
type Packed = {
  c?: string
  n?: string
  i?: [string, number][]
  p?: string
  v?: string
  s?: number
}

function toBase64Url(value: string) {
  let binary = ''
  for (const byte of new TextEncoder().encode(value)) {
    binary += String.fromCharCode(byte)
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(value: string) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4))
  return new TextDecoder().decode(
    Uint8Array.from(binary, (char) => char.charCodeAt(0)),
  )
}

export function encodeQuote(quote: Quote) {
  const packed: Packed = {
    c: quote.code || undefined,
    n: quote.customer || undefined,
    i: quote.items.map((item) => [item.description, item.value]),
    p: quote.deadline || undefined,
    v: quote.validUntil || undefined,
    s: quote.depositPercent,
  }
  return toBase64Url(JSON.stringify(packed))
}

// null quando o link está quebrado ou não tem nenhum item
export function decodeQuote(hash: string): Quote | null {
  const data = hash.replace(/^#/, '').trim()
  if (!data || data.length > 8000) return null

  try {
    const packed = JSON.parse(fromBase64Url(data)) as Packed
    if (!packed || typeof packed !== 'object' || !Array.isArray(packed.i)) {
      return null
    }
    const quote = sanitizeQuote({
      code: packed.c,
      customer: packed.n,
      items: packed.i.map((item) =>
        Array.isArray(item)
          ? { description: item[0], value: item[1] }
          : { description: '', value: 0 },
      ),
      deadline: packed.p,
      validUntil: packed.v,
      depositPercent: packed.s,
    })
    return quote.items.length > 0 ? quote : null
  } catch {
    return null
  }
}

// data local no formato AAAA-MM-DD
export function isoDate(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function addDays(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return isoDate(date)
}

// vale até o fim do dia indicado
export const isExpired = (quote: Quote) =>
  Boolean(quote.validUntil) && quote.validUntil < isoDate(new Date())

export const formatDate = (iso: string) => iso.split('-').reverse().join('/')

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export const formatMoney = (value: number) => currency.format(value)

// aceita "1.234,56", "1234,56", "1234.56" e "R$ 1.500"
export function parseMoney(input: string) {
  let value = input.replace(/[^\d,.]/g, '')
  if (value.includes(',')) {
    value = value.replace(/\./g, '').replace(',', '.')
  } else if (/^\d{1,3}(\.\d{3})+$/.test(value)) {
    value = value.replace(/\./g, '')
  }
  const number = Number(value)
  return Number.isFinite(number) ? money(number) : 0
}

const digitsOnly = (value: string) => value.replace(/\D/g, '')

// número do cliente para o wa.me: só dígitos, com 55 quando faltar
export function customerWhatsApp(phone: string) {
  const digits = digitsOnly(phone)
  if (!digits) return ''
  return digits.startsWith('55') && digits.length >= 12 ? digits : `55${digits}`
}
