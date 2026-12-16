# Marketing Metrics — Painel de Tráfego Pago (Showcase Demo)

Plataforma analítica em **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, **shadcn/ui** e **Recharts** para consolidação de campanhas de **Google Ads**, **Meta Ads**, **Vendas** e **Mensagens**, originalmente desenvolvida para consumir uma API em **Java Spring Boot**.

> **Modo Demonstração:** Este repositório público executa com uma camada de mock centralizada (`services/mockApi.ts`) que intercepta o cliente HTTP (`services/api.ts`) e simula filtros por período, métricas mensais, paginação e operações CRUD em memória — permitindo testar todas as telas sem depender de credenciais reais de anúncios ou back-end externo.

## Funcionalidades

- **Dashboard Geral:** Consolidação de impressões, conversas, vendas, taxa de conversão e investimento (Meta Ads e Google Ads) com filtros rápidos e avançados por período.
- **Google Ads e Meta Ads:** Listagem de campanhas, controle de orçamento mensal, gráficos interativos de linha e detalhamento mensal por campanha.
- **Vendas e Mensagens:** Gestão completa (CRUD) por período com gráficos de evolução mensal.
- **Administração (RBAC):** Gerenciamento de usuários e painel de credenciais/tokens de integração, protegido via NextAuth e middleware de rotas.
- **Tema Claro e Escuro:** Alternância completa via `next-themes`.

## Como executar localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000` e clique em **Entrar** com as credenciais demonstrativas já preenchidas (`demo@marketingmetrics.dev` / `demo1234`).

## Deploy na Vercel

1. Importe este repositório na Vercel.
2. Opcionalmente configure `NEXTAUTH_SECRET` nas variáveis de ambiente do projeto.
3. Faça o deploy — nenhuma configuração de banco de dados ou API externa é necessária.
