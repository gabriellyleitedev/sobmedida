# Orçamento digital para esquadrias — demo

## O que é

Uma experiência digital para empresas de esquadrias que transforma o pedido de
orçamento do cliente em um processo visual, organizado e estruturado.

Não é um "site bonito". É uma **ferramenta de entrada de orçamento**: o
cliente monta o pedido sozinho e a empresa recebe tudo pronto para vender.

## A dor

Hoje, para pedir um orçamento, o cliente geralmente precisa:

> mandar mensagem → explicar o que quer → responder perguntas → mandar
> medidas → mandar foto → esperar → responder mais perguntas

Isso é ruim para os dois lados:

- **Cliente:** fricção, idas e vindas, demora.
- **Empresa:** pedido desorganizado, tempo do vendedor perdido e oportunidades
  que esfriam no caminho.

A solução organiza o pedido **antes** de ele chegar no vendedor.

## O que vendemos

Não vendemos código. Vendemos uma **experiência de orçamento digital
personalizada para a empresa**:

> cliente entra no site → escolhe o produto → configura → informa medidas →
> deixa contato → envia a solicitação → empresa recebe tudo organizado

## Por que pagariam

Porque reduz a fricção para o cliente pedir orçamento e entrega uma
solicitação muito mais estruturada para a empresa comercializar.

Se isso economiza tempo do vendedor e/ou aumenta a conversão de contatos em
orçamentos, tem valor financeiro. **Essa é a hipótese que o demo testa.**

## O demo

```
Catálogo
  ↓
Produto
  ↓
Configuração   (medidas, quantidade, material, cor, vidro, tipo de obra,
                instalação, prazo, fotos de referência, observações)
  ↓
Dados          (nome, WhatsApp, e-mail, endereço da obra com busca por CEP)
  ↓
Revisão
  ↓
Enviar pelo WhatsApp
  ↓
Empresa recebe uma solicitação estruturada no WhatsApp
```

Ao enviar, o WhatsApp abre com a mensagem pronta, por exemplo:

```
*Nova solicitação de orçamento — EP-4K2QZ*

*Produto:* Janela de correr (Janelas)
*Dimensões:* 1.200 × 1.000 mm
*Quantidade:* 02 unidades
*Material:* Alumínio
*Cor:* Preto
*Vidro:* Temperado
*Tipo de obra:* Reforma
*Instalação:* Com instalação
*Prazo:* Até 30 dias
*Endereço da obra:* Avenida Paulista, 450 · Bela Vista · São Paulo - SP · CEP 01310-100

*Contato*
Nome: Maria Souza
WhatsApp: (19) 99999-0000
```

A solicitação só chega à empresa quando o cliente toca em enviar no WhatsApp; a
tela final orienta isso. As fotos de referência são apenas uma prévia local: o
link do WhatsApp não consegue anexá-las, então o site pede que o cliente as
envie na conversa.

Também há um botão flutuante "Falar no WhatsApp" para quem prefere conversar
sem passar pelo configurador.

## Rodando localmente

```bash
npm install
npm run dev
```

## Um deploy, vários clientes

Cada empresa é uma pasta em `src/clients/` com a configuração e as fotos. O
primeiro trecho do link escolhe o cliente:

```
seusite.vercel.app/                    → cliente padrão (Esquadrias Prime)
seusite.vercel.app/vidracaria-silva    → cliente "vidracaria-silva"
```

Link desconhecido abre o cliente padrão. O `vercel.json` faz esses caminhos
funcionarem na Vercel.

### Novo cliente

1. Copie `src/clients/esquadrias-prime/` para `src/clients/<slug>/` e coloque as
   fotos dos produtos na nova pasta.
2. No `index.ts` da pasta, ajuste `slug`, `brand`, `whatsapp`, `finishes` e
   `products` (nomes, descrições, materiais, vidros e imagens).
3. Em `src/clients/index.ts`, importe a configuração e inclua na lista
   `clients`.
4. Faça o push. O link `seusite.vercel.app/<slug>` passa a existir.

O que não estiver na configuração (número, webhook) usa os valores padrão das
variáveis de ambiente.

### Estimativa de preço (opcional)

Com `priceRange: { minPerM2, maxPerM2 }` em um produto, o configurador mostra
uma faixa de preço calculada pela área e pela quantidade, e ela entra na
mensagem e na planilha. Sem esse campo, nada aparece. Use apenas valores
fornecidos pela empresa.

## Variáveis de ambiente

Em `.env.local` (local) ou nas Environment Variables da Vercel. O Vite grava
esses valores no build, então qualquer mudança na Vercel exige um novo deploy.

```bash
# WhatsApp padrão que recebe as solicitações (só dígitos, com DDI e DDD)
VITE_WHATSAPP_NUMBER=5519999990000

# Webhook padrão da planilha de orçamentos (opcional)
VITE_LEADS_WEBHOOK=https://script.google.com/macros/s/SEU_ID/exec
```

Sem número, o WhatsApp abre e pede para escolher o contato. Isso funciona para
apresentar, mas não para uso real.

## Registro de orçamentos

Cada solicitação vira uma linha numa planilha do Google, com data, empresa,
código, produto, medidas, opções, endereço e contato. É o que permite mostrar
ao cliente quantos orçamentos o site gerou.

1. Crie uma planilha no Google Sheets e abra **Extensões → Apps Script**.
2. Cole o conteúdo de `apps-script/leads.gs` e salve.
3. **Implantar → Nova implantação → App da Web**, executar como **você** e
   acesso **Qualquer pessoa**. Autorize quando pedir.
4. Copie a URL que termina em `/exec` e use em `VITE_LEADS_WEBHOOK` (padrão) ou
   em `leadsWebhook` na configuração do cliente (planilha própria).

A linha é gravada quando o cliente clica em "Enviar pelo WhatsApp". Isso indica
intenção: o site não tem como saber se a mensagem foi enviada de fato.

Cada abertura do link também vira uma linha na aba **Visitas** (uma por sessão
do navegador), com empresa, dispositivo e origem. Serve para saber quais
empresas em prospecção abriram a demonstração. Acessos em `localhost` não
entram.

## Orçamento com sinal via Pix

1. A empresa abre `seusite.com/<slug>/novo-orcamento`, preenche cliente, itens,
   prazo, validade e % do sinal, e envia o link pelo WhatsApp (ou copia).
   Dá para abrir já preenchido: `?pedido=EP-12&nome=Maria&whats=11999999999&item=Janela`.
2. O cliente abre `seusite.com/<slug>/orcamento#...`, vê o orçamento e clica em
   **Aprovar e pagar sinal via Pix**: aparece o QR code e o Pix copia e cola
   com o valor do sinal. Depois, **Enviar comprovante** abre o WhatsApp da
   empresa.
3. Cada aprovação vira uma linha na aba **Aprovações** e um e-mail.

Os dados do orçamento vão no próprio link. A chave Pix, o nome e a cidade vêm
só de `pix` na configuração do cliente, nunca do link. Sem `pix`, o cliente
aprova pelo WhatsApp (é o caso das empresas em prospecção, que não herdam a
chave fictícia do demo). O sinal padrão fica em `depositPercent` (sem ele, 30%).
O site não confirma o pagamento: confira o comprovante antes de produzir.

## Tipos de pedido, origem e rotinas

- **Tipo** na aba Orçamentos: `Completo`, `Rápido` (só foto e WhatsApp),
  `Balcão` (a equipe preencheu, abrindo o link com `?balcao`) e `Incompleto`
  (deixou nome e WhatsApp e saiu antes de enviar).
- **Origem**: `?origem=instagram` (ou `utm_source`) no link; sem isso, o site
  de onde a pessoa veio. No balcão, o canal que o atendente marca.
- **Enviados**: cada orçamento enviado ou copiado em `novo-orcamento`.
- **Rotinas**: no editor do Apps Script, rode `instalarGatilhos` uma vez.
  - Todo dia, às 8h: e-mail com os orçamentos sem aprovação há 2 e há 5 dias,
    cada um com o lembrete pronto num link do WhatsApp.
  - Todo dia 1º: resumo do mês por e-mail e na aba **Resumo**.

Guia de instalação na empresa (saudação do WhatsApp Business, links com
origem, balcão): `docs/guia-whatsapp-business.md`.

## Stack

React 19, TypeScript, Vite, Tailwind CSS 4, Framer Motion e Lucide.
