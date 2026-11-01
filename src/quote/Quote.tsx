// Página do cliente: o orçamento com a marca da empresa. Aprovar mostra o Pix
// do sinal (chave da configuração da empresa, valor do link) e depois abre o
// WhatsApp da empresa para mandar o comprovante.

import { motion } from 'framer-motion'
import { Check, Copy, MessageCircle } from 'lucide-react'
import QRCode from 'qrcode'
import { useEffect, useMemo, useState } from 'react'
import { brandName, client, whatsappLink } from '../clients'
import { recordLead } from '../lib/leads'
import { pixPayload } from '../lib/pix'
import {
  decodeQuote,
  formatDate,
  formatMoney,
  isExpired,
  quoteDeposit,
  quoteTotal,
  type Quote as QuoteData,
} from '../lib/quote'
import { copyText, primaryButton, secondaryButton } from './shared'
import { FieldLabel, Shell } from './ui'

// empresas em prospecção herdam a configuração do demo; a chave fictícia não
// pode aparecer com a marca de outra empresa
const pix = client.prospect ? undefined : client.pix

const openWhatsApp = (text: string) =>
  window.open(whatsappLink(text), '_blank', 'noopener')

export default function Quote() {
  const [hash, setHash] = useState(() => location.hash)

  useEffect(() => {
    const onChange = () => setHash(location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const quote = useMemo(() => decodeQuote(hash), [hash])

  useEffect(() => {
    document.title = `Orçamento${quote?.code ? ` ${quote.code}` : ''} · ${brandName}`
  }, [quote])

  if (!quote) {
    return (
      <Shell label="Orçamento">
        <h1 className="text-3xl font-light tracking-[-0.04em]">
          Não foi possível abrir este orçamento.
        </h1>
        <p className="mt-4 text-zinc-600">
          O link pode ter sido cortado. Peça um novo para a {brandName}.
        </p>
        <button
          type="button"
          onClick={() => openWhatsApp(`Olá! Não consegui abrir o link do orçamento da ${brandName}. Pode me enviar de novo?`)}
          className={`mt-8 ${primaryButton}`}
        >
          <MessageCircle size={16} /> Falar com a empresa
        </button>
      </Shell>
    )
  }

  return <QuoteView key={hash} quote={quote} />
}

function QuoteView({ quote }: { quote: QuoteData }) {
  const [step, setStep] = useState<'review' | 'pix' | 'whatsapp'>('review')

  const total = quoteTotal(quote)
  const deposit = quoteDeposit(quote)
  const expired = isExpired(quote)
  const ref = quote.code ? ` ${quote.code}` : ''

  function approve() {
    // uma linha por orçamento nesta aba, mesmo clicando de novo
    const key = `aprovado:${client.slug}:${location.hash.slice(0, 200)}`
    let already = false
    try {
      already = sessionStorage.getItem(key) === '1'
      sessionStorage.setItem(key, '1')
    } catch {
      // sem sessionStorage, registra mesmo assim
    }
    if (!already) {
      recordLead({
        Aba: 'Aprovações',
        Código: quote.code || '-',
        Cliente: quote.customer || '-',
        Total: total,
        Sinal: deposit,
      })
    }

    if (pix && deposit > 0) {
      setStep('pix')
      return
    }
    setStep('whatsapp')
    openWhatsApp(
      deposit > 0
        ? `Aprovei o orçamento${ref}. Como faço o pagamento do sinal de ${formatMoney(deposit)}?`
        : `Aprovei o orçamento${ref}. Podemos seguir?`,
    )
  }

  return (
    <Shell label={`Orçamento${ref}`}>
      {quote.customer && (
        <p className="text-sm text-zinc-500">Para {quote.customer}</p>
      )}
      <h1 className="mt-2 text-3xl font-light tracking-[-0.04em] sm:text-4xl">
        Seu orçamento sob medida.
      </h1>

      <section className="mt-8 rounded-3xl bg-white p-5 ring-1 ring-black/5 sm:p-7">
        <ul className="divide-y divide-zinc-100">
          {quote.items.map((item, index) => (
            <li key={index} className="flex items-baseline justify-between gap-4 py-3 first:pt-0">
              <span className="min-w-0 break-words text-[15px]">
                {item.description || 'Item'}
              </span>
              <span className="shrink-0 tabular-nums text-zinc-700">
                {formatMoney(item.value)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-zinc-200 pt-4">
          <span className="text-sm font-medium">Total</span>
          <span className="text-2xl font-light tracking-[-0.03em] tabular-nums">
            {formatMoney(total)}
          </span>
        </div>
        {deposit > 0 && (
          <div className="mt-1 flex items-baseline justify-between gap-4">
            <span className="text-sm text-zinc-500">
              Sinal para começar ({quote.depositPercent}%)
            </span>
            <span className="tabular-nums">{formatMoney(deposit)}</span>
          </div>
        )}
      </section>

      <dl className="mt-6 grid gap-5 px-1 sm:grid-cols-2">
        {quote.deadline && (
          <div>
            <dt><FieldLabel>Prazo</FieldLabel></dt>
            <dd className="mt-1.5 text-[15px]">{quote.deadline}</dd>
          </div>
        )}
        {quote.validUntil && (
          <div>
            <dt><FieldLabel>Validade</FieldLabel></dt>
            <dd className={`mt-1.5 text-[15px] ${expired ? 'text-red-600' : ''}`}>
              {expired ? 'Venceu em ' : 'Até '}
              {formatDate(quote.validUntil)}
            </dd>
          </div>
        )}
      </dl>

      {expired ? (
        <div className="mt-10">
          <p className="rounded-2xl bg-red-50 px-5 py-4 text-sm text-red-700">
            Este orçamento venceu. Peça um atualizado.
          </p>
          <button
            type="button"
            onClick={() =>
              openWhatsApp(`Olá! O orçamento${ref} venceu. Pode me mandar um atualizado?`)
            }
            className={`mt-4 ${primaryButton}`}
          >
            <MessageCircle size={16} /> Pedir orçamento atualizado
          </button>
        </div>
      ) : step === 'pix' && pix ? (
        <PixStep quote={quote} deposit={deposit} reference={ref} />
      ) : (
        <div className="mt-10">
          {step === 'whatsapp' && (
            <p className="mb-4 flex items-center gap-2 text-sm text-zinc-600">
              <Check size={16} /> Aprovação enviada pelo WhatsApp.
            </p>
          )}
          <button type="button" onClick={approve} className={primaryButton}>
            {pix && deposit > 0
              ? 'Aprovar e pagar sinal via Pix'
              : 'Aprovar pelo WhatsApp'}
          </button>
        </div>
      )}

      {!expired && (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => openWhatsApp(`Olá! Tenho uma dúvida sobre o orçamento${ref}.`)}
            className={secondaryButton}
          >
            Tenho uma dúvida
          </button>
          <button
            type="button"
            onClick={() => openWhatsApp(`Olá! Quero pedir um ajuste no orçamento${ref}.`)}
            className={secondaryButton}
          >
            Pedir ajuste
          </button>
        </div>
      )}
    </Shell>
  )
}

function PixStep({
  quote,
  deposit,
  reference,
}: {
  quote: QuoteData
  deposit: number
  reference: string
}) {
  const receiver = pix!
  const payload = useMemo(
    () => pixPayload(receiver, deposit, quote.code),
    [receiver, deposit, quote.code],
  )
  const [qr, setQr] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let active = true
    QRCode.toDataURL(payload, { margin: 1, width: 480, errorCorrectionLevel: 'M' })
      .then((url) => active && setQr(url))
      .catch(() => active && setQr(''))
    return () => {
      active = false
    }
  }, [payload])

  async function copy() {
    if (await copyText(payload)) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mt-10 rounded-3xl bg-white p-5 ring-1 ring-black/5 sm:p-7"
    >
      <FieldLabel>Pague o sinal via Pix</FieldLabel>
      <p className="mt-2 text-3xl font-light tracking-[-0.03em] tabular-nums">
        {formatMoney(deposit)}
      </p>
      <p className="mt-1 text-sm text-zinc-500">Para {receiver.name}</p>

      <div className="mx-auto mt-6 aspect-square w-full max-w-[240px] rounded-2xl bg-white ring-1 ring-black/5">
        {qr && (
          <img src={qr} alt="QR code do Pix" className="h-full w-full rounded-2xl" />
        )}
      </div>

      <FieldLabel className="mt-6">Pix copia e cola</FieldLabel>
      <p className="mt-2 break-all rounded-2xl bg-zinc-50 px-4 py-3 font-mono text-xs leading-relaxed text-zinc-600">
        {payload}
      </p>
      <button type="button" onClick={copy} className={`mt-3 ${secondaryButton}`}>
        {copied ? <Check size={16} /> : <Copy size={16} />}
        {copied ? 'Código copiado' : 'Copiar código Pix'}
      </button>

      <button
        type="button"
        onClick={() =>
          openWhatsApp(
            `Aprovei o orçamento${reference} e paguei o sinal de ${formatMoney(deposit)}. Segue o comprovante.`,
          )
        }
        className={`mt-6 ${primaryButton}`}
      >
        <MessageCircle size={16} /> Enviar comprovante
      </button>
    </motion.section>
  )
}
