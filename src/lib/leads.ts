// Registra cada solicitação numa planilha do Google (via Apps Script, veja
// apps-script/leads.gs). Sem webhook configurado, não faz nada.
//
// O registro acontece quando o cliente clica em "Enviar pelo WhatsApp": indica
// intenção de enviar, não a confirmação de que a mensagem saiu do WhatsApp.

import { client, leadsWebhook } from '../clients'

export type LeadRow = Record<string, string | number>

export function recordLead(row: LeadRow) {
  if (!leadsWebhook) return

  // text/plain + no-cors evita o preflight, que o Apps Script não responde
  fetch(leadsWebhook, {
    method: 'POST',
    mode: 'no-cors',
    keepalive: true,
    body: JSON.stringify({ Empresa: client.slug, ...row }),
  }).catch(() => {
    // falha no registro não pode atrapalhar o envio pelo WhatsApp
  })
}
