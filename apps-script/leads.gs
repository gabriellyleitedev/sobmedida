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
  } finally {
    lock.releaseLock()
  }

  return ContentService.createTextOutput('ok')
}
