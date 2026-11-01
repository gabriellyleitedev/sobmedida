// Registra cada solicitação numa planilha do Google (via Apps Script, veja
// apps-script/leads.gs). Sem webhook configurado, não faz nada.
//
// O registro acontece quando o cliente clica em "Enviar pelo WhatsApp": indica
// intenção de enviar, não a confirmação de que a mensagem saiu do WhatsApp.

import { brandName, client, leadsWebhook } from '../clients'
import { counterMode, leadOrigin } from './session'

export type LeadRow = Record<string, string | number>

function send(row: LeadRow) {
  if (!leadsWebhook) return

  // text/plain + no-cors evita o preflight, que o Apps Script não responde
  fetch(leadsWebhook, {
    method: 'POST',
    mode: 'no-cors',
    keepalive: true,
    body: JSON.stringify({ Empresa: brandName, ...row }),
  }).catch(() => {
    // falha no registro não pode atrapalhar o envio pelo WhatsApp
  })
}

export function recordLead(row: LeadRow) {
  send(row)
}

// Uma linha na aba "Visitas" por abertura do link (uma por sessão do
// navegador), para saber quais empresas abriram a demonstração. Testes em
// localhost não entram.
export function recordVisit() {
  // a equipe usando o link no balcão não conta como visita de cliente
  if (location.hostname === 'localhost' || counterMode) return

  const key = `visita:${client.slug}`
  try {
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, '1')
  } catch {
    // sem sessionStorage, registra mesmo assim
  }

  send({
    Aba: 'Visitas',
    Dispositivo: matchMedia('(max-width: 768px)').matches ? 'Celular' : 'Computador',
    Origem: leadOrigin,
  })
}
