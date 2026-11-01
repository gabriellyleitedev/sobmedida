// Página da empresa: monta o orçamento e gera o link para o cliente.
// Aceita ?pedido=&nome=&whats=&item= para vir preenchida a partir de um pedido.

import { Check, Copy, Plus, Send, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { brandName, client } from '../clients'
import { recordLead } from '../lib/leads'
import {
  addDays,
  customerWhatsApp,
  encodeQuote,
  formatMoney,
  parseMoney,
  quoteDeposit,
  quoteTotal,
  sanitizeQuote,
} from '../lib/quote'
import { copyText, primaryButton, secondaryButton } from './shared'
import { FieldLabel, LineInput, Shell } from './ui'

type Row = { description: string; value: string }

const params = new URLSearchParams(location.search)
const param = (name: string, max: number) =>
  (params.get(name) ?? '').trim().slice(0, max)

export default function NewQuote() {
  const [code, setCode] = useState(() => param('pedido', 30))
  const [customer, setCustomer] = useState(() => param('nome', 60))
  const [phone, setPhone] = useState(() => param('whats', 20))
  const [rows, setRows] = useState<Row[]>(() => [
    { description: param('item', 120), value: '' },
  ])
  const [deadline, setDeadline] = useState('')
  const [validUntil, setValidUntil] = useState(() => addDays(7))
  const [percent, setPercent] = useState(() =>
    String(client.depositPercent ?? 30),
  )
  const [copied, setCopied] = useState(false)
  const [tried, setTried] = useState(false)

  useEffect(() => {
    document.title = `Novo orçamento · ${brandName}`
  }, [])

  const quote = useMemo(
    () =>
      sanitizeQuote({
        code,
        customer,
        items: rows.map((row) => ({
          description: row.description,
          value: parseMoney(row.value),
        })),
        deadline,
        validUntil,
        depositPercent: Number(percent.replace(',', '.')),
      }),
    [code, customer, rows, deadline, validUntil, percent],
  )

  const total = quoteTotal(quote)
  const deposit = quoteDeposit(quote)
  const ready = Boolean(quote.customer) && total > 0
  const link = `${location.origin}/${client.slug}/orcamento#${encodeQuote(quote)}`
  const whats = customerWhatsApp(phone)

  const updateRow = (index: number, patch: Partial<Row>) =>
    setRows((current) =>
      current.map((row, position) =>
        position === index ? { ...row, ...patch } : row,
      ),
    )

  // cada orçamento enviado vai para a aba "Enviados": é dela que sai o
  // lembrete diário dos que ficaram sem resposta e o resumo do mês
  const recordedRef = useRef('')
  function recordSent() {
    if (recordedRef.current === link) return
    recordedRef.current = link
    recordLead({
      Aba: 'Enviados',
      // igual à aprovação (Quote.tsx), para o lembrete reconhecer quem aprovou
      Código: quote.code || '-',
      Cliente: quote.customer || '-',
      WhatsApp: whats,
      Total: total,
      Sinal: deposit,
      Validade: quote.validUntil,
      Link: link,
    })
  }

  function sendWhatsApp() {
    setTried(true)
    if (!ready || !whats) return
    recordSent()
    const firstName = quote.customer.split(' ')[0]
    const text =
      `Olá, ${firstName}! Segue o orçamento` +
      `${quote.code ? ` ${quote.code}` : ''} da ${brandName}:\n${link}`
    window.open(
      `https://wa.me/${whats}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener',
    )
  }

  async function copyLink() {
    setTried(true)
    if (!ready) return
    recordSent()
    if (await copyText(link)) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <Shell label="Novo orçamento">
      <h1 className="text-3xl font-light tracking-[-0.04em] sm:text-4xl">
        Monte o orçamento e envie o link.
      </h1>

      <div className="mt-10 grid gap-8 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor="code">Código do pedido</FieldLabel>
          <LineInput id="code" value={code} placeholder="EP-0001" onChange={setCode} />
        </div>
        <div>
          <FieldLabel htmlFor="customer">Nome do cliente</FieldLabel>
          <LineInput
            id="customer"
            value={customer}
            placeholder="Maria Souza"
            invalid={tried && !quote.customer}
            onChange={setCustomer}
          />
        </div>
        <div className="sm:col-span-2">
          <FieldLabel htmlFor="phone">WhatsApp do cliente</FieldLabel>
          <LineInput
            id="phone"
            value={phone}
            type="tel"
            inputMode="tel"
            placeholder="(11) 99999-9999"
            invalid={tried && !whats}
            onChange={setPhone}
          />
        </div>
      </div>

      <FieldLabel className="mt-12">Itens</FieldLabel>
      <div className="mt-2 space-y-5">
        {rows.map((row, index) => (
          <div key={index} className="flex items-end gap-3">
            <div className="min-w-0 flex-[3]">
              <LineInput
                small
                value={row.description}
                placeholder="Janela de correr 1,50 x 1,20"
                onChange={(description) => updateRow(index, { description })}
              />
            </div>
            <div className="min-w-0 flex-[2]">
              <LineInput
                small
                value={row.value}
                inputMode="decimal"
                placeholder="R$ 0,00"
                invalid={tried && total === 0}
                onChange={(value) => updateRow(index, { value })}
              />
            </div>
            {rows.length > 1 && (
              <button
                type="button"
                aria-label="Remover item"
                onClick={() =>
                  setRows((current) => current.filter((_, i) => i !== index))
                }
                className="mb-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white hover:text-zinc-950"
              >
                <X size={16} />
              </button>
            )}
          </div>
        ))}
      </div>
      {rows.length < 30 && (
        <button
          type="button"
          onClick={() => setRows((current) => [...current, { description: '', value: '' }])}
          className="mt-5 flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm ring-1 ring-black/5 transition-colors hover:bg-zinc-100"
        >
          <Plus size={16} /> Adicionar item
        </button>
      )}

      <div className="mt-12 grid gap-8 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FieldLabel htmlFor="deadline">Prazo de entrega e instalação</FieldLabel>
          <LineInput
            id="deadline"
            value={deadline}
            placeholder="Até 20 dias úteis após o sinal"
            onChange={setDeadline}
          />
        </div>
        <div>
          <FieldLabel htmlFor="valid">Válido até</FieldLabel>
          <LineInput id="valid" type="date" value={validUntil} onChange={setValidUntil} />
        </div>
        <div>
          <FieldLabel htmlFor="percent">Sinal (%)</FieldLabel>
          <LineInput
            id="percent"
            value={percent}
            inputMode="numeric"
            onChange={(value) => setPercent(value.replace(/[^\d]/g, '').slice(0, 3))}
          />
        </div>
      </div>

      <div className="mt-12 rounded-3xl bg-white p-6 ring-1 ring-black/5">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-sm text-zinc-500">Total</span>
          <span className="text-2xl font-light tracking-[-0.03em]">{formatMoney(total)}</span>
        </div>
        <div className="mt-2 flex items-baseline justify-between gap-4">
          <span className="text-sm text-zinc-500">Sinal ({quote.depositPercent}%)</span>
          <span className="text-lg">{formatMoney(deposit)}</span>
        </div>
      </div>

      {tried && !ready && (
        <p className="mt-6 text-sm text-red-600">
          Preencha o nome do cliente e o valor de pelo menos um item.
        </p>
      )}
      {tried && ready && !whats && (
        <p className="mt-6 text-sm text-red-600">
          Informe o WhatsApp do cliente ou use "Copiar link".
        </p>
      )}

      <div className="mt-8 space-y-3">
        <button type="button" onClick={sendWhatsApp} className={primaryButton}>
          <Send size={16} /> Enviar para o cliente no WhatsApp
        </button>
        <button type="button" onClick={copyLink} className={secondaryButton}>
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? 'Link copiado' : 'Copiar link'}
        </button>
      </div>
      {ready && (
        <a
          href={link}
          target="_blank"
          rel="noopener"
          className="mt-5 block text-center text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-950"
        >
          Ver como o cliente vai ver
        </a>
      )}
    </Shell>
  )
}
