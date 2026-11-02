// Escolhe a página pelo caminho: /<slug>/orcamento e /<slug>/novo-orcamento
// abrem o orçamento por link; o resto abre o site. Só vale com o slug de um
// cliente cadastrado (o do cliente padrão é esquadrias-prime).

import { lazy, Suspense } from 'react'
import App from './App.tsx'
import { client } from './clients'

const QuotePage = lazy(() => import('./quote/Quote.tsx'))
const NewQuotePage = lazy(() => import('./quote/NewQuote.tsx'))

const [, slug, page] = location.pathname.toLowerCase().split('/')
const quotePage = slug === client.slug ? page : undefined

export default function Root() {
  if (quotePage !== 'orcamento' && quotePage !== 'novo-orcamento') return <App />

  return (
    <Suspense fallback={<div className="min-h-svh bg-[#f5f5f3]" />}>
      {quotePage === 'orcamento' ? <QuotePage /> : <NewQuotePage />}
    </Suspense>
  )
}
