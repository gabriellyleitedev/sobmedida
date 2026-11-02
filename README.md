# SobMedida

Página de vendas, demo e orçamento de exemplo do SobMedida para empresas de esquadrias, planejados e cortinas.

## Pastas

- `site-vendas/` o site (HTML estático): `index.html`, `demo.html`, `orcamento.html` e `img/`
- `apps-script/leads.gs` script da planilha (pedidos, visitas, aprovações, lembrete diário e resumo do mês)
- `docs/guia-whatsapp-business.md` configuração do WhatsApp Business na empresa

## Rodar

```
npm install
npm run dev
```

Abre em `http://localhost:5174`.

## Publicar na Vercel

Importe este repositório e escolha `site-vendas` como Root Directory (Framework: Other, sem build). Cada push na `main` publica sozinho.
