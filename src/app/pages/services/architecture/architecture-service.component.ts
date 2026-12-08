import { Component, ElementRef, afterNextRender, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CloudProvider, Localized } from '../../../core/models/portfolio.model';
import { ConsoleStateService } from '../../../core/services/console-state.service';
import { I18nService } from '../../../core/services/i18n.service';

type NodeId = 'client' | 'api' | 'queue' | 'workers' | 'db' | 'scheduler' | 'logs' | 'spedy' | 'stripe';
type NodeKind = 'compute' | 'queue' | 'data' | 'ops' | 'external';

interface ArchNode {
  id: NodeId;
  x: number;
  y: number;
  kind: NodeKind;
  title: Record<CloudProvider, string>;
  subtitle: Localized;
  what: Localized;
  bullets: Localized<string[]>;
}

interface ArchEdge {
  id: string;
  from: NodeId;
  to: NodeId;
  d: string;
  dashed?: boolean;
  label: Localized;
}

const same = (s: string): Record<CloudProvider, string> => ({ aws: s, azure: s, gcp: s });

export const NODE_W = 132;
export const NODE_H = 58;

const NODES: ArchNode[] = [
  {
    id: 'client',
    x: 80,
    y: 100,
    kind: 'compute',
    title: same('Angular SPA'),
    subtitle: { pt: 'Cliente web', en: 'Web client' },
    what: {
      pt: 'Interface do sistema, feita em Angular. Dispara requisições à API e acompanha o resultado de processamentos que acontecem em segundo plano.',
      en: 'The Angular front end. It calls the API and tracks the result of work that happens in the background.',
    },
    bullets: {
      pt: ['Angular com consumo de APIs REST', 'Experiência rápida: operações pesadas não bloqueiam a tela'],
      en: ['Angular consuming REST APIs', 'Snappy UX: heavy operations never block the screen'],
    },
  },
  {
    id: 'api',
    x: 260,
    y: 100,
    kind: 'compute',
    title: { aws: 'NestJS on Lambda', azure: 'NestJS on Functions', gcp: 'NestJS on Cloud Run' },
    subtitle: { pt: 'Rotas serverless', en: 'Serverless routes' },
    what: {
      pt: 'API em NestJS com todas as rotas serverless. Responde rápido ao cliente, delega o trabalho pesado ou agendado para a fila e recebe os webhooks de serviços externos.',
      en: 'NestJS API with every route running serverless. It answers the client quickly, hands heavy or scheduled work to the queue and receives webhooks from external services.',
    },
    bullets: {
      pt: [
        'Retirada de processamentos pesados e agendados do fluxo síncrono da API',
        'Rotas que recebem webhooks (Spedy, Stripe) e atualizam o banco',
        'Deploys diários em produção',
        'Colaboração na integração com o gateway Stripe',
      ],
      en: [
        'Moved heavy and scheduled processing out of the synchronous API flow',
        'Webhook routes (Spedy, Stripe) that update the database',
        'Daily production deploys',
        'Collaborated on the Stripe payment gateway integration',
      ],
    },
  },
  {
    id: 'queue',
    x: 440,
    y: 100,
    kind: 'queue',
    title: { aws: 'Amazon SQS', azure: 'Service Bus', gcp: 'Pub/Sub' },
    subtitle: { pt: 'Fila de mensagens', en: 'Message queue' },
    what: {
      pt: 'Desacopla a API dos workers: a requisição vira uma mensagem e é processada de forma assíncrona, com retentativas.',
      en: 'Decouples the API from the workers: a request becomes a message and is processed asynchronously, with retries.',
    },
    bullets: {
      pt: ['Pipeline assíncrono com fila para tarefas pesadas', 'Absorve picos sem derrubar a API'],
      en: ['Asynchronous pipeline with a queue for heavy tasks', 'Absorbs spikes without hurting the API'],
    },
  },
  {
    id: 'workers',
    x: 620,
    y: 100,
    kind: 'compute',
    title: { aws: 'AWS Lambda', azure: 'Azure Functions', gcp: 'Cloud Run functions' },
    subtitle: { pt: 'Workers serverless', en: 'Serverless workers' },
    what: {
      pt: 'Funções que consomem a fila e executam o trabalho pesado: processamento em lote, rotinas agendadas e automações fiscais.',
      en: 'Functions that consume the queue and do the heavy lifting: batch processing, scheduled routines and fiscal automation.',
    },
    bullets: {
      pt: [
        'Workers serverless para processamento assíncrono',
        'Processamento pesado e rotinas agendadas fora da API',
        'Gravam resultados no PostgreSQL e logs no monitoramento',
      ],
      en: [
        'Serverless workers for asynchronous processing',
        'Heavy processing and scheduled routines off the API',
        'Write results to PostgreSQL and logs to monitoring',
      ],
    },
  },
  {
    id: 'logs',
    x: 800,
    y: 100,
    kind: 'ops',
    title: { aws: 'CloudWatch Logs', azure: 'Azure Monitor', gcp: 'Cloud Logging' },
    subtitle: { pt: 'Logs e alertas', en: 'Logs & alerts' },
    what: {
      pt: 'Recebe os logs dos workers e permite acompanhar execuções, erros e latência em produção.',
      en: 'Receives worker logs and lets me watch executions, errors and latency in production.',
    },
    bullets: {
      pt: ['Monitoramento de logs em produção', 'Diagnóstico rápido de falhas nos workers'],
      en: ['Production log monitoring', 'Fast diagnosis of worker failures'],
    },
  },
  {
    id: 'scheduler',
    x: 440,
    y: 250,
    kind: 'ops',
    title: { aws: 'EventBridge Scheduler', azure: 'Logic Apps (timer)', gcp: 'Cloud Scheduler' },
    subtitle: { pt: 'Agendamento', en: 'Scheduling' },
    what: {
      pt: 'Dispara rotinas em horários definidos, enfileirando mensagens ou acionando os workers diretamente, sem depender de uma requisição do usuário.',
      en: 'Fires routines on a schedule, enqueueing messages or invoking workers directly, with no user request involved.',
    },
    bullets: {
      pt: ['Processamentos agendados fora do fluxo síncrono', 'Gatilho de rotinas recorrentes'],
      en: ['Scheduled processing outside the synchronous flow', 'Trigger for recurring routines'],
    },
  },
  {
    id: 'db',
    x: 620,
    y: 250,
    kind: 'data',
    title: same('PostgreSQL'),
    subtitle: { pt: 'Banco relacional', en: 'Relational database' },
    what: {
      pt: 'Fonte de verdade do sistema. API e workers leem e gravam aqui, com acesso via ORM.',
      en: 'The system source of truth. API and workers read and write here through an ORM.',
    },
    bullets: {
      pt: ['PostgreSQL com Prisma ORM', 'Modelagem e migrações em produção'],
      en: ['PostgreSQL with Prisma ORM', 'Data modeling and migrations in production'],
    },
  },
  {
    id: 'stripe',
    x: 260,
    y: 250,
    kind: 'external',
    title: same('Stripe'),
    subtitle: { pt: 'Integração externa', en: 'External integration' },
    what: {
      pt: 'Gateway de pagamentos. Colaborei na integração, aumentando a confiabilidade dos processos financeiros.',
      en: 'Payment gateway. I collaborated on the integration, increasing the reliability of financial workflows.',
    },
    bullets: {
      pt: ['Integração de pagamentos com Stripe', 'Processos financeiros mais confiáveis'],
      en: ['Stripe payments integration', 'More reliable financial workflows'],
    },
  },
  {
    id: 'spedy',
    x: 800,
    y: 250,
    kind: 'external',
    title: same('Spedy (NF-e)'),
    subtitle: { pt: 'Integração externa', en: 'External integration' },
    what: {
      pt: 'Serviço de notas fiscais eletrônicas. A emissão é assíncrona: o worker envia a nota, a Spedy a enfileira e transmite à prefeitura/SEFAZ, e o resultado volta por webhook para a API. Integrei sozinho a API da Spedy, eliminando a emissão manual.',
      en: 'Electronic invoice (NF-e) service. Issuing is asynchronous: the worker submits the invoice, Spedy queues it and sends it to the tax authority, and the result comes back to the API via webhook. I integrated the Spedy API on my own, eliminating manual invoicing.',
    },
    bullets: {
      pt: ['Automação de NF-e com Spedy', 'Emissão assíncrona com retorno por webhook (autorizada, rejeitada, cancelada)', 'Fim da emissão manual'],
      en: ['NF-e automation with Spedy', 'Async issuing with webhook callbacks (authorized, rejected, canceled)', 'No more manual invoicing'],
    },
  },
];

const hw = NODE_W / 2;
const hh = NODE_H / 2;

const EDGES: ArchEdge[] = [
  { id: 'e-client-api', from: 'client', to: 'api', d: `M${80 + hw} 100 L${260 - hw} 100`, label: { pt: 'HTTPS', en: 'HTTPS' } },
  { id: 'e-api-queue', from: 'api', to: 'queue', d: `M${260 + hw} 100 L${440 - hw} 100`, label: { pt: 'enfileira', en: 'enqueue' } },
  { id: 'e-queue-workers', from: 'queue', to: 'workers', d: `M${440 + hw} 100 L${620 - hw} 100`, label: { pt: 'consome', en: 'consume' } },
  { id: 'e-workers-logs', from: 'workers', to: 'logs', d: `M${620 + hw} 100 L${800 - hw} 100`, label: { pt: 'logs', en: 'logs' } },
  { id: 'e-workers-db', from: 'workers', to: 'db', d: `M620 ${100 + hh} L620 ${250 - hh}`, label: { pt: 'grava', en: 'writes' } },
  { id: 'e-api-stripe', from: 'api', to: 'stripe', d: `M260 ${100 + hh} L260 ${250 - hh}`, dashed: true, label: { pt: 'pagamentos e webhooks', en: 'payments & webhooks' } },
  { id: 'e-workers-spedy', from: 'workers', to: 'spedy', d: `M${620 + hw} ${100 + 16} C 760 140, 800 170, 800 ${250 - hh}`, dashed: true, label: { pt: 'emite NF-e', en: 'issue NF-e' } },
  {
    id: 'e-spedy-api',
    from: 'spedy',
    to: 'api',
    d: `M${800 + hw} 250 L872 250 L872 30 L280 30 L280 ${100 - hh}`,
    dashed: true,
    label: { pt: 'webhook de status', en: 'status webhook' },
  },
  { id: 'e-sched-queue', from: 'scheduler', to: 'queue', d: `M440 ${250 - hh} L440 ${100 + hh}`, label: { pt: 'agenda', en: 'schedule' } },
  { id: 'e-sched-workers', from: 'scheduler', to: 'workers', d: `M${440 + hw} 250 C 535 250, 535 118, ${620 - hw} 118`, label: { pt: 'aciona', en: 'trigger' } },
];

@Component({
  selector: 'app-architecture-service',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './architecture-service.component.html',
  styleUrl: './architecture-service.component.scss',
})
export class ArchitectureServiceComponent implements OnInit {
  readonly state = inject(ConsoleStateService);
  readonly i18n = inject(I18nService);

  readonly nodeW = NODE_W;
  readonly nodeH = NODE_H;
  readonly nodes = NODES;
  readonly edges = EDGES;

  private readonly svgRef = viewChild<ElementRef<SVGSVGElement>>('svg');

  readonly serviceMeta = computed(() => this.state.meta(this.state.getServiceMeta('architecture')));
  readonly reducedMotion =
    typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  readonly playing = signal(!this.reducedMotion);
  readonly selectedId = signal<NodeId>('workers');
  readonly selected = computed(() => NODES.find((n) => n.id === this.selectedId()) ?? NODES[0]);
  readonly isAws = computed(() => this.state.provider() === 'aws');
  readonly providerName = computed(() => this.state.providerLabel());

  constructor() {
    afterNextRender(() => {
      if (!this.playing()) this.svgRef()?.nativeElement.pauseAnimations?.();
    });
  }

  ngOnInit(): void {
    this.state.recordVisit('architecture');
  }

  togglePlay(): void {
    const next = !this.playing();
    this.playing.set(next);
    const svg = this.svgRef()?.nativeElement;
    if (!svg) return;
    if (next) svg.unpauseAnimations?.();
    else svg.pauseAnimations?.();
  }

  select(id: NodeId): void {
    this.selectedId.set(id);
  }

  title(n: ArchNode): string {
    return n.title[this.state.provider()];
  }

  /** Shrinks long titles (e.g. "EventBridge Scheduler") so they stay inside the node box. */
  titleSize(n: ArchNode): number {
    const len = this.title(n).length;
    return len <= 16 ? 12.5 : Math.max(9.5, +((12.5 * 16) / len).toFixed(1));
  }

  nodeLabel(n: ArchNode): string {
    return `${this.title(n)} — ${this.i18n.pick(n.subtitle)}`;
  }

  edgeTitle(id: NodeId): string {
    const n = NODES.find((x) => x.id === id)!;
    return this.title(n);
  }

  /** Stagger offsets so each edge carries two dots at different phases. */
  begin(i: number, dot: number): string {
    return `${(i * 0.35 + dot * 1.1).toFixed(2)}s`;
  }
}
