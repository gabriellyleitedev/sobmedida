import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { brandLabel, prospectBrands } from './src/clients/brands.ts'

const siteUrl = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'orcamento-esquadrias.vercel.app'}`

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function previewTags(title: string, description: string, image: string, url: string) {
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:image" content="${siteUrl}${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join('\n    ')
}

const defaultDescription =
  'Escolha o produto, informe as medidas e envie o pedido completo pelo WhatsApp.'

// O WhatsApp não roda JavaScript: a prévia do link sai do HTML. Cada empresa
// ganha um <slug>/index.html com título e imagem próprios (public/og/).
function linkPreviews(): Plugin {
  return {
    name: 'link-previews',
    transformIndexHtml(html) {
      return html.replace(
        /<title>.*<\/title>/,
        previewTags('Orçamento sob medida', defaultDescription, '/og/default.jpg', siteUrl),
      )
    },
    closeBundle() {
      const dist = join(import.meta.dirname, 'dist')
      const html = readFileSync(join(dist, 'index.html'), 'utf8')
      const head = /<title>[\s\S]*?<meta name="twitter:card"[^>]*\/>/

      for (const { slug, brand, hero } of prospectBrands) {
        const page = html.replace(
          head,
          previewTags(
            `${brandLabel(brand)} · Orçamento sob medida`,
            hero?.text ?? defaultDescription,
            `/og/${slug}.jpg`,
            `${siteUrl}/${slug}`,
          ),
        )
        mkdirSync(join(dist, slug), { recursive: true })
        writeFileSync(join(dist, slug, 'index.html'), page)
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), linkPreviews()],
})
