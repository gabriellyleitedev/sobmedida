# SobMedida

Página de vendas, demo e orçamento de exemplo do SobMedida para empresas de esquadrias, planejados e cortinas.

## Pastas

- `site-vendas/` página de vendas e demo (HTML estático): `index.html`, `demo.html`, `orcamento.html` e `img/`
- `app/` o produto entregue ao cliente: link de orçamento de cada empresa, orçamento com sinal via Pix, modo balcão (React, Vite)
- `apps-script/leads.gs` script da planilha (pedidos, visitas, aprovações, lembrete diário e resumo do mês)
- `docs/guia-whatsapp-business.md` configuração do WhatsApp Business na empresa

## Rodar

Página de vendas (`http://localhost:5174`):

```
npm install
npm run dev
```

Produto (`http://localhost:5175`):

```
cd app
npm install
npm run dev
```

Copie `app/.env.example` para `app/.env.local` e preencha o WhatsApp padrão e a URL do Apps Script.

## Publicar na Vercel

São dois projetos ligados a este repositório:

- **Página de vendas:** Root Directory `site-vendas`, Framework Other, sem build.
- **Produto:** Root Directory `app`, Framework Vite. Em Environment Variables, cadastre `VITE_WHATSAPP_NUMBER` e `VITE_LEADS_WEBHOOK`.

Cada push na `main` publica os dois.

## Links do produto

- `/<slug>` link de orçamento da empresa
- `/<slug>?balcao` atendente preenche pelo cliente
- `/<slug>?origem=instagram` marca a origem do pedido
- `/<slug>/novo-orcamento` empresa monta o orçamento com sinal via Pix
- `/cortinas-demo` e `/planejados-demo` exemplos dos outros ramos

## Nova empresa

1. Copie `app/src/clients/esquadrias-prime/` para `app/src/clients/<slug>/` e ajuste marca, WhatsApp, produtos, fotos e chave Pix.
2. Inclua a configuração na lista de `app/src/clients/index.ts`.
3. Na conta Google da empresa, crie uma planilha, cole `apps-script/leads.gs` em Extensões > Apps Script e implante como App da Web (executar como: eu; acesso: qualquer pessoa). Coloque a URL `/exec` em `leadsWebhook`.
4. No editor do Apps Script, rode `instalarGatilhos` uma vez.
