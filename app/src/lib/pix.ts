// Pix copia e cola (BR Code estático, padrão EMV do Banco Central). O mesmo
// texto vira o QR code. Chave, nome e cidade vêm só da configuração do
// cliente; do link do orçamento vem apenas o valor e o código do pedido.

export type PixReceiver = { key: string; name: string; city: string }

const encoder = new TextEncoder()

// campo EMV: id + tamanho com 2 dígitos + conteúdo
function field(id: string, value: string) {
  const size = encoder.encode(value).length
  if (size > 99) throw new Error(`Campo ${id} do Pix grande demais`)
  return `${id}${String(size).padStart(2, '0')}${value}`
}

// maiúsculas, sem acentos e só com caracteres aceitos por qualquer banco
function normalize(text: string, max: number) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9 .-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim()
}

// identificador da transação: só letras e números, até 25; sem ele, ***
export function pixTxid(code: string) {
  const txid = code.replace(/[^A-Za-z0-9]/g, '').slice(0, 25)
  return txid || '***'
}

// CRC16-CCITT-FALSE (polinômio 0x1021, início 0xFFFF), exigido no campo 63
export function crc16(payload: string) {
  let crc = 0xffff
  for (const byte of encoder.encode(payload)) {
    crc ^= byte << 8
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

export function pixPayload(
  receiver: PixReceiver,
  amount: number,
  code: string,
) {
  const value = Number.isFinite(amount) && amount > 0 ? amount.toFixed(2) : ''

  const payload =
    field('00', '01') +
    field('26', field('00', 'br.gov.bcb.pix') + field('01', receiver.key.trim())) +
    field('52', '0000') +
    field('53', '986') +
    (value ? field('54', value) : '') +
    field('58', 'BR') +
    field('59', normalize(receiver.name, 25) || 'RECEBEDOR') +
    field('60', normalize(receiver.city, 15) || 'BRASIL') +
    field('62', field('05', pixTxid(code))) +
    '6304'

  return payload + crc16(payload)
}
