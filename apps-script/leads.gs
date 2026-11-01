// Recebe os registros do site e grava uma linha por evento: solicitações na
// aba "Orçamentos", aberturas do link na aba "Visitas" e orçamentos aprovados
// pelo cliente na aba "Aprovações" (o site manda o campo "Aba"). Abas e
// colunas novas são criadas automaticamente.
//
// A URL deste script fica pública no site, então tudo o que chega é tratado
// como vindo de qualquer pessoa: só essas três abas existem, os campos têm
// tamanho limitado, nada vira fórmula na planilha e os e-mails têm teto diário.
//
// Como publicar: veja a seção "Registro de orçamentos" no README.

const SHEET_NAME = 'Orçamentos'
const APPROVALS = 'Aprovações'
const SENT = 'Enviados'
const SHEETS = [SHEET_NAME, 'Visitas', APPROVALS, SENT]
const MAX_FIELDS = 40
const MAX_LENGTH = 500
const MAX_EMAILS_PER_DAY = 40

function doPost(e) {
  let data
  try {
    data = JSON.parse(e.postData.contents)
  } catch (error) {
    return ContentService.createTextOutput('invalid')
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return ContentService.createTextOutput('invalid')
  }

  const sheetName = SHEETS.includes(data.Aba) ? data.Aba : SHEET_NAME
  delete data.Aba
  data = clean(data)

  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet()
  const sheet =
    spreadsheet.getSheetByName(sheetName) || spreadsheet.insertSheet(sheetName)

  const lock = LockService.getScriptLock()
  lock.waitLock(10000)

  try {
    let headers =
      sheet.getLastRow() > 0
        ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
        : ['Recebido em']

    const missing = Object.keys(data).filter((key) => !headers.includes(key))

    if (missing.length > 0 || sheet.getLastRow() === 0) {
      headers = headers.concat(missing)
      sheet.getRange(1, 1, 1, headers.length).setValues([headers])
      sheet.setFrozenRows(1)
    }

    const row = headers.map((header) =>
      header === 'Recebido em' ? new Date() : (data[header] ?? ''),
    )

    sheet.appendRow(row)
    notify(sheetName, data)
  } finally {
    lock.releaseLock()
  }

  return ContentService.createTextOutput('ok')
}

// texto curto e nunca fórmula: "=", "+", "-" e "@" no começo ganham um
// apóstrofo, que a planilha esconde e trata como texto
function safe(value) {
  const text = String(value ?? '').slice(0, MAX_LENGTH)
  return /^[=+\-@]/.test(text) ? `'${text}` : text
}

function clean(data) {
  const result = {}
  Object.keys(data)
    .slice(0, MAX_FIELDS)
    .forEach((key) => {
      const value = data[key]
      const name = safe(key).slice(0, 60)
      // o link do orçamento carrega os itens e pode passar de 500 caracteres
      result[name] =
        typeof value === 'number'
          ? value
          : name === 'Link' && /^https:\/\//.test(String(value))
            ? String(value).slice(0, 3000)
            : safe(value)
    })
  return result
}

// Avisa por e-mail (para a conta dona da planilha): todo orçamento enviado,
// toda aprovação e a primeira visita de cada empresa no dia, para não lotar a
// caixa de entrada.
function notify(sheetName, data) {
  const now = new Date()
  const dia = Utilities.formatDate(now, 'America/Sao_Paulo', 'yyyy-MM-dd')
  const hora = Utilities.formatDate(now, 'America/Sao_Paulo', 'HH:mm')
  const empresa = String(data.Empresa || 'sem empresa').replace(/^'/, '')
  const link = SpreadsheetApp.getActiveSpreadsheet().getUrl()
  const props = PropertiesService.getScriptProperties()

  // quem envia o orçamento é a própria equipe: não precisa de aviso
  if (sheetName === SENT) return

  if (sheetName === 'Visitas') {
    const key = `aviso:${empresa}:${dia}`
    if (props.getProperty(key)) return
    props.setProperty(key, '1')
  }

  // teto diário: se alguém usar a URL para mandar lixo, a caixa não lota
  const countKey = `emails:${dia}`
  const sent = Number(props.getProperty(countKey) || 0)
  if (sent >= MAX_EMAILS_PER_DAY) return
  props.setProperty(countKey, String(sent + 1))

  const to = Session.getEffectiveUser().getEmail()

  if (sheetName === SHEET_NAME) {
    // o assunto já diz o que fazer: incompleto pede contato ativo
    const tipo = String(data.Tipo || '').replace(/^'/, '')
    const assunto =
      {
        Incompleto: `Pedido incompleto (chame no WhatsApp): ${data.Nome || ''}`,
        Rápido: `Pedido rápido, com foto: ${data.Nome || ''}`,
        Balcão: `Pedido de balcão (${data.Atendente || ''}): ${data.Nome || ''}`,
      }[tipo] || `Orçamento enviado: ${empresa}`
    MailApp.sendEmail(
      to,
      `${assunto} (${hora})`,
      `${tipo === 'Incompleto' ? 'Alguém começou um pedido e parou antes de enviar' : 'Alguém fez um pedido'} pelo link de ${empresa}.\n\n` +
        Object.keys(data).map((key) => `${key}: ${data[key]}`).join('\n') +
        `\n\nPlanilha: ${link}`,
    )
    return
  }

  if (sheetName === APPROVALS) {
    MailApp.sendEmail(
      to,
      `Orçamento aprovado: ${empresa} ${data['Código'] || ''} (${hora})`,
      `O cliente aprovou o orçamento e foi para o pagamento do sinal.\n` +
        `Confira o comprovante no WhatsApp antes de começar a produção.\n\n` +
        Object.keys(data).map((key) => `${key}: ${data[key]}`).join('\n') +
        `\n\nPlanilha: ${link}`,
    )
    return
  }

  MailApp.sendEmail(
    to,
    `${empresa} abriu a demo agora (${hora})`,
    `O link de ${empresa} foi aberto às ${hora} (${data.Dispositivo || ''}).\n` +
      `Boa hora para mandar mensagem e continuar a conversa.\n\nPlanilha: ${link}`,
  )
}

/* ------------------------------------------------------------------ */
/* Rotinas automáticas (rode instalarGatilhos() uma vez no editor)     */
/* ------------------------------------------------------------------ */

const TZ = 'America/Sao_Paulo'
const DAY = 24 * 60 * 60 * 1000

// Liga o lembrete diário (8h) e o resumo do mês (dia 1, 8h). Rodar de novo
// não duplica: os gatilhos antigos dessas funções são removidos antes.
function instalarGatilhos() {
  ScriptApp.getProjectTriggers()
    .filter((t) => ['lembretesDiarios', 'resumoMensal'].includes(t.getHandlerFunction()))
    .forEach((t) => ScriptApp.deleteTrigger(t))
  ScriptApp.newTrigger('lembretesDiarios').timeBased().everyDays(1).atHour(8).inTimezone(TZ).create()
  ScriptApp.newTrigger('resumoMensal').timeBased().onMonthDay(1).atHour(8).inTimezone(TZ).create()
}

// linhas de uma aba como objetos { coluna: valor }, com o número da linha
function rowsOf(name) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name)
  if (!sheet || sheet.getLastRow() < 2) return { sheet, headers: [], rows: [] }
  const values = sheet.getDataRange().getValues()
  const headers = values[0]
  const rows = values.slice(1).map((line, index) => {
    const row = { _line: index + 2 }
    headers.forEach((header, column) => (row[header] = line[column]))
    return row
  })
  return { sheet, headers, rows }
}

const plain = (value) => String(value ?? '').replace(/^'/, '').trim()

const money = (value) =>
  'R$ ' +
  Number(value || 0).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

// a validade pode voltar da planilha como data ou como texto AAAA-MM-DD
const isoDate = (value) =>
  value instanceof Date ? Utilities.formatDate(value, TZ, 'yyyy-MM-dd') : plain(value)

// Orçamento sem resposta não pode morrer em silêncio. Toda manhã: quem
// recebeu orçamento há 2 dias (1º lembrete) ou 5 dias (2º, o último) e não
// aprovou entra num e-mail com o lembrete pronto em um toque no WhatsApp.
function lembretesDiarios() {
  const sent = rowsOf(SENT)
  if (!sent.rows.length) return

  const approved = new Set(
    rowsOf(APPROVALS).rows.map((row) => plain(row['Código']) + '|' + plain(row.Cliente)),
  )

  let column = sent.headers.indexOf('Lembretes') + 1
  if (!column) {
    column = sent.headers.length + 1
    sent.sheet.getRange(1, column).setValue('Lembretes')
  }

  const today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd')
  const due = []

  sent.rows.forEach((row) => {
    const at = row['Recebido em']
    if (!(at instanceof Date)) return
    const age = Math.floor((Date.now() - at.getTime()) / DAY)
    const count = Number(row.Lembretes || 0)
    const validade = isoDate(row.Validade)
    if (approved.has(plain(row['Código']) + '|' + plain(row.Cliente))) return
    if (validade && validade < today) return
    if (!((count === 0 && age >= 2) || (count === 1 && age >= 5))) return

    const nome = plain(row.Cliente).split(' ')[0]
    const codigo = plain(row['Código'])
    const texto =
      count === 0
        ? `Oi, ${nome}! Passando para saber se ficou alguma dúvida no orçamento ${codigo}. O link continua aqui: ${plain(row.Link)}`
        : `Oi, ${nome}! Seu orçamento ${codigo} vale até ${validade.split('-').reverse().join('/')}. Quer garantir? É só aprovar pelo link: ${plain(row.Link)}`
    const whats = plain(row.WhatsApp).replace(/\D/g, '')

    due.push(
      `${plain(row.Cliente)} · ${codigo} · ${money(row.Total)} · enviado há ${age} dias` +
        `\n${count === 0 ? '1º lembrete' : 'Último lembrete'}: https://wa.me/${whats}?text=${encodeURIComponent(texto)}`,
    )
    sent.sheet.getRange(row._line, column).setValue(count + 1)
  })

  if (!due.length) return

  MailApp.sendEmail(
    Session.getEffectiveUser().getEmail(),
    `${due.length} orçamento${due.length > 1 ? 's' : ''} sem resposta: lembrete em um toque`,
    'Toque no link de cada cliente: o WhatsApp abre com a mensagem pronta.\n\n' +
      due.join('\n\n') +
      `\n\nPlanilha: ${SpreadsheetApp.getActiveSpreadsheet().getUrl()}`,
  )
}

// Resumo do mês anterior: pedidos por tipo, origem e atendente; orçamentos
// enviados e aprovados. Vai por e-mail e fica guardado na aba "Resumo".
function resumoMensal() {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const end = new Date(now.getFullYear(), now.getMonth(), 1)
  const inMonth = (row) => {
    const at = row['Recebido em']
    return at instanceof Date && at >= start && at < end
  }
  const label = Utilities.formatDate(start, TZ, 'MM/yyyy')

  const orders = rowsOf(SHEET_NAME).rows.filter(inMonth)
  const sent = rowsOf(SENT).rows.filter(inMonth)
  const approved = rowsOf(APPROVALS).rows.filter(inMonth)

  const countBy = (rows, field) => {
    const counts = {}
    rows.forEach((row) => {
      const key = plain(row[field]) || 'Não informado'
      counts[key] = (counts[key] || 0) + 1
    })
    return (
      Object.keys(counts)
        .sort((a, b) => counts[b] - counts[a])
        .map((key) => `  ${key}: ${counts[key]}`)
        .join('\n') || '  —'
    )
  }

  const complete = orders.filter((row) => plain(row.Tipo) !== 'Incompleto')
  const incomplete = orders.length - complete.length
  const sum = (rows) => rows.reduce((total, row) => total + Number(row.Total || 0), 0)
  const rate = sent.length ? Math.round((approved.length / sent.length) * 100) + '%' : '—'

  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet()
  const summary = spreadsheet.getSheetByName('Resumo') || spreadsheet.insertSheet('Resumo')
  if (summary.getLastRow() === 0) {
    summary.appendRow(['Mês', 'Pedidos', 'Incompletos', 'Orçamentos enviados', 'Aprovados', 'Taxa de aprovação', 'Valor aprovado'])
    summary.setFrozenRows(1)
  }
  summary.appendRow([label, complete.length, incomplete, sent.length, approved.length, rate, sum(approved)])

  MailApp.sendEmail(
    Session.getEffectiveUser().getEmail(),
    `Resumo de ${label}: ${complete.length} pedidos, ${approved.length} aprovados`,
    `Pedidos recebidos: ${complete.length} (+ ${incomplete} incompletos)\n\n` +
      `Por tipo:\n${countBy(complete, 'Tipo')}\n\n` +
      `De onde vieram:\n${countBy(complete, 'Origem')}\n\n` +
      `Por atendente (balcão):\n${countBy(complete.filter((row) => plain(row.Atendente)), 'Atendente')}\n\n` +
      `Orçamentos enviados: ${sent.length} · ${money(sum(sent))}\n` +
      `Aprovados: ${approved.length} · ${money(sum(approved))} (${rate})\n\n` +
      `Planilha: ${spreadsheet.getUrl()}`,
  )
}
