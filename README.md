# SobMedida

Link de orçamento para empresas de esquadrias, planejados e cortinas. O cliente escolhe o produto, informa medidas, endereço e fotos, e o pedido chega pronto no WhatsApp da empresa, numa planilha e por e-mail. A empresa responde com um orçamento que o cliente aprova pagando o sinal via Pix.

## Pastas

- `src/` app do link de orçamento (React, Vite, Tailwind)
- `src/clients/` uma pasta por empresa, com catálogo, marca e contato
- `apps-script/leads.gs` script da planilha (pedidos, visitas, aprovações, lembrete diário e resumo do mês)
- `site-vendas/` página de vendas, demo e orçamento de exemplo (HTML estático)
- `docs/guia-whatsapp-business.md` configuração do WhatsApp Business na empresa

## Rodar

```
npm install
npm run dev
```

Copie `.env.example` para `.env.local` e preencha o WhatsApp padrão e a URL do Apps Script.

## Links

- `/<slug>` link de orçamento da empresa
- `/<slug>?balcao` atendente preenche pelo cliente
- `/<slug>?origem=instagram` marca a origem do pedido
- `/<slug>/novo-orcamento` empresa monta o orçamento com sinal via Pix
- `/cortinas-demo` e `/planejados-demo` exemplos dos outros ramos

Sem slug, abre a empresa padrão (`esquadrias-prime`).

## Nova empresa

1. Copie `src/clients/esquadrias-prime/` para `src/clients/<slug>/` e ajuste marca, WhatsApp, produtos, fotos e chave Pix.
2. Inclua a configuração na lista de `src/clients/index.ts`.
3. Na conta Google da empresa, crie uma planilha, cole `apps-script/leads.gs` em Extensões > Apps Script e implante como App da Web (acesso: qualquer pessoa). Coloque a URL `/exec` em `leadsWebhook`.
4. No editor do Apps Script, rode `instalarGatilhos` uma vez.

## Página de vendas

`bash site-vendas/publicar.sh` monta a pasta de publicação em `~/Documents/vao-site-dist`.
