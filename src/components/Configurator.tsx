// Configurador de projeto: abre em tela cheia sobre o catálogo, mantém o
// produto escolhido sempre visível e conduz o cliente por configuração,
// dados de contato, revisão e confirmação. Tudo em estado local (demo); no
// envio, a solicitação estruturada segue para a empresa pelo WhatsApp.

import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  ImagePlus,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  X,
} from 'lucide-react'
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react'
import { client, directMessage, whatsappLink } from '../clients'
import type { Product } from '../clients/types'
import { estimatePrice } from '../lib/estimate'
import { recordLead } from '../lib/leads'
import {
  counterMode,
  leadOrigin,
  saveAttendant,
  savedAttendant,
} from '../lib/session'
import { BrandMark } from './BrandMark'

type ConfiguratorProps = {
  product: Product
  onClose: () => void
}

type FormData = {
  width: string
  height: string
  quantity: number
  material: string
  color: string
  glass: string
  workType: string
  installation: string
  timeline: string
  cep: string
  street: string
  number: string
  complement: string
  district: string
  city: string
  name: string
  phone: string
  email: string
  notes: string
  attendant: string
  channel: string
}

type Reference = {
  name: string
  url: string
}

const initialForm: FormData = {
  width: '',
  height: '',
  quantity: 1,
  material: '',
  color: 'Preto',
  glass: '',
  workType: '',
  installation: '',
  timeline: '',
  cep: '',
  street: '',
  number: '',
  complement: '',
  district: '',
  city: '',
  name: '',
  phone: '',
  email: '',
  notes: '',
  attendant: '',
  channel: '',
}

const steps = ['Configuração', 'Seus dados', 'Revisão']

const workTypes = ['Construção nova', 'Reforma', 'Troca de esquadria existente']

const installationOptions = ['Com instalação', 'Só fornecimento', 'Ainda não sei']

const timelines = ['Imediato', 'Até 30 dias', '1 a 3 meses', 'Só pesquisando']

// modo balcão: por onde o cliente falou com a equipe
const channels = ['WhatsApp', 'Instagram', 'Telefone', 'Na loja', 'Indicação', 'Outro']

// Completo: passou pelas 3 etapas. Rápido: só foto e contato, para quem não
// sabe a medida. Balcão: a equipe preencheu pelo cliente. Incompleto: deixou
// nome e WhatsApp e saiu antes de enviar.
type RequestType = 'Completo' | 'Rápido' | 'Balcão' | 'Incompleto'

type CepStatus = 'idle' | 'loading' | 'found' | 'error'

const subjectByCategory: Record<string, string> = {
  Janelas: 'sua janela',
  Portas: 'sua porta',
  Banheiro: 'seu box',
  Portões: 'seu portão',
  Persianas: 'sua persiana',
  Sacadas: 'sua sacada',
  Envidraçamento: 'seu envidraçamento',
  Ambientes: 'seu ambiente',
}

const MAX_REFERENCES = 3

const ease = [0.22, 1, 0.36, 1] as const

const pad = (value: number) => String(value).padStart(2, '0')

const digits = (value: string) => value.replace(/\D/g, '')

function formatPhone(value: string) {
  const d = digits(value).slice(0, 11)

  if (d.length === 0) return ''
  if (d.length <= 2) return `(${d}`
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10)
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`

  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

function formatCep(value: string) {
  const d = digits(value).slice(0, 8)
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d
}

const formatMeasure = (value: string) =>
  value ? Number(value).toLocaleString('pt-BR') : '—'

// prefixo com as iniciais da marca, sem as palavras do ramo, para que
// "Structta Esquadrias" (ST) e "SOLID Envidraçamentos" (SO) não coincidam
const genericWords = ['esquadrias', 'envidracamentos']

const brandWords = [client.brand.name, client.brand.highlight]
  .filter(Boolean)
  .join(' ')
  .normalize('NFD')
  .replace(/[^A-Za-z\s]/g, '')
  .split(/\s+/)
  .filter((word) => word && !genericWords.includes(word.toLowerCase()))

const requestPrefix = (
  brandWords.length > 1
    ? brandWords[0][0] + brandWords[1][0]
    : (brandWords[0] ?? 'OR').slice(0, 2)
).toUpperCase()

// código curto que identifica a solicitação na conversa do WhatsApp
const createRequestCode = () =>
  `${requestPrefix}-${Date.now().toString(36).slice(-5).toUpperCase()}`

export function Configurator({ product, onClose }: ConfiguratorProps) {
  const [step, setStep] = useState(0)
  // pedido rápido: quem não sabe a medida manda foto e contato
  const [quick, setQuick] = useState(false)
  // balcão: a equipe pode deixar a medida para a visita técnica
  const [measureLater, setMeasureLater] = useState(false)
  const [showGuide, setShowGuide] = useState(false)
  // o código nasce com o pedido, para o incompleto e o enviado se ligarem
  const [code] = useState(createRequestCode)
  // material e vidro únicos já vêm definidos pelo produto
  const [form, setForm] = useState<FormData>(() => ({
    ...initialForm,
    material: product.materials.length === 1 ? product.materials[0] : '',
    glass: product.glassOptions?.length === 1 ? product.glassOptions[0] : '',
    attendant: counterMode ? savedAttendant() : '',
  }))
  const [references, setReferences] = useState<Reference[]>([])
  const [attempted, setAttempted] = useState(false)
  const [protocol, setProtocol] = useState<string | null>(null)
  const [cepStatus, setCepStatus] = useState<CepStatus>('idle')
  const lastCepRef = useRef('')

  const overlayRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const referencesRef = useRef<Reference[]>([])
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
    referencesRef.current = references
  })

  // trava o scroll da página por trás e permite fechar com Esc
  useEffect(() => {
    const html = document.documentElement
    const previousOverflow = html.style.overflow
    html.style.overflow = 'hidden'

    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onCloseRef.current()
    }

    window.addEventListener('keydown', handleKey)

    return () => {
      html.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKey)
      referencesRef.current.forEach((reference) =>
        URL.revokeObjectURL(reference.url),
      )
    }
  }, [])

  function updateField<K extends keyof FormData>(
    field: K,
    value: FormData[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  // com o CEP completo, o ViaCEP preenche rua, bairro e cidade; se falhar,
  // o cliente continua preenchendo à mão
  async function handleCep(value: string) {
    const cep = formatCep(value)
    updateField('cep', cep)

    const clean = digits(cep)
    lastCepRef.current = clean

    if (clean.length !== 8) {
      setCepStatus('idle')
      return
    }

    setCepStatus('loading')

    try {
      const response = await fetch(`https://viacep.com.br/ws/${clean}/json/`)
      const data = await response.json()

      // ignora respostas de um CEP que já foi alterado
      if (lastCepRef.current !== clean) return

      if (!response.ok || data.erro) {
        setCepStatus('error')
        return
      }

      setForm((current) => ({
        ...current,
        street: data.logradouro || current.street,
        district: data.bairro || current.district,
        city: data.localidade
          ? `${data.localidade} - ${data.uf}`
          : current.city,
      }))
      setCepStatus('found')
      document.getElementById('endereco-numero')?.focus()
    } catch {
      if (lastCepRef.current === clean) setCepStatus('error')
    }
  }

  function scrollToTop() {
    overlayRef.current?.scrollTo({ top: 0 })
    panelRef.current?.scrollTo({ top: 0 })
  }

  function goTo(next: number) {
    setStep(next)
    setAttempted(false)
    scrollToTop()
  }

  const glassOptions = product.glassOptions ?? []

  const phoneMissing = digits(form.phone).length < 10
  const emailInvalid =
    Boolean(form.email.trim()) &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
  const skipMeasures = counterMode && measureLater

  // no balcão, o endereço é opcional (o cliente nem sempre passa na hora);
  // em compensação, o pedido registra quem atendeu e por onde ele chegou
  const missing: Partial<Record<keyof FormData, boolean>> = quick
    ? { name: !form.name.trim(), phone: phoneMissing, email: emailInvalid }
    : step === 0
      ? {
          width: !skipMeasures && !Number(form.width),
          height: !skipMeasures && !Number(form.height),
          material: product.materials.length > 1 && !form.material,
          glass: glassOptions.length > 1 && !form.glass,
          workType: !form.workType,
          installation: !form.installation,
          timeline: !form.timeline,
        }
      : step === 1
        ? {
            name: !form.name.trim(),
            phone: phoneMissing,
            email: emailInvalid,
            ...(counterMode
              ? {
                  attendant: !form.attendant.trim(),
                  channel: !form.channel,
                  cep: Boolean(form.cep) && digits(form.cep).length !== 8,
                }
              : {
                  cep: digits(form.cep).length !== 8,
                  street: !form.street.trim(),
                  number: !form.number.trim(),
                  district: !form.district.trim(),
                  city: !form.city.trim(),
                }),
          }
        : {}

  const hasMissing = Object.values(missing).some(Boolean)
  const isInvalid = (field: keyof FormData) =>
    attempted && Boolean(missing[field])

  function handleContinue() {
    if (hasMissing) {
      setAttempted(true)

      // leva o cliente ao primeiro campo destacado (no celular ele fica fora da tela)
      requestAnimationFrame(() => {
        const invalid = document.querySelector<HTMLElement>(
          '[role="dialog"] [aria-invalid="true"]',
        )
        invalid?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        if (invalid instanceof HTMLInputElement) {
          invalid.focus({ preventScroll: true })
        }
      })
      return
    }

    goTo(step + 1)
  }

  const subject = subjectByCategory[product.category] ?? 'seu projeto'
  const measures = skipMeasures
    ? 'A confirmar na visita'
    : `${formatMeasure(form.width)} × ${formatMeasure(form.height)} mm`
  const units = `${pad(form.quantity)} ${form.quantity === 1 ? 'unidade' : 'unidades'}`
  const estimate = estimatePrice(
    product,
    Number(form.width),
    Number(form.height),
    form.quantity,
  )

  const finish = [form.material, form.color, form.glass]
    .filter(Boolean)
    .join(' · ')

  const address = [
    form.street.trim() &&
      [form.street.trim(), form.number.trim()].filter(Boolean).join(', '),
    form.complement.trim(),
    form.district.trim(),
    form.city.trim(),
    form.cep && `CEP ${form.cep}`,
  ]
    .filter(Boolean)
    .join(' · ')

  const summary = [
    { label: 'Medidas', value: measures },
    { label: 'Quantidade', value: units },
    { label: 'Acabamento', value: finish },
    { label: 'Cidade', value: form.city.trim() || '—' },
  ]

  // na revisão (e na mensagem do WhatsApp), cada especificação ganha sua
  // própria linha; só entram os campos que se aplicam ao produto
  const reviewRows = [
    { label: 'Dimensões', value: measures },
    { label: 'Quantidade', value: units },
    ...(form.material ? [{ label: 'Material', value: form.material }] : []),
    {
      label: product.materials.length > 0 ? 'Cor' : 'Cor dos perfis',
      value: form.color,
    },
    ...(form.glass ? [{ label: 'Vidro', value: form.glass }] : []),
    { label: 'Tipo de obra', value: form.workType },
    { label: 'Instalação', value: form.installation },
    { label: 'Prazo', value: form.timeline },
    { label: 'Endereço da obra', value: address || 'A combinar' },
  ]

  // a solicitação chega para a empresa já organizada, pronta para o vendedor
  function buildRequestMessage() {
    const lines = quick
      ? [
          `*Pedido rápido — ${code}*`,
          '',
          `*Produto:* ${product.name} (${product.category})`,
          '*Medidas:* não sei, envio foto do local',
          ...(form.city.trim() ? [`*Cidade:* ${form.city.trim()}`] : []),
        ]
      : [
          `*Nova solicitação de orçamento — ${code}*`,
          '',
          `*Produto:* ${product.name} (${product.category})`,
          ...reviewRows.map((row) => `*${row.label}:* ${row.value}`),
        ]

    // as fotos ficam só no navegador do cliente; ele as envia na conversa
    if (references.length > 0)
      lines.push(
        `*Fotos de referência:* ${references.length} (envio as imagens a seguir nesta conversa)`,
      )
    if (form.notes.trim()) lines.push(`*Observações:* ${form.notes.trim()}`)
    if (estimate && !quick) lines.push(`*Estimativa exibida no site:* ${estimate}`)

    lines.push(
      '',
      '*Contato*',
      `Nome: ${form.name.trim()}`,
      `WhatsApp: ${form.phone}`,
    )
    if (form.email.trim()) lines.push(`E-mail: ${form.email.trim()}`)

    return lines.join('\n')
  }

  // link da página que monta o orçamento com Pix, já com os dados do pedido
  function quoteLink() {
    const params = new URLSearchParams({
      pedido: code,
      nome: form.name.trim(),
      whats: digits(form.phone),
      item: quick || skipMeasures
        ? product.name
        : `${product.name} ${measures} · ${units}`,
    })
    return `${location.origin}/${client.slug}/novo-orcamento?${params}`
  }

  function leadRow(type: RequestType) {
    const filled = !quick && !skipMeasures
    return {
      Código: code,
      Tipo: type,
      Origem: counterMode ? form.channel : leadOrigin,
      ...(counterMode ? { Atendente: form.attendant.trim() } : {}),
      Produto: product.name,
      Categoria: product.category,
      'Largura (mm)': filled ? Number(form.width) || '' : '',
      'Altura (mm)': filled ? Number(form.height) || '' : '',
      Quantidade: quick ? '' : form.quantity,
      Material: quick ? '' : form.material,
      Cor: quick ? '' : form.color,
      Vidro: quick ? '' : form.glass,
      'Tipo de obra': quick ? '' : form.workType,
      Instalação: quick ? '' : form.installation,
      Prazo: quick ? '' : form.timeline,
      CEP: form.cep,
      Endereço: form.street.trim() ? address : '',
      Cidade: form.city.trim(),
      Nome: form.name.trim(),
      WhatsApp: form.phone,
      'E-mail': form.email.trim(),
      Observações: form.notes.trim(),
      Fotos: references.length,
      Estimativa: (!quick && estimate) || '',
      ...(type === 'Incompleto'
        ? { 'Parou em': quick ? 'Pedido rápido' : steps[step] }
        : { 'Montar orçamento': quoteLink() }),
    }
  }

  function handleSubmit() {
    if (quick && hasMissing) {
      handleContinue()
      return
    }

    // enviado não vira "incompleto" ao abrir o WhatsApp
    incompleteSentRef.current = true

    if (counterMode) {
      saveAttendant(form.attendant)
    } else {
      // abre dentro do clique para não ser barrado pelo bloqueador de pop-up
      window.open(whatsappLink(buildRequestMessage()), '_blank', 'noopener')
    }

    recordLead(leadRow(counterMode ? 'Balcão' : quick ? 'Rápido' : 'Completo'))

    setProtocol(code)
    scrollToTop()
  }

  // Quem deixou nome e WhatsApp e foi embora antes de enviar não some: o que
  // já foi preenchido chega como "Incompleto", uma vez por pedido. Dispara ao
  // fechar o configurador, ao trocar de aba/app ou ao fechar a página.
  const leaveRef = useRef<() => void>(() => {})
  const incompleteSentRef = useRef(false)

  useEffect(() => {
    leaveRef.current = () => {
      if (counterMode || protocol || incompleteSentRef.current) return
      if (!form.name.trim() || phoneMissing) return
      incompleteSentRef.current = true
      recordLead(leadRow('Incompleto'))
    }
  })

  useEffect(() => {
    const leave = () => leaveRef.current()
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') leave()
    }
    window.addEventListener('pagehide', leave)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('pagehide', leave)
      document.removeEventListener('visibilitychange', onVisibility)
      leave()
    }
  }, [])

  function handleReferences(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    const room = MAX_REFERENCES - references.length

    const added = files.slice(0, room).map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
    }))

    setReferences((current) => [...current, ...added])
    event.target.value = ''
  }

  function removeReference(url: string) {
    URL.revokeObjectURL(url)
    setReferences((current) =>
      current.filter((reference) => reference.url !== url),
    )
  }



  /* ---------------------------------------------------------------- */
  /* Etapa 01 — configuração                                          */
  /* ---------------------------------------------------------------- */

  const configStep = (
    <>
      <StepIntro
        eyebrow="Etapa 01"
        title={`Vamos configurar ${subject}.`}
        text="As medidas podem ser aproximadas. Nossa equipe confirma tudo antes do orçamento final."
      />

      {/* dois atalhos para quem não vai preencher tudo: ninguém fica sem caminho */}
      {!counterMode && (
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setQuick(true)
              setAttempted(false)
              scrollToTop()
            }}
            className="group flex items-center gap-4 rounded-2xl bg-white p-4 text-left ring-1 ring-black/5 transition hover:ring-zinc-950"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-white">
              <Camera size={17} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold">
                Não sabe a medida?
              </span>
              <span className="block text-xs text-zinc-500">
                Pedido rápido: só uma foto e o seu WhatsApp
              </span>
            </span>
            <ArrowRight
              size={15}
              className="ml-auto shrink-0 text-zinc-400 transition-transform group-hover:translate-x-1 group-hover:text-zinc-950"
            />
          </button>

          <a
            href={whatsappLink(directMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-4 rounded-2xl bg-white p-4 text-left ring-1 ring-black/5 transition hover:ring-zinc-950"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-950">
              <MessageCircle size={17} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold">
                Prefere conversar?
              </span>
              <span className="block text-xs text-zinc-500">
                Fale direto no WhatsApp
              </span>
            </span>
            <ArrowRight
              size={15}
              className="ml-auto shrink-0 text-zinc-400 transition-transform group-hover:translate-x-1 group-hover:text-zinc-950"
            />
          </a>
        </div>
      )}

      <Block number="01" title="Dimensões" text="Largura e altura do vão.">
        <button
          type="button"
          onClick={() => setShowGuide((open) => !open)}
          aria-expanded={showGuide}
          className="-mt-4 mb-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium ring-1 ring-black/5 transition hover:ring-zinc-950"
        >
          <Ruler size={14} />
          Como medir?
          <ChevronDown
            size={14}
            className={`transition-transform ${showGuide ? 'rotate-180' : ''}`}
          />
        </button>

        <AnimatePresence initial={false}>
          {showGuide && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease }}
              className="overflow-hidden"
            >
              <MeasureGuide
                accent={product.accent}
                onQuick={
                  counterMode
                    ? undefined
                    : () => {
                        setQuick(true)
                        setAttempted(false)
                        scrollToTop()
                      }
                }
              />
            </motion.div>
          )}
        </AnimatePresence>

        {counterMode && (
          <label className="mb-8 flex w-fit cursor-pointer items-center gap-3 rounded-full bg-white px-4 py-2.5 text-sm ring-1 ring-black/5">
            <input
              type="checkbox"
              checked={measureLater}
              onChange={(event) => setMeasureLater(event.target.checked)}
              className="h-4 w-4 accent-zinc-950"
            />
            Medida a confirmar na visita
          </label>
        )}

        <div
          className={`grid gap-10 sm:grid-cols-[1fr_auto] sm:items-center ${
            skipMeasures ? 'pointer-events-none opacity-40' : ''
          }`}
        >
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-6">
              <MeasureInput
                label="Largura"
                value={form.width}
                placeholder="1800"
                invalid={isInvalid('width')}
                onChange={(value) => updateField('width', value)}
              />

              <MeasureInput
                label="Altura"
                value={form.height}
                placeholder="1200"
                invalid={isInvalid('height')}
                onChange={(value) => updateField('height', value)}
              />
            </div>

            <div>
              <FieldLabel>Quantidade</FieldLabel>

              <div className="mt-3 flex w-fit items-center gap-2 rounded-full bg-white p-1.5 ring-1 ring-black/5">
                <StepperButton
                  label="Diminuir quantidade"
                  disabled={form.quantity <= 1}
                  onClick={() =>
                    updateField('quantity', Math.max(1, form.quantity - 1))
                  }
                >
                  <Minus size={15} />
                </StepperButton>

                <span className="w-12 text-center text-lg font-medium tabular-nums">
                  {pad(form.quantity)}
                </span>

                <StepperButton
                  label="Aumentar quantidade"
                  disabled={form.quantity >= 99}
                  onClick={() =>
                    updateField('quantity', Math.min(99, form.quantity + 1))
                  }
                >
                  <Plus size={15} />
                </StepperButton>
              </div>
            </div>
          </div>

          <DimensionPreview
            width={Number(form.width)}
            height={Number(form.height)}
            split={product.accent === 'window' || product.accent === 'sliding-door'}
          />
        </div>

        {estimate && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 rounded-2xl bg-white p-5 ring-1 ring-black/5"
          >
            <FieldLabel>Estimativa</FieldLabel>
            <p className="mt-2 text-2xl font-semibold tracking-[-0.03em]">
              {estimate}
            </p>
            <p className="mt-2 text-xs leading-5 text-zinc-400">
              Valor aproximado com base na tabela da empresa. O orçamento final
              é confirmado após a conferência das medidas.
            </p>
          </motion.div>
        )}
      </Block>

      <Block
        number="02"
        title="Acabamento"
        text={
          product.materials.length > 0
            ? 'Material, cor dos perfis e vidro.'
            : 'Cor dos perfis e vidro.'
        }
      >
        {product.materials.length > 0 && (
          <>
            <FieldLabel>Material</FieldLabel>

            {product.materials.length === 1 ? (
              <FixedOption value={product.materials[0]} />
            ) : (
              <div
                aria-invalid={isInvalid('material')}
                className={`mt-3 flex w-fit rounded-full bg-white p-1 ring-1 ${
                  isInvalid('material') ? 'ring-red-500' : 'ring-black/5'
                }`}
              >
                {product.materials.map((material) => (
                  <button
                    key={material}
                    type="button"
                    onClick={() => updateField('material', material)}
                    className={`relative rounded-full px-5 py-2.5 text-sm transition-colors duration-300 ${
                      form.material === material
                        ? 'text-white'
                        : 'text-zinc-500 hover:text-zinc-950'
                    }`}
                  >
                    {form.material === material && (
                      <motion.span
                        layoutId="material-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 400,
                          damping: 34,
                        }}
                        className="absolute inset-0 rounded-full bg-zinc-950"
                      />
                    )}
                    <span className="relative">{material}</span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}

        <FieldLabel className={product.materials.length > 0 ? 'mt-8' : ''}>
          {product.materials.length > 0 ? 'Cor' : 'Cor dos perfis'}
        </FieldLabel>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {client.finishes.map((color) => {
            const active = form.color === color.name

            return (
              <button
                key={color.name}
                type="button"
                onClick={() => updateField('color', color.name)}
                aria-pressed={active}
                className={`group flex items-center gap-3 rounded-2xl bg-white p-3 text-left text-sm ring-1 transition-all duration-300 ${
                  active
                    ? 'ring-2 ring-zinc-950'
                    : 'ring-black/5 hover:ring-black/20'
                }`}
              >
                <span
                  className="h-8 w-8 shrink-0 rounded-full ring-1 ring-inset ring-black/10 transition-transform duration-300 group-hover:scale-110"
                  style={{ background: color.swatch }}
                />
                <span className="font-medium">{color.name}</span>
                {active && <Check size={15} className="ml-auto" />}
              </button>
            )
          })}
        </div>

        {glassOptions.length > 0 && (
          <>
            <FieldLabel className="mt-8">Vidro</FieldLabel>

            {glassOptions.length === 1 ? (
              <FixedOption value={glassOptions[0]} />
            ) : (
              <>
                <PillGroup
                  options={glassOptions}
                  value={form.glass}
                  invalid={isInvalid('glass')}
                  onChange={(value) => updateField('glass', value)}
                />

                <p className="mt-3 text-xs text-zinc-400">
                  É a sua preferência. A equipe confirma o vidro indicado para
                  o vão.
                </p>
              </>
            )}
          </>
        )}
      </Block>

      <Block
        number="03"
        title="Sobre a obra"
        text="Contexto que ajuda nossa equipe a preparar o orçamento."
      >
        <FieldLabel>Tipo de obra</FieldLabel>
        <PillGroup
          options={workTypes}
          value={form.workType}
          invalid={isInvalid('workType')}
          onChange={(value) => updateField('workType', value)}
        />

        <FieldLabel className="mt-8">Instalação</FieldLabel>
        <PillGroup
          options={installationOptions}
          value={form.installation}
          invalid={isInvalid('installation')}
          onChange={(value) => updateField('installation', value)}
        />

        <FieldLabel className="mt-8">Prazo desejado</FieldLabel>
        <PillGroup
          options={timelines}
          value={form.timeline}
          invalid={isInvalid('timeline')}
          onChange={(value) => updateField('timeline', value)}
        />
      </Block>

      <Block
        number="04"
        title="Alguma referência?"
        text="Fotos do local ou de inspirações ajudam nossa equipe. Opcional."
      >
        <p className="mb-4 rounded-2xl bg-white/70 px-4 py-3 text-xs leading-5 text-zinc-500 ring-1 ring-black/5">
          As imagens aparecem só aqui, como prévia, e não são enviadas
          automaticamente. Depois de abrir o WhatsApp, anexe-as na conversa.
        </p>
        <PhotoPicker
          references={references}
          onAdd={handleReferences}
          onRemove={removeReference}
        />

        <FieldLabel className="mt-8">Observações</FieldLabel>

        <textarea
          value={form.notes}
          onChange={(event) => updateField('notes', event.target.value)}
          placeholder="Ex.: vão voltado para a varanda, preciso de vidro fumê…"
          rows={3}
          className="mt-3 w-full resize-none rounded-2xl bg-white px-5 py-4 text-sm leading-6 outline-none ring-1 ring-black/5 transition placeholder:text-zinc-400 focus:ring-zinc-950"
        />
      </Block>
    </>
  )

  /* ---------------------------------------------------------------- */
  /* Pedido rápido — para quem não sabe a medida                      */
  /* ---------------------------------------------------------------- */

  const quickStep = (
    <>
      <StepIntro
        eyebrow="Pedido rápido"
        title="Manda uma foto. A gente cuida do resto."
        text="Sem medida, sem formulário longo. A equipe vê a foto e te responde no WhatsApp."
      />

      <button
        type="button"
        onClick={() => {
          setQuick(false)
          setAttempted(false)
          scrollToTop()
        }}
        className="mt-6 text-sm font-medium text-zinc-500 underline underline-offset-4 transition-colors hover:text-zinc-950"
      >
        Sei as medidas: fazer o pedido completo
      </button>

      <div className="mt-12">
        <FieldLabel>Foto do local</FieldLabel>
        <p className="mt-1 text-xs text-zinc-400">
          Se puder, com a trena aberta no vão.
        </p>
        <PhotoPicker
          references={references}
          onAdd={handleReferences}
          onRemove={removeReference}
        />
      </div>

      <div className="mt-12 space-y-10">
        <div>
          <FieldLabel>Nome</FieldLabel>
          <LineInput
            value={form.name}
            placeholder="Seu nome"
            autoComplete="name"
            invalid={isInvalid('name')}
            onChange={(value) => updateField('name', value)}
          />
        </div>

        <div>
          <FieldLabel>WhatsApp</FieldLabel>
          <LineInput
            value={form.phone}
            placeholder="(11) 99999-9999"
            inputMode="tel"
            autoComplete="tel"
            invalid={isInvalid('phone')}
            onChange={(value) => updateField('phone', formatPhone(value))}
          />
        </div>

        <div>
          <FieldLabel>
            Cidade{' '}
            <span className="normal-case tracking-normal text-zinc-400">
              (opcional)
            </span>
          </FieldLabel>
          <LineInput
            value={form.city}
            placeholder="São Paulo - SP"
            autoComplete="address-level2"
            onChange={(value) => updateField('city', value)}
          />
        </div>

        <div>
          <FieldLabel>
            O que você precisa?{' '}
            <span className="normal-case tracking-normal text-zinc-400">
              (opcional)
            </span>
          </FieldLabel>
          <textarea
            value={form.notes}
            onChange={(event) => updateField('notes', event.target.value)}
            placeholder="Ex.: trocar a janela da sala, mais ou menos 2 metros…"
            rows={3}
            className="mt-3 w-full resize-none rounded-2xl bg-white px-5 py-4 text-sm leading-6 outline-none ring-1 ring-black/5 transition placeholder:text-zinc-400 focus:ring-zinc-950"
          />
        </div>
      </div>
    </>
  )

  /* ---------------------------------------------------------------- */
  /* Etapa 02 — dados de contato                                      */
  /* ---------------------------------------------------------------- */

  const contactStep = (
    <>
      <StepIntro
        eyebrow="Etapa 02"
        title={
          counterMode
            ? 'Dados do cliente.'
            : 'Para onde enviamos o retorno?'
        }
        text={
          counterMode
            ? 'Endereço é opcional: preencha se o cliente já passou.'
            : 'Seu contato e o endereço da obra. Usamos esses dados apenas para dar continuidade ao seu orçamento.'
        }
      />

      {counterMode && (
        <div className="mt-12 space-y-8 rounded-[1.5rem] bg-white p-6 ring-1 ring-black/5">
          <div>
            <FieldLabel>Atendente</FieldLabel>
            <LineInput
              value={form.attendant}
              placeholder="Quem está atendendo"
              invalid={isInvalid('attendant')}
              onChange={(value) => updateField('attendant', value)}
            />
          </div>
          <div>
            <FieldLabel>Como o cliente chegou</FieldLabel>
            <PillGroup
              options={channels}
              value={form.channel}
              invalid={isInvalid('channel')}
              onChange={(value) => updateField('channel', value)}
            />
          </div>
        </div>
      )}

      <div className="mt-14 space-y-10">
        <div>
          <FieldLabel>Nome</FieldLabel>
          <LineInput
            value={form.name}
            placeholder="Seu nome"
            autoComplete="name"
            invalid={isInvalid('name')}
            onChange={(value) => updateField('name', value)}
          />
        </div>

        <div>
          <FieldLabel>WhatsApp</FieldLabel>
          <LineInput
            value={form.phone}
            placeholder="(11) 99999-9999"
            inputMode="tel"
            autoComplete="tel"
            invalid={isInvalid('phone')}
            onChange={(value) => updateField('phone', formatPhone(value))}
          />
        </div>

        <div>
          <FieldLabel>
            E-mail <span className="normal-case tracking-normal text-zinc-400">(opcional)</span>
          </FieldLabel>
          <LineInput
            value={form.email}
            placeholder="voce@email.com"
            type="email"
            autoComplete="email"
            invalid={isInvalid('email')}
            onChange={(value) => updateField('email', value)}
          />
        </div>
      </div>

      <div className="mt-16 border-t border-zinc-200 pt-8">
        <h4 className="text-lg font-semibold tracking-[-0.02em]">
          Endereço da obra
        </h4>
        <p className="mt-1 text-sm text-zinc-500">
          Onde será feita a instalação. Digite o CEP para preencher o resto.
        </p>

        <div className="mt-10 grid grid-cols-[1fr_7rem] gap-x-6 gap-y-10 sm:grid-cols-[1fr_9rem]">
          <div>
            <FieldLabel>CEP</FieldLabel>
            <LineInput
              value={form.cep}
              placeholder="00000-000"
              inputMode="numeric"
              autoComplete="postal-code"
              invalid={isInvalid('cep')}
              onChange={handleCep}
            />
            <p
              aria-live="polite"
              className={`mt-2 min-h-4 text-xs ${
                cepStatus === 'error' ? 'text-amber-700' : 'text-zinc-400'
              }`}
            >
              {cepStatus === 'loading' && 'Buscando endereço…'}
              {cepStatus === 'found' && 'Endereço encontrado. Confira abaixo.'}
              {cepStatus === 'error' &&
                'Não encontramos este CEP. Preencha o endereço manualmente.'}
            </p>
          </div>

          <div>
            <FieldLabel>Número</FieldLabel>
            <LineInput
              id="endereco-numero"
              value={form.number}
              placeholder="123"
              autoComplete="address-line2"
              invalid={isInvalid('number')}
              onChange={(value) => updateField('number', value)}
            />
          </div>

          <div className="col-span-2">
            <FieldLabel>Rua</FieldLabel>
            <LineInput
              value={form.street}
              placeholder="Rua, avenida…"
              autoComplete="address-line1"
              invalid={isInvalid('street')}
              onChange={(value) => updateField('street', value)}
            />
          </div>

          <div className="col-span-2 sm:col-span-1">
            <FieldLabel>Bairro</FieldLabel>
            <LineInput
              value={form.district}
              placeholder="Bairro"
              invalid={isInvalid('district')}
              onChange={(value) => updateField('district', value)}
            />
          </div>

          <div className="col-span-2 sm:col-span-1">
            <FieldLabel>
              Complemento{' '}
              <span className="normal-case tracking-normal text-zinc-400">
                (opcional)
              </span>
            </FieldLabel>
            <LineInput
              value={form.complement}
              placeholder="Apto, bloco…"
              onChange={(value) => updateField('complement', value)}
            />
          </div>

          <div className="col-span-2">
            <FieldLabel>Cidade</FieldLabel>
            <LineInput
              value={form.city}
              placeholder="São Paulo - SP"
              autoComplete="address-level2"
              invalid={isInvalid('city')}
              onChange={(value) => updateField('city', value)}
            />
          </div>
        </div>
      </div>
    </>
  )

  /* ---------------------------------------------------------------- */
  /* Etapa 03 — revisão                                               */
  /* ---------------------------------------------------------------- */

  const reviewStep = (
    <>
      <StepIntro
        eyebrow="Etapa 03"
        title={counterMode ? 'Confira o pedido.' : 'Confira seu projeto.'}
        text={
          counterMode
            ? 'Ao registrar, o pedido entra na planilha com o seu nome.'
            : 'Estas informações vão na mensagem do WhatsApp para a nossa equipe.'
        }
      />

      <div className="mt-12 overflow-hidden rounded-[2rem] bg-white shadow-[0_40px_100px_-50px_rgba(0,0,0,0.35)] ring-1 ring-black/5">
        <div className="relative aspect-[16/9] overflow-hidden bg-zinc-200">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover"
          />
          <span className="absolute bottom-5 left-5 rounded-full bg-white/85 px-4 py-2 text-xs font-medium backdrop-blur-md">
            {product.category}
          </span>
        </div>

        <div className="p-7 sm:p-10">
          <div className="flex items-start justify-between gap-6">
            <h3 className="text-3xl font-semibold tracking-[-0.04em]">
              {product.name}
            </h3>
            <EditButton onClick={() => goTo(0)} />
          </div>

          <dl className="mt-8 divide-y divide-zinc-100 border-y border-zinc-100">
            {reviewRows.map((item) => (
              <ReviewRow key={item.label} label={item.label} value={item.value} />
            ))}

            {references.length > 0 && (
              <ReviewRow
                label="Fotos (envie no WhatsApp)"
                value={
                  <span className="flex justify-end gap-2">
                    {references.map((reference) => (
                      <img
                        key={reference.url}
                        src={reference.url}
                        alt={reference.name}
                        className="h-9 w-9 rounded-lg object-cover"
                      />
                    ))}
                  </span>
                }
              />
            )}

            {form.notes.trim() && (
              <ReviewRow
                label="Observações"
                value={
                  <span className="whitespace-pre-line break-words">
                    {form.notes.trim()}
                  </span>
                }
              />
            )}

            {estimate && <ReviewRow label="Estimativa" value={estimate} />}
          </dl>

          <div className="mt-8 flex items-start justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
                Contato
              </p>
              <p className="mt-3 font-medium">{form.name}</p>
              <p className="mt-1 text-sm text-zinc-500">{form.phone}</p>
              {form.email && (
                <p className="mt-1 break-all text-sm text-zinc-500">
                  {form.email}
                </p>
              )}
            </div>
            <EditButton onClick={() => goTo(1)} />
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className="group mt-10 flex w-full items-center justify-center gap-3 rounded-full bg-zinc-950 py-4 text-sm font-medium text-white transition-colors duration-300 hover:bg-zinc-800"
          >
            {counterMode ? 'Registrar pedido' : 'Enviar pelo WhatsApp'}
            <ArrowRight
              size={16}
              className="transition-transform duration-500 group-hover:translate-x-1"
            />
          </button>

          {!counterMode && (
            <p className="mt-4 text-center text-xs leading-5 text-zinc-400">
              Sem compromisso. Abrimos o WhatsApp com a mensagem pronta: a
              solicitação chega à equipe quando você tocar em enviar.
            </p>
          )}
        </div>
      </div>
    </>
  )

  /* ---------------------------------------------------------------- */
  /* Confirmação                                                      */
  /* ---------------------------------------------------------------- */

  const confirmation = (
    <div className="pt-4 lg:pt-10">
      <motion.div
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.2 }}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-950 text-white"
      >
        <Check size={24} />
      </motion.div>

      <p className="mt-10 text-xs font-semibold uppercase tracking-[0.25em] text-zinc-400">
        Solicitação {protocol}
      </p>

      <h2 className="mt-4 text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-5xl">
        {counterMode ? 'Pedido registrado.' : 'Falta só enviar no WhatsApp.'}
      </h2>

      <p className="mt-6 max-w-md text-base leading-7 text-zinc-500">
        {counterMode
          ? 'Já está na planilha, com o seu nome e a origem do cliente.'
          : 'Abrimos o WhatsApp com a sua solicitação já escrita. Confira a mensagem e toque em enviar para que ela chegue à nossa equipe.'}
      </p>

      {/* representação compacta do projeto enviado */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4, ease }}
        className="mt-12 flex items-center gap-5 rounded-[1.5rem] bg-white p-4 ring-1 ring-black/5"
      >
        <img
          src={product.image}
          alt={product.name}
          className="h-24 w-24 shrink-0 rounded-2xl object-cover sm:h-28 sm:w-32"
        />
        <div className="min-w-0">
          <p className="font-semibold tracking-[-0.02em]">{product.name}</p>
          {quick ? (
            <p className="mt-1 text-sm text-zinc-500">
              Pedido rápido · {references.length}{' '}
              {references.length === 1 ? 'foto' : 'fotos'}
              {form.city.trim() && ` · ${form.city.trim()}`}
            </p>
          ) : (
            <>
              <p className="mt-1 text-sm text-zinc-500">
                {measures} · {units}
              </p>
              <p className="mt-0.5 text-sm text-zinc-500">
                {[finish, form.city.trim()].filter(Boolean).join(' · ')}
              </p>
            </>
          )}
        </div>
      </motion.div>

      {counterMode ? (
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href={`https://wa.me/55${digits(form.phone)}?text=${encodeURIComponent(
              `Olá, ${form.name.trim().split(' ')[0]}! Registramos seu pedido ${code}:\n\n` +
                `${product.name}\n${measures} · ${units}\n\n` +
                'Em breve enviamos o orçamento por aqui.',
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
          >
            <MessageCircle size={16} />
            Mandar resumo ao cliente
          </a>
          <a
            href={quoteLink()}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-medium ring-1 ring-black/10 transition hover:ring-zinc-950"
          >
            Montar orçamento com Pix
            <ArrowRight size={15} />
          </a>
        </div>
      ) : (
      <motion.ol
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.7 }}
        className="mt-12 border-t border-zinc-200"
      >
        {[
          ['Agora', 'Toque em enviar na conversa aberta no WhatsApp.'],
          ...(references.length > 0 || quick
            ? [
                [
                  'Fotos',
                  quick
                    ? 'Anexe a foto do local na mesma conversa. É com ela que a equipe te responde.'
                    : 'Anexe as imagens de referência na mesma conversa.',
                ],
              ]
            : []),
          ['Depois', `Nossa equipe responde pelo WhatsApp ${form.phone}, confirma as medidas e envia o orçamento final.`],
        ].map(([when, what], index) => (
          <li
            key={when}
            className="flex gap-6 border-b border-zinc-200 py-4 text-sm"
          >
            <span
              className={`w-20 shrink-0 ${index === 0 ? 'font-medium text-zinc-950' : 'text-zinc-400'}`}
            >
              {when}
            </span>
            <span className="text-zinc-600">{what}</span>
          </li>
        ))}
      </motion.ol>
      )}

      {protocol && !counterMode && (
        <p className="mt-8 text-sm text-zinc-500">
          O WhatsApp não abriu?{' '}
          <a
            href={whatsappLink(buildRequestMessage())}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-zinc-950 underline underline-offset-4"
          >
            Abrir a mensagem novamente
          </a>
        </p>
      )}

      <button
        type="button"
        onClick={onClose}
        className="group mt-12 inline-flex items-center gap-3 text-sm font-medium"
      >
        <ArrowLeft
          size={16}
          className="transition-transform duration-500 group-hover:-translate-x-1"
        />
        {counterMode ? 'Novo atendimento' : 'Voltar ao catálogo'}
      </button>
    </div>
  )

  const content = protocol
    ? confirmation
    : quick
      ? quickStep
      : [configStep, contactStep, reviewStep][step]

  const progress = protocol ? 1 : quick ? 0.5 : (step + 1) / steps.length

  return (
    <motion.div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Configurar ${product.name}`}
      initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
      animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
      transition={{ duration: 0.9, ease }}
      className="fixed inset-0 z-[60] overflow-y-auto overflow-x-clip bg-[#f5f5f3] text-zinc-950 lg:overflow-hidden"
    >
      <div className="flex min-h-full flex-col lg:h-full">
        {/* Barra superior */}
        <header className="sticky top-0 z-20 shrink-0 border-b border-black/5 bg-[#f5f5f3]/90 backdrop-blur-xl lg:static">
          <div className="flex h-16 items-center justify-between px-6 lg:px-8">
            <span className="flex items-center gap-3 text-base font-semibold tracking-[-0.03em]">
              <BrandMark />
              {counterMode && (
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-medium tracking-normal text-amber-900">
                  Modo balcão
                </span>
              )}
            </span>

            {quick && !protocol && (
              <p className="hidden text-xs font-medium md:block">
                Pedido rápido
              </p>
            )}

            <ol
              className={`hidden items-center gap-8 ${quick && !protocol ? '' : 'md:flex'}`}
            >
              {steps.map((label, index) => {
                const done = protocol !== null || index < step
                const active = protocol === null && index === step

                return (
                  <li
                    key={label}
                    className={`flex items-center gap-2.5 text-xs font-medium transition-colors duration-500 ${
                      active || done ? 'text-zinc-950' : 'text-zinc-400'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] transition-all duration-500 ${
                        active
                          ? 'bg-zinc-950 text-white'
                          : done
                            ? 'bg-zinc-950/10'
                            : 'ring-1 ring-zinc-300'
                      }`}
                    >
                      {done ? <Check size={12} /> : pad(index + 1)}
                    </span>
                    {label}
                  </li>
                )
              })}
            </ol>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar e voltar ao catálogo"
              className="group flex items-center gap-3 text-sm text-zinc-500 transition-colors hover:text-zinc-950"
            >
              <span className="hidden sm:inline">Fechar</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white ring-1 ring-black/5 transition-transform duration-500 group-hover:rotate-90">
                <X size={16} />
              </span>
            </button>
          </div>

          <div className="h-px bg-black/5">
            <motion.div
              className="h-full origin-left bg-zinc-950"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: progress }}
              transition={{ duration: 0.8, ease }}
            />
          </div>
        </header>

        <div className="grid flex-1 lg:min-h-0 lg:grid-cols-12 lg:grid-rows-1">
          {/* Produto sempre presente */}
          <aside
            className={`p-4 lg:col-span-5 lg:h-full lg:p-6 lg:pr-0 ${
              protocol || step === 2 ? 'max-lg:hidden' : ''
            }`}
          >
            <div className="relative isolate flex flex-col overflow-hidden rounded-[2rem] bg-zinc-900 text-white lg:h-full">
              {/* a própria foto, desfocada, preenche o painel sem cortar o produto */}
              <img
                src={product.image}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 -z-10 h-full w-full scale-125 object-cover opacity-70 blur-3xl"
              />

              <div className="flex h-56 min-h-0 flex-none items-center justify-center p-3 sm:h-72 lg:h-auto lg:flex-1 lg:p-5">
                <motion.img
                  src={product.image}
                  alt={product.name}
                  initial={{ scale: 1.08, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 1.4, ease }}
                  className="max-h-full max-w-full rounded-[1.5rem] object-contain shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)]"
                />
              </div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.5, ease }}
                className="mx-3 mb-3 shrink-0 rounded-[1.25rem] bg-black/25 px-5 py-4 ring-1 ring-white/15 backdrop-blur-xl lg:mx-5 lg:mb-5"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-xl font-semibold tracking-[-0.03em]">
                    {product.name}
                  </h2>
                  <p className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
                    Seu projeto
                  </p>
                </div>

                <dl className="mt-3 hidden grid-cols-4 gap-4 border-t border-white/15 pt-3 lg:grid">
                  {summary.map((item) => (
                    <div key={item.label} className="min-w-0">
                      <dt className="text-[10px] uppercase tracking-[0.15em] text-white/50">
                        {item.label}
                      </dt>
                      <motion.dd
                        key={item.value}
                        initial={{ opacity: 0.3, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="mt-0.5 truncate text-xs font-medium"
                        title={item.value}
                      >
                        {item.value}
                      </motion.dd>
                    </div>
                  ))}
                </dl>
              </motion.div>
            </div>
          </aside>

          {/* Etapas */}
          <section
            ref={panelRef}
            className="flex flex-col lg:col-span-7 lg:h-full lg:overflow-y-auto"
          >
            <div className="mx-auto w-full max-w-2xl flex-1 px-6 pb-16 pt-10 lg:px-12 lg:pt-16">
              <AnimatePresence mode="wait">
                <motion.div
                  key={protocol ? 'done' : quick ? 'quick' : step}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.5, ease }}
                >
                  {content}
                </motion.div>
              </AnimatePresence>
            </div>

            {!protocol && (
              <footer className="sticky bottom-0 z-10 border-t border-black/5 bg-[#f5f5f3]/90 backdrop-blur-xl">
                <div className="relative mx-auto flex w-full max-w-2xl items-center justify-between gap-4 px-6 py-4 lg:px-12">
                  <button
                    type="button"
                    onClick={() => (step === 0 ? onClose() : goTo(step - 1))}
                    className="group inline-flex items-center gap-2 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-950"
                  >
                    <ArrowLeft
                      size={16}
                      className="transition-transform duration-500 group-hover:-translate-x-1"
                    />
                    {step === 0 ? 'Catálogo' : 'Voltar'}
                  </button>

                  <AnimatePresence>
                    {attempted && hasMissing && (
                      <motion.p
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        role="alert"
                        // no celular não cabe entre os botões: vira uma faixa acima do rodapé
                        className="text-center text-xs leading-4 text-red-600 max-sm:absolute max-sm:inset-x-0 max-sm:bottom-full max-sm:border-t max-sm:border-red-100 max-sm:bg-red-50 max-sm:py-2"
                      >
                        Revise os campos destacados.
                      </motion.p>
                    )}
                  </AnimatePresence>

                  {quick && (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="group inline-flex items-center gap-3 rounded-full bg-zinc-950 py-2 pl-6 pr-2 text-sm font-medium text-white transition-colors duration-300 hover:bg-zinc-800"
                    >
                      Enviar pelo WhatsApp
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-zinc-950 transition-transform duration-500 group-hover:translate-x-1">
                        <ArrowRight size={15} />
                      </span>
                    </button>
                  )}

                  {!quick && step < 2 && (
                    <button
                      type="button"
                      onClick={handleContinue}
                      className="group inline-flex items-center gap-3 rounded-full bg-zinc-950 py-2 pl-6 pr-2 text-sm font-medium text-white transition-colors duration-300 hover:bg-zinc-800"
                    >
                      Continuar
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-zinc-950 transition-transform duration-500 group-hover:translate-x-1">
                        <ArrowRight size={15} />
                      </span>
                    </button>
                  )}
                </div>
              </footer>
            )}
          </section>
        </div>
      </div>
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/* Peças de interface                                                 */
/* ------------------------------------------------------------------ */

function StepIntro({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string
  title: string
  text: string
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-400">
        {eyebrow}
      </p>
      <h3 className="mt-4 text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-5xl">
        {title}
      </h3>
      <p className="mt-5 max-w-md text-base leading-7 text-zinc-500">
        {text}
      </p>
    </div>
  )
}

function Block({
  number,
  title,
  text,
  children,
}: {
  number: string
  title: string
  text: string
  children: ReactNode
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease }}
      className="mt-16 border-t border-zinc-200 pt-8"
    >
      <div className="mb-8 flex items-baseline gap-4">
        <span className="text-xs tabular-nums text-zinc-400">{number}</span>
        <div>
          <h4 className="text-lg font-semibold tracking-[-0.02em]">{title}</h4>
          <p className="mt-1 text-sm text-zinc-500">{text}</p>
        </div>
      </div>
      {children}
    </motion.section>
  )
}

function FieldLabel({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <p
      className={`text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500 ${className}`}
    >
      {children}
    </p>
  )
}

function MeasureInput({
  label,
  value,
  placeholder,
  invalid,
  onChange,
}: {
  label: string
  value: string
  placeholder: string
  invalid: boolean
  onChange: (value: string) => void
}) {
  return (
    <label className="block">
      <FieldLabel>{label}</FieldLabel>
      <div className="relative mt-2">
        <input
          value={value}
          onChange={(event) => onChange(digits(event.target.value).slice(0, 5))}
          placeholder={placeholder}
          inputMode="numeric"
          aria-invalid={invalid}
          className={`w-full border-b bg-transparent pb-2 pr-10 text-4xl font-light tracking-[-0.03em] tabular-nums outline-none transition-colors duration-300 placeholder:text-zinc-300 ${
            invalid
              ? 'border-red-500 placeholder:text-red-300'
              : 'border-zinc-300 focus:border-zinc-950'
          }`}
        />
        <span className="absolute bottom-3 right-0 text-sm text-zinc-400">
          mm
        </span>
      </div>
      {/* quem digita "180" quase sempre pensou em centímetros */}
      <span
        className={`mt-2 block min-h-4 text-xs ${
          value && Number(value) < 300 ? 'text-amber-700' : 'text-zinc-400'
        }`}
      >
        {value &&
          (Number(value) < 300
            ? `Em milímetros: ${(Number(value) / 100).toLocaleString('pt-BR')} m = ${(Number(value) * 10).toLocaleString('pt-BR')} mm`
            : `= ${(Number(value) / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} m`)}
      </span>
    </label>
  )
}

function LineInput({
  id,
  value,
  placeholder,
  invalid = false,
  type = 'text',
  inputMode,
  autoComplete,
  onChange,
}: {
  id?: string
  value: string
  placeholder: string
  invalid?: boolean
  type?: string
  inputMode?: 'text' | 'tel' | 'email' | 'numeric'
  autoComplete?: string
  onChange: (value: string) => void
}) {
  return (
    <input
      id={id}
      value={value}
      type={type}
      inputMode={inputMode}
      autoComplete={autoComplete}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      aria-invalid={invalid}
      className={`mt-2 w-full border-b bg-transparent pb-3 text-2xl font-light tracking-[-0.02em] outline-none transition-colors duration-300 placeholder:text-zinc-300 ${
        invalid
          ? 'border-red-500 placeholder:text-red-300'
          : 'border-zinc-300 focus:border-zinc-950'
      }`}
    />
  )
}

function StepperButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100 transition-all duration-300 hover:bg-zinc-950 hover:text-white active:scale-90 disabled:pointer-events-none disabled:opacity-30"
    >
      {children}
    </button>
  )
}

// escolha única entre opções curtas, em pílulas de um toque
function PillGroup({
  options,
  value,
  invalid,
  onChange,
}: {
  options: string[]
  value: string
  invalid: boolean
  onChange: (value: string) => void
}) {
  return (
    <div
      aria-invalid={invalid}
      className={`mt-3 flex flex-wrap gap-2 rounded-2xl ${
        invalid ? 'ring-2 ring-red-500 ring-offset-4 ring-offset-[#f5f5f3]' : ''
      }`}
    >
      {options.map((option) => {
        const active = value === option

        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            aria-pressed={active}
            className={`rounded-full px-4 py-2.5 text-sm ring-1 transition-all duration-300 ${
              active
                ? 'bg-zinc-950 text-white ring-zinc-950'
                : 'bg-white text-zinc-600 ring-black/5 hover:ring-black/20'
            }`}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}

// opção única definida pelo produto: exibida, mas não editável
function FixedOption({ value }: { value: string }) {
  return (
    <p className="mt-3 flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm ring-1 ring-black/5">
      <span className="font-medium">{value}</span>
      <span className="text-xs text-zinc-400">padrão deste produto</span>
    </p>
  )
}

// prévia das fotos: ficam só no navegador; o cliente as anexa no WhatsApp
function PhotoPicker({
  references,
  onAdd,
  onRemove,
}: {
  references: Reference[]
  onAdd: (event: ChangeEvent<HTMLInputElement>) => void
  onRemove: (url: string) => void
}) {
  return (
    <div className="mt-3 grid grid-cols-3 gap-3">
      {references.map((reference) => (
        <motion.div
          key={reference.url}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="group relative aspect-square overflow-hidden rounded-2xl bg-zinc-200"
        >
          <img
            src={reference.url}
            alt={reference.name}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={() => onRemove(reference.url)}
            aria-label={`Remover ${reference.name}`}
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-zinc-950 opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100 max-lg:opacity-100"
          >
            <X size={14} />
          </button>
        </motion.div>
      ))}

      {references.length < MAX_REFERENCES && (
        <label
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-zinc-300 bg-white/60 p-4 text-center text-zinc-500 transition-colors hover:border-zinc-950 hover:text-zinc-950 ${
            references.length === 0 ? 'col-span-3 py-10' : 'aspect-square'
          }`}
        >
          <ImagePlus size={22} strokeWidth={1.5} />
          <span className="text-sm font-medium">Adicionar foto</span>
          {references.length === 0 && (
            <span className="text-xs text-zinc-400">
              Até {MAX_REFERENCES} fotos · você envia no WhatsApp
            </span>
          )}
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={onAdd}
            className="sr-only"
          />
        </label>
      )}
    </div>
  )
}

// Guia ilustrado: onde passar a trena. Esquadria se mede no vão, em três
// pontos, e vale a menor medida; o box, de parede a parede.
function MeasureGuide({
  accent,
  onQuick,
}: {
  accent: string
  onQuick?: () => void
}) {
  const box = accent === 'bathroom'

  const tips = box
    ? [
        'Largura: de parede a parede, no piso e na altura do registro. Use a menor.',
        'Altura: do piso até onde o box deve terminar (o comum é 1.900 mm).',
        'Anote em milímetros: 1,20 m = 1.200 mm.',
      ]
    : [
        'Largura: meça o vão em cima, no meio e embaixo. Use a menor.',
        'Altura: meça na esquerda, no meio e na direita. Use a menor.',
        'Meça o vão da parede, sem batente ou acabamento. Em milímetros: 1,20 m = 1.200 mm.',
      ]

  const arrow = '#18181b'

  return (
    <div className="mb-8 grid gap-6 rounded-[1.5rem] bg-white p-5 ring-1 ring-black/5 sm:grid-cols-[150px_1fr] sm:items-center">
      <svg
        viewBox="0 0 150 130"
        className="mx-auto w-full max-w-[170px]"
        role="img"
        aria-label="Onde medir a largura e a altura do vão"
      >
        <rect x="30" y="15" width="90" height="95" fill="#eef3f4" stroke="#a1a1aa" strokeWidth="2" />
        {[30, 62, 95].map((y) => (
          <g key={y}>
            <line x1="36" x2="114" y1={y} y2={y} stroke={arrow} strokeWidth="1.5" />
            <path d={`M36 ${y} l5 -3 v6 z M114 ${y} l-5 -3 v6 z`} fill={arrow} />
          </g>
        ))}
        {[45, 75, 105].map((x) => (
          <line key={x} x1={x} x2={x} y1="21" y2="104" stroke="#a1a1aa" strokeWidth="1" strokeDasharray="3 3" />
        ))}
        <text x="75" y="126" textAnchor="middle" className="fill-zinc-500 text-[10px]">
          3 medidas · vale a menor
        </text>
      </svg>

      <div>
        <ol className="space-y-2.5 text-sm leading-6 text-zinc-600">
          {tips.map((tip, index) => (
            <li key={tip} className="flex gap-3">
              <span className="text-xs tabular-nums text-zinc-400">
                {pad(index + 1)}
              </span>
              <span>{tip}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-xs text-zinc-400">
          Não precisa ser exato: a equipe confere antes do orçamento final.
          {onQuick && (
            <>
              {' '}
              <button
                type="button"
                onClick={onQuick}
                className="font-medium text-zinc-950 underline underline-offset-4"
              >
                Sem trena? Mande só uma foto.
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  )
}

function EditButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 text-xs font-medium text-zinc-400 underline-offset-4 transition-colors hover:text-zinc-950 hover:underline"
    >
      Editar
    </button>
  )
}

function ReviewRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-6 py-4 text-sm">
      <dt className="shrink-0 text-zinc-400">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  )
}

// Planta esquemática: desenha o vão na proporção das medidas digitadas.
function DimensionPreview({
  width,
  height,
  split,
}: {
  width: number
  height: number
  split: boolean
}) {
  const empty = !width || !height
  const ratio = Math.min(3, Math.max(0.33, empty ? 1.4 : width / height))

  const box = 150
  const w = ratio >= 1 ? box : box * ratio
  const h = ratio >= 1 ? box / ratio : box
  const x = 20 + (box - w) / 2
  const y = 20 + (box - h) / 2

  const spring = { type: 'spring', stiffness: 160, damping: 22 } as const

  return (
    <div className="mx-auto w-full max-w-[240px] rounded-[1.5rem] bg-white p-4 ring-1 ring-black/5">
      <svg
        viewBox="0 0 232 210"
        className={`w-full transition-opacity duration-500 ${empty ? 'opacity-40' : ''}`}
        aria-hidden="true"
      >
        <motion.rect
          initial={false}
          animate={{ attrX: x, attrY: y, width: w, height: h }}
          transition={spring}
          fill="#eef3f4"
          stroke="#18181b"
          strokeWidth={5}
        />

        {split && (
          <motion.line
            animate={{ x1: x + w / 2, x2: x + w / 2, y1: y, y2: y + h }}
            transition={spring}
            stroke="#18181b"
            strokeWidth={3}
          />
        )}

        {/* cota horizontal */}
        <motion.line
          animate={{ x1: x, x2: x + w, y1: y + h + 14, y2: y + h + 14 }}
          transition={spring}
          stroke="#a1a1aa"
          strokeWidth={1}
        />
        <motion.text
          initial={false}
          animate={{ attrX: x + w / 2, attrY: y + h + 30 }}
          transition={spring}
          textAnchor="middle"
          className="fill-zinc-500 text-[11px]"
        >
          {empty ? 'L' : width.toLocaleString('pt-BR')}
        </motion.text>

        {/* cota vertical */}
        <motion.line
          animate={{ x1: x + w + 14, x2: x + w + 14, y1: y, y2: y + h }}
          transition={spring}
          stroke="#a1a1aa"
          strokeWidth={1}
        />
        <motion.text
          initial={false}
          animate={{ attrX: x + w + 20, attrY: y + h / 2 + 4 }}
          transition={spring}
          className="fill-zinc-500 text-[11px]"
        >
          {empty ? 'A' : height.toLocaleString('pt-BR')}
        </motion.text>
      </svg>
    </div>
  )
}
