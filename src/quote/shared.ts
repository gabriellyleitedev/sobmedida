// Classes dos botões e cópia de texto das páginas de orçamento.

export const primaryButton =
  'flex w-full items-center justify-center gap-2.5 rounded-full bg-zinc-950 px-6 py-4 text-sm font-medium text-white transition-colors duration-300 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300'

export const secondaryButton =
  'flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3.5 text-sm font-medium text-zinc-950 ring-1 ring-black/10 transition-colors duration-300 hover:bg-zinc-100'

// copia texto; navegadores antigos ou sem permissão usam a seleção
export async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = value
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}
