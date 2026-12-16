# Marketing Metrics

Aplicação web em **Next.js (App Router)** para consolidação e análise de métricas de tráfego pago (**Google Ads** e **Meta Ads**), funil de conversão, vendas e leads, originalmente projetada para integração com back-end em **Java Spring Boot** ([repositório da API](https://github.com/DouradoCtrl/spring-trafego-pago-api)).

Esta versão pública executa em **modo demonstração** por meio de uma camada de mock centralizada (`services/mockApi.ts`) acoplada ao cliente HTTP (`services/api.ts`), permitindo explorar filtros por período, gráficos e operações CRUD em memória sem depender de credenciais reais de anúncios ou banco de dados externo.

## Stack

- **Front-end:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Recharts
- **Autenticação e Autorização:** NextAuth.js (JWT + CredentialsProvider) e middleware de proteção de rotas com RBAC (`ADMIN` / `USER`)
- **Infraestrutura e DevSecOps:** Docker, Docker Compose, manifests Kubernetes (`Deployment`, `Service`, `Ingress` Traefik) e pipelines CI/CD com ESLint, OSV-Scanner (SCA) e Semgrep (SAST)

## Módulos

- **Dashboard Geral:** visão consolidada de impressões, conversas, vendas, taxa de conversão, investimento por plataforma e tendências mensais.
- **Google Ads e Meta Ads:** listagem de campanhas, acompanhamento de orçamento mensal, gráficos interativos e detalhamento mensal por campanha.
- **Vendas e Mensagens:** cadastro, edição, exclusão e filtragem por período com gráficos de evolução mensal.
- **Administração:** gerenciamento de usuários, edição de perfil e gerenciamento de tokens/credenciais de integração.

## Execução Local

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`. As credenciais demonstrativas (`demo@marketingmetrics.dev` / `demo1234`) já vêm preenchidas na tela de login.

## Variáveis de Ambiente

Consulte `.env.example`:

- `NEXT_PUBLIC_DEMO_MODE=true` — ativa a camada de dados mockados (padrão neste repositório).
- `NEXTAUTH_SECRET` — chave secreta de assinatura JWT do NextAuth.
- `NEXTAUTH_URL` — URL pública da aplicação em produção.
- `NEXT_PUBLIC_API_URL` — URL base da API Spring Boot (utilizada apenas quando `NEXT_PUBLIC_DEMO_MODE=false`).

## Deploy na Vercel

1. Importe o repositório na Vercel.
2. Configure `NEXTAUTH_SECRET` nas variáveis de ambiente do projeto (opcional em modo demo).
3. Execute o deploy.
