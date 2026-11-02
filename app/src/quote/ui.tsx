// Peças visuais das páginas de orçamento, no mesmo estilo do configurador.

import type { ReactNode } from 'react'
import { BrandMark } from '../components/BrandMark'

export function Shell({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="min-h-svh overflow-x-clip bg-[#f5f5f3] text-zinc-950">
      <header className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-5 pt-6 sm:px-8 sm:pt-10">
        <p className="text-lg font-semibold tracking-[-0.03em]">
          <BrandMark />
        </p>
        <p className="text-right text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
          {label}
        </p>
      </header>
      <main className="mx-auto max-w-2xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
        {children}
      </main>
    </div>
  )
}

export function FieldLabel({
  children,
  className = '',
  htmlFor,
}: {
  children: ReactNode
  className?: string
  htmlFor?: string
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={`block text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500 ${className}`}
    >
      {children}
    </label>
  )
}

export function LineInput({
  id,
  value,
  placeholder,
  type = 'text',
  inputMode,
  invalid = false,
  small = false,
  onChange,
}: {
  id?: string
  value: string
  placeholder?: string
  type?: string
  inputMode?: 'text' | 'tel' | 'decimal' | 'numeric'
  invalid?: boolean
  small?: boolean
  onChange: (value: string) => void
}) {
  return (
    <input
      id={id}
      value={value}
      type={type}
      inputMode={inputMode}
      placeholder={placeholder}
      aria-invalid={invalid}
      onChange={(event) => onChange(event.target.value)}
      className={`mt-2 w-full min-w-0 border-b bg-transparent pb-2 font-light tracking-[-0.02em] outline-none transition-colors duration-300 placeholder:text-zinc-300 ${
        small ? 'text-lg' : 'text-xl sm:text-2xl'
      } ${
        invalid
          ? 'border-red-500 placeholder:text-red-300'
          : 'border-zinc-300 focus:border-zinc-950'
      }`}
    />
  )
}
