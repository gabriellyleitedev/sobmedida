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
const SHEETS = [SHEET_NAME, 'Visitas', APPROVALS]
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
      result[safe(key).slice(0, 60)] = typeof value === 'number' ? value : safe(value)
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
