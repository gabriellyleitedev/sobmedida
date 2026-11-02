// Atalho para quem prefere conversar direto, sem passar pelo configurador.

import { MessageCircle } from 'lucide-react'
import { directMessage, whatsappLink } from '../clients'

export function WhatsAppButton() {
  return (
    <a
      href={whatsappLink(directMessage)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar direto no WhatsApp"
      className="group fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-full bg-zinc-950 py-2 pl-2 pr-2 text-sm font-medium text-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)] transition-colors duration-300 hover:bg-zinc-800 sm:bottom-8 sm:right-8 sm:pr-5"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25d366] text-white">
        <MessageCircle size={19} />
      </span>
      <span className="hidden sm:inline">Falar no WhatsApp</span>
    </a>
  )
}
