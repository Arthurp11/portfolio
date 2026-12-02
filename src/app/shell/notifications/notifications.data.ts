import { Localized } from '../../core/models/portfolio.model';

export type NotificationSeverity = 'success' | 'info' | 'warning';

export interface NotificationItem {
  id: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  severity: NotificationSeverity;
  title: Localized;
  description: Localized;
  /** Pinned items are listed first regardless of date. */
  pinned?: boolean;
  /** In-app navigation target. */
  route?: string;
  queryParams?: Record<string, string>;
  /** External link, opened in a new tab. Used when no route is set. */
  url?: string;
}

// Dates come from the CV. Where the CV gives only a year (Acanto pipeline, Spedy, MCP)
// or nothing at all (E-commerce API), the month/day is a placeholder to adjust.
export const NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'status-open-to-work',
    date: '2026-12-01',
    severity: 'info',
    pinned: true,
    title: {
      pt: 'Disponível para novas oportunidades',
      en: 'Open to new opportunities',
    },
    description: {
      pt: 'Desenvolvedor Full Stack disponível para vagas remotas, com base em Pelotas, RS.',
      en: 'Full Stack Developer available for remote roles, based in Pelotas, RS.',
    },
    route: '/services/sns',
  },
  {
    id: 'acanto-promoted',
    date: '2026-02-01',
    severity: 'success',
    title: {
      pt: 'Promovido a Desenvolvedor Full Stack',
      en: 'Promoted to Full Stack Developer',
    },
    description: {
      pt: 'Acanto · Evoluí de estagiário a Desenvolvedor Full Stack em 1 ano, nas plataformas Mais Plantões e ContabMed.',
      en: 'Acanto · Grew from intern to Full Stack Developer within 1 year, on Mais Plantões and ContabMed.',
    },
    route: '/services/lambda',
    queryParams: { fn: 'acanto-fullstack' },
  },
  {
    id: 'acanto-intern-start',
    date: '2025-02-01',
    severity: 'info',
    title: {
      pt: 'Início como estagiário Full Stack',
      en: 'Started as Full Stack intern',
    },
    description: {
      pt: 'Acanto · Funcionalidades full stack com Angular e NestJS para Mais Plantões e ContabMed.',
      en: 'Acanto · Built full stack features with Angular and NestJS for Mais Plantões and ContabMed.',
    },
    route: '/services/lambda',
    queryParams: { fn: 'acanto-intern' },
  },
  {
    id: 'acanto-async-pipeline',
    date: '2026-03-01',
    severity: 'success',
    title: {
      pt: 'Pipeline assíncrono em produção',
      en: 'Async pipeline deployed to production',
    },
    description: {
      pt: 'Acanto · Processamento pesado e agendado saiu do fluxo síncrono da API: Amazon SQS + AWS Lambda + Amazon EventBridge Scheduler.',
      en: 'Acanto · Moved heavy and scheduled workloads off the synchronous API path: Amazon SQS + AWS Lambda + Amazon EventBridge Scheduler.',
    },
    route: '/services/lambda',
    queryParams: { fn: 'acanto-fullstack' },
  },
  {
    id: 'acanto-spedy-nfe',
    date: '2026-04-01',
    severity: 'success',
    title: {
      pt: 'Emissão de NF-e automatizada',
      en: 'NF-e issuance automated',
    },
    description: {
      pt: 'Acanto · Integração com a API da Spedy eliminou a emissão manual de notas fiscais eletrônicas.',
      en: 'Acanto · Spedy API integration eliminated manual electronic invoice (NF-e) issuance.',
    },
    route: '/services/lambda',
    queryParams: { fn: 'acanto-fullstack' },
  },
  {
    id: 'acanto-mcp-server',
    date: '2026-05-01',
    severity: 'success',
    title: {
      pt: 'Servidor MCP para os contadores',
      en: 'MCP server for the accountants',
    },
    description: {
      pt: 'Acanto · Servidor MCP (Model Context Protocol) que conecta o sistema a assistentes de IA, para consultar o fechamento mensal sem depender do time de desenvolvimento.',
      en: 'Acanto · Built an MCP (Model Context Protocol) server linking the system to AI assistants, so accountants can query monthly closings on their own.',
    },
    route: '/services/lambda',
    queryParams: { fn: 'acanto-fullstack' },
  },
  {
    id: 'project-ecommerce-api',
    date: '2026-01-01',
    severity: 'info',
    title: {
      pt: 'Projeto: E-commerce API (NestJS)',
      en: 'Project: E-commerce API (NestJS)',
    },
    description: {
      pt: 'API REST com autenticação JWT, RBAC, pedidos com transações, CI/CD com GitHub Actions e Docker.',
      en: 'REST API with JWT auth, RBAC, transactional orders, GitHub Actions CI/CD and Docker.',
    },
    route: '/services/s3',
    queryParams: { bucket: 'ecommerce-api' },
  },
  {
    id: 'sigales-stripe',
    date: '2025-07-01',
    severity: 'success',
    title: {
      pt: 'Cobrança 100% automatizada',
      en: '100% billing automation',
    },
    description: {
      pt: 'Instituto Sigales · Integrei o gateway Stripe do zero à plataforma Agrobrand (PHP/Laravel), automatizando todo o processo de cobrança.',
      en: 'Instituto Sigales · Integrated Stripe from scratch into the Agrobrand platform (PHP/Laravel), automating the entire billing process.',
    },
    route: '/services/lambda',
    queryParams: { fn: 'sigales-intern' },
  },
  {
    id: 'coinpel-laravel',
    date: '2024-10-01',
    severity: 'info',
    title: {
      pt: 'Laravel introduzido em sistemas municipais',
      en: 'Introduced Laravel in municipal systems',
    },
    description: {
      pt: 'COINPEL · Modernizei sistemas internos da prefeitura, usados por cerca de 100 pessoas cada, com o framework Laravel.',
      en: 'COINPEL · Modernized internal municipal government systems used by about 100 people each, introducing Laravel from scratch.',
    },
    route: '/services/lambda',
    queryParams: { fn: 'coinpel-intern' },
  },
];
