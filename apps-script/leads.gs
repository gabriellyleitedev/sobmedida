// Recebe os registros do site e grava uma linha por evento: solicitações na
// aba "Orçamentos" e aberturas do link na aba "Visitas" (o site manda o campo
// "Aba"). Abas e colunas novas são criadas automaticamente.
//
// Como publicar: veja a seção "Registro de orçamentos" no README.

const SHEET_NAME = 'Orçamentos'

function doPost(e) {
  const data = JSON.parse(e.postData.contents)
  const sheetName = data.Aba || SHEET_NAME
  delete data.Aba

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

// Avisa por e-mail (para a conta dona da planilha): todo orçamento enviado e
// a primeira visita de cada empresa no dia, para não lotar a caixa de entrada.
function notify(sheetName, data) {
  const empresa = data.Empresa || 'sem empresa'
  const hora = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'HH:mm')
  const link = SpreadsheetApp.getActiveSpreadsheet().getUrl()

  if (sheetName === SHEET_NAME) {
    MailApp.sendEmail(
      Session.getEffectiveUser().getEmail(),
      `Orçamento enviado: ${empresa} (${hora})`,
      `Alguém fez um pedido pelo link de ${empresa}.\n\n` +
        Object.keys(data).map((key) => `${key}: ${data[key]}`).join('\n') +
        `\n\nPlanilha: ${link}`,
    )
    return
  }

  const dia = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd')
  const props = PropertiesService.getScriptProperties()
  const key = `aviso:${empresa}:${dia}`
  if (props.getProperty(key)) return
  props.setProperty(key, '1')

  MailApp.sendEmail(
    Session.getEffectiveUser().getEmail(),
    `${empresa} abriu a demo agora (${hora})`,
    `O link de ${empresa} foi aberto às ${hora} (${data.Dispositivo || ''}).\n` +
      `Boa hora para mandar mensagem e continuar a conversa.\n\nPlanilha: ${link}`,
  )
}
