// Dados da visita que valem para a sessão inteira: de onde o cliente veio e se
// quem está usando o link é a própria equipe (modo balcão).
//
// Origem: a empresa coloca ?origem=instagram no link da bio, ?origem=google no
// anúncio etc. (utm_source também vale). Sem parâmetro, tenta deduzir pelo site
// de onde a pessoa veio. A primeira origem da sessão é a que fica.
//
// Modo balcão: abrir o link com ?balcao uma vez liga o modo até fechar a aba.
// O atendente preenche o pedido pelo cliente que está no WhatsApp, no telefone
// ou na loja, e o pedido entra na mesma planilha.

const ORIGIN_KEY = 'sm:origem'
const COUNTER_KEY = 'sm:balcao'
const ATTENDANT_KEY = 'sm:atendente'

const knownReferrers: [RegExp, string][] = [
  [/instagram\./, 'Instagram'],
  [/facebook\.|fb\.com/, 'Facebook'],
  [/google\./, 'Google'],
  [/whatsapp\.|wa\.me/, 'WhatsApp'],
  [/tiktok\./, 'TikTok'],
  [/youtube\./, 'YouTube'],
]

function storage(kind: 'session' | 'local') {
  try {
    return kind === 'session' ? sessionStorage : localStorage
  } catch {
    return null
  }
}

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1)

function detectOrigin() {
  const params = new URLSearchParams(location.search)
  const tagged = (params.get('origem') ?? params.get('utm_source') ?? '')
    .trim()
    .slice(0, 40)
  if (tagged) return capitalize(tagged)

  if (!document.referrer) return 'Link direto'
  try {
    const host = new URL(document.referrer).hostname
    if (host === location.hostname) return 'Link direto'
    return knownReferrers.find(([pattern]) => pattern.test(host))?.[1] ?? host
  } catch {
    return 'Link direto'
  }
}

function resolveOrigin() {
  const store = storage('session')
  const saved = store?.getItem(ORIGIN_KEY)
  if (saved) return saved
  const origin = detectOrigin()
  store?.setItem(ORIGIN_KEY, origin)
  return origin
}

function resolveCounterMode() {
  const store = storage('session')
  if (new URLSearchParams(location.search).has('balcao')) {
    store?.setItem(COUNTER_KEY, '1')
    return true
  }
  return store?.getItem(COUNTER_KEY) === '1'
}

export const leadOrigin = resolveOrigin()

export const counterMode = resolveCounterMode()

// o nome do atendente fica salvo no aparelho, para não digitar a cada pedido
export function savedAttendant() {
  return storage('local')?.getItem(ATTENDANT_KEY) ?? ''
}

export function saveAttendant(name: string) {
  storage('local')?.setItem(ATTENDANT_KEY, name.trim().slice(0, 40))
}
