import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { EXPERIENCES } from '../../../../core/data/portfolio.data';
import { ExperienceItem } from '../../../../core/models/portfolio.model';
import { ConsoleStateService } from '../../../../core/services/console-state.service';
import { I18nService } from '../../../../core/services/i18n.service';

type Level = 'INFO' | 'WARN' | 'ERROR';

interface LogTemplate {
  level: Level;
  text: string;
  weight: number;
}

interface LogEntry {
  id: number;
  ts: string;
  level: Level;
  text: string;
  requestId: string;
  group: string;
  stream: string;
}

interface Segment {
  text: string;
  hit: boolean;
}

interface Row {
  entry: LogEntry;
  segments: Segment[];
}

interface ParsedFilter {
  all: string[];
  any: string[];
  not: string[];
}

const MAX_LINES = 500;
const LEVELS: Level[] = ['INFO', 'WARN', 'ERROR'];

const t = (level: Level, text: string, weight = 1): LogTemplate => ({ level, text, weight });

/** Templates derived only from each experience's CV bullets, stack and triggers. */
const TEMPLATES: Record<string, LogTemplate[]> = {
  'acanto-fullstack': [
    t('INFO', '[INFO] SQS message received → job dispatched', 4),
    t('INFO', '[INFO] EventBridge Scheduler: scheduled job triggered', 3),
    t('INFO', '[INFO] Spedy: NF-e issued successfully', 3),
    t('INFO', '[INFO] Stripe webhook payment_intent.succeeded processed', 3),
    t('INFO', '[INFO] Prisma query optimized (PostgreSQL)', 2),
    t('INFO', '[INFO] Deploy completed (daily deploy)', 1),
    t('INFO', '[INFO] MCP tool call: monthly closing report', 2),
    t('INFO', '[INFO] API Gateway → NestJS handler GET /plantoes 200', 3),
    t('INFO', '[INFO] Amplify build finished for Angular frontend', 1),
    t('WARN', '[WARN] retrying message (attempt 2/3)', 2),
    t('WARN', '[WARN] Spedy: slow response, retrying NF-e request', 1),
    t('ERROR', '[ERROR] Stripe webhook signature timeout → recovered on retry', 0.4),
    t('ERROR', '[ERROR] SQS handler failed: connection reset → recovered', 0.4),
  ],
  'acanto-intern': [
    t('INFO', '[INFO] NestJS: POST /plantoes 201 Created', 4),
    t('INFO', '[INFO] Angular feature endpoint served: GET /contabmed/lancamentos 200', 3),
    t('INFO', '[INFO] Prisma: relational model migration applied', 1),
    t('INFO', '[INFO] PostgreSQL critical query executed', 3),
    t('INFO', '[INFO] REST API healthcheck OK', 2),
    t('WARN', '[WARN] PostgreSQL slow query detected, candidate for optimization', 2),
    t('ERROR', '[ERROR] unhandled validation exception → recovered (400 returned)', 0.4),
  ],
  'sigales-intern': [
    t('INFO', '[INFO] Laravel: Stripe customer created for Agrobrand', 3),
    t('INFO', '[INFO] Stripe webhook invoice.paid received', 4),
    t('INFO', '[INFO] Stripe webhook checkout.session.completed processed', 3),
    t('INFO', '[INFO] Billing: charge automated, receipt dispatched', 3),
    t('INFO', '[INFO] Blockchain checkout: payment confirmation received', 2),
    t('INFO', '[INFO] Laravel route POST /billing/webhook 200', 3),
    t('WARN', '[WARN] Stripe webhook retried by Stripe (attempt 2)', 2),
    t('WARN', '[WARN] Blockchain checkout: awaiting confirmations', 1),
    t('ERROR', '[ERROR] Stripe API timeout → recovered on retry', 0.4),
  ],
  'coinpel-intern': [
    t('INFO', '[INFO] Laravel: GET /processos 200', 4),
    t('INFO', '[INFO] Laravel: POST /protocolos 302 → /protocolos/lista', 3),
    t('INFO', '[INFO] Eloquent query executed (SQL)', 3),
    t('INFO', '[INFO] Blade view rendered: municipal system dashboard', 2),
    t('INFO', '[INFO] jQuery AJAX request handled: GET /api/servidores 200', 2),
    t('INFO', '[INFO] PHP session started for internal municipal system', 2),
    t('WARN', '[WARN] Legacy PHP endpoint still in use, migrate to Laravel route', 2),
    t('WARN', '[WARN] SQL query slow, consider adding index', 1),
    t('ERROR', '[ERROR] PDOException: connection lost → reconnected', 0.4),
  ],
};

@Component({
  selector: 'app-cloudwatch-logs',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cs-panel lg">
      <div class="cs-panel-header lg-header">
        <h2 class="lg-title">{{ title() }}</h2>
        <span class="cs-badge" [class.cs-badge-success]="running()" [class.cs-badge-neutral]="!running()">
          {{ running() ? i18n.text('Ao vivo', 'Live') : i18n.text('Pausado', 'Paused') }}
        </span>
      </div>

      <div class="cs-panel-body lg-body">
        <div class="lg-controls">
          <label class="lg-field lg-field-group">
            <span class="lg-label">{{ i18n.text('Grupo de logs', 'Log group') }}</span>
            <select class="cs-select" [value]="expId()" (change)="selectGroup($any($event.target).value)">
              @for (g of groups(); track g.id) {
                <option [value]="g.id" [selected]="g.id === expId()">{{ g.name }}</option>
              }
            </select>
          </label>
          <label class="lg-field lg-field-filter">
            <span class="lg-label">{{ i18n.text('Filtro', 'Filter') }}</span>
            <input
              class="cs-input"
              type="text"
              spellcheck="false"
              autocomplete="off"
              placeholder="?ERROR ?WARN  -healthcheck  stripe"
              [value]="filter()"
              (input)="filter.set($any($event.target).value)"
            />
          </label>
          <div class="lg-actions">
            <button type="button" class="cs-btn cs-btn-sm" (click)="togglePause()">
              {{ userPaused() ? i18n.text('Retomar', 'Resume') : i18n.text('Pausar', 'Pause') }}
            </button>
            <button type="button" class="cs-btn cs-btn-sm" (click)="clear()">
              {{ i18n.text('Limpar', 'Clear') }}
            </button>
          </div>
        </div>

        <div class="lg-chips" role="group" [attr.aria-label]="i18n.text('Filtrar por nível', 'Filter by level')">
          @for (lv of levels; track lv) {
            <button
              type="button"
              class="lg-chip"
              [class]="'lg-chip lg-lv-' + lv.toLowerCase()"
              [class.is-off]="!activeLevels().has(lv)"
              [attr.aria-pressed]="activeLevels().has(lv)"
              (click)="toggleLevel(lv)"
            >
              {{ lv }} <span class="lg-count">{{ counts()[lv] }}</span>
            </button>
          }
          <span class="lg-hint">{{ rows().length }} / {{ entries().length }}</span>
        </div>

        <div class="lg-wrap">
          <div #scroller class="lg-log" role="log" aria-live="off" tabindex="0" (scroll)="onScroll()">
            @for (row of rows(); track row.entry.id) {
              <div
                class="lg-row"
                [class.is-open]="expanded() === row.entry.id"
                tabindex="0"
                (click)="toggleRow(row.entry.id)"
                (keydown.enter)="toggleRow(row.entry.id)"
                (keydown.space)="toggleRow(row.entry.id); $event.preventDefault()"
              >
                <div class="lg-line">
                  <span class="lg-ts">{{ row.entry.ts }}</span>
                  <span class="lg-msg" [class]="'lg-msg lg-lv-' + row.entry.level.toLowerCase()">
                    @for (seg of row.segments; track $index) {
                      @if (seg.hit) {
                        <mark class="lg-mark">{{ seg.text }}</mark>
                      } @else {
                        {{ seg.text }}
                      }
                    }
                  </span>
                </div>
                @if (expanded() === row.entry.id) {
                  <pre class="lg-detail">{{ detail(row.entry) }}</pre>
                }
              </div>
            } @empty {
              <div class="lg-empty">{{ i18n.text('Nenhum evento corresponde ao filtro.', 'No events match the filter.') }}</div>
            }
          </div>
          @if (!atBottom()) {
            <button type="button" class="lg-pill" (click)="jumpToBottom()">↓ {{ i18n.text('novos eventos', 'new events') }}</button>
          }
        </div>

        <p class="lg-sr" role="status">{{ statusText() }}</p>
      </div>
    </section>
  `,
  styles: `
    :host {
      display: block;
      --lg-info: var(--cs-info, #539fe5);
      --lg-warn: var(--cs-warning, #e9a63a);
      --lg-ok: var(--cs-success, #1d8102);
      --lg-error: #ff7b72;
      --lg-mark-bg: rgba(255, 200, 0, 0.35);
    }
    :host-context([data-theme='light']) {
      --lg-error: #cf222e;
      --lg-mark-bg: rgba(255, 200, 0, 0.55);
    }
    .lg-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .lg-title { margin: 0; font-size: 0.95rem; font-weight: 600; }
    .lg-body { display: flex; flex-direction: column; gap: 12px; }
    .lg-controls { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-end; }
    .lg-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
    .lg-field-group { flex: 1 1 280px; }
    .lg-field-filter { flex: 2 1 280px; }
    .lg-label { font-size: 0.74rem; color: var(--cs-text-secondary); }
    .lg-field .cs-select, .lg-field .cs-input { width: 100%; font-family: var(--cs-font-mono); font-size: 0.8rem; }
    .lg-actions { display: flex; gap: 8px; }
    .lg-chips { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .lg-chip {
      font-family: var(--cs-font-mono); font-size: 0.74rem; font-weight: 600;
      padding: 3px 10px; border-radius: 999px; cursor: pointer;
      background: transparent; border: 1px solid currentColor;
    }
    .lg-chip.is-off { opacity: 0.45; text-decoration: line-through; }
    .lg-count { font-weight: 400; margin-left: 4px; opacity: 0.85; }
    .lg-hint { margin-left: auto; font-size: 0.74rem; color: var(--cs-text-secondary); font-family: var(--cs-font-mono); }
    .lg-lv-info { color: var(--lg-info); }
    .lg-lv-warn { color: var(--lg-warn); }
    .lg-lv-error { color: var(--lg-error); }
    .lg-wrap { position: relative; }
    .lg-log {
      height: 420px; overflow-y: auto; overflow-x: auto;
      background: var(--cs-bg-canvas); border: 1px solid var(--cs-border); border-radius: 4px;
      font-family: var(--cs-font-mono); font-size: 0.78rem; line-height: 1.5;
    }
    .lg-row { padding: 1px 10px; cursor: pointer; border-left: 2px solid transparent; }
    .lg-row:hover { background: var(--cs-bg-surface-alt); }
    .lg-row:focus-visible { outline: 2px solid var(--cs-accent); outline-offset: -2px; }
    .lg-row.is-open { background: var(--cs-bg-surface-alt); border-left-color: var(--cs-accent); }
    .lg-line { display: flex; gap: 12px; white-space: pre; }
    .lg-ts { color: var(--cs-text-secondary); flex: none; }
    .lg-msg { flex: 1 1 auto; }
    .lg-mark { background: var(--lg-mark-bg); color: inherit; border-radius: 2px; padding: 0 1px; }
    .lg-detail {
      margin: 4px 0 6px 0; padding: 8px 10px; overflow-x: auto; cursor: text;
      background: var(--cs-bg-surface); border: 1px solid var(--cs-border); border-radius: 4px;
      color: var(--cs-text-primary); font-family: var(--cs-font-mono); font-size: 0.74rem;
    }
    .lg-empty { padding: 24px; text-align: center; color: var(--cs-text-secondary); font-family: var(--cs-font-sans); }
    .lg-pill {
      position: absolute; right: 16px; bottom: 12px; cursor: pointer;
      background: var(--cs-accent); color: var(--cs-brand-contrast); border: 0; border-radius: 999px;
      padding: 5px 12px; font-size: 0.76rem; font-weight: 600; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
    }
    .lg-sr {
      position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden;
      clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
    }
  `,
})
export class CloudWatchLogsComponent {
  readonly state = inject(ConsoleStateService);
  readonly i18n = inject(I18nService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly scroller = viewChild<ElementRef<HTMLDivElement>>('scroller');

  readonly levels = LEVELS;
  readonly expId = signal<string>('acanto-fullstack');
  readonly filter = signal('');
  readonly activeLevels = signal<ReadonlySet<Level>>(new Set(LEVELS));
  readonly entries = signal<LogEntry[]>([]);
  readonly expanded = signal<number | null>(null);
  readonly userPaused = signal(false);
  readonly docHidden = signal(false);
  readonly atBottom = signal(true);

  readonly running = computed(() => !this.userPaused() && !this.docHidden());

  readonly groups = computed(() =>
    EXPERIENCES.map((exp) => ({ id: exp.id, name: this.groupName(exp) })),
  );

  readonly title = computed(() => {
    switch (this.state.provider()) {
      case 'azure':
        return 'Log Analytics · Live';
      case 'gcp':
        return 'Logs Explorer · Streaming';
      default:
        return 'CloudWatch Logs · Live Tail';
    }
  });

  readonly counts = computed(() => {
    const c: Record<Level, number> = { INFO: 0, WARN: 0, ERROR: 0 };
    for (const e of this.entries()) c[e.level]++;
    return c;
  });

  readonly rows = computed<Row[]>(() => {
    const levels = this.activeLevels();
    const f = parseFilter(this.filter());
    const terms = [...f.all, ...f.any];
    const out: Row[] = [];
    for (const entry of this.entries()) {
      if (!levels.has(entry.level) || !matches(entry.text, f)) continue;
      out.push({ entry, segments: highlight(entry.text, terms) });
    }
    return out;
  });

  readonly statusText = computed(() =>
    this.running()
      ? this.i18n.text('Transmissão ao vivo retomada', 'Live tail resumed')
      : this.i18n.text('Transmissão ao vivo pausada', 'Live tail paused'),
  );

  private nextId = 1;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private queue: LogTemplateLine[] = [];
  private stickToBottom = true;
  private readonly reduceMotion =
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor() {
    this.seed();

    const onVisibility = () => this.docHidden.set(document.hidden);
    if (typeof document !== 'undefined') {
      this.docHidden.set(document.hidden);
      document.addEventListener('visibilitychange', onVisibility);
    }
    this.destroyRef.onDestroy(() => {
      this.stopTimer();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibility);
      }
    });

    // Start/stop streaming as running state changes.
    effect(() => {
      if (this.running()) this.scheduleNext();
      else this.stopTimer();
    });

    // Keep log group names/stream consistent when the provider switches.
    effect(() => {
      this.state.provider();
      this.reset();
    });

    // Auto-scroll when rows change and user is at the bottom.
    effect(() => {
      this.rows();
      if (this.stickToBottom && typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => this.scrollToEnd());
      }
    });
  }

  selectGroup(id: string): void {
    if (!EXPERIENCES.some((e) => e.id === id)) return;
    this.expId.set(id);
    this.reset();
  }

  togglePause(): void {
    this.userPaused.update((v) => !v);
  }

  clear(): void {
    this.entries.set([]);
    this.expanded.set(null);
  }

  toggleLevel(lv: Level): void {
    this.activeLevels.update((s) => {
      const next = new Set(s);
      if (next.has(lv)) next.delete(lv);
      else next.add(lv);
      return next;
    });
  }

  toggleRow(id: number): void {
    this.expanded.update((cur) => (cur === id ? null : id));
  }

  onScroll(): void {
    const el = this.scroller()?.nativeElement;
    if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
    this.stickToBottom = near;
    this.atBottom.set(near);
  }

  jumpToBottom(): void {
    this.stickToBottom = true;
    this.atBottom.set(true);
    this.scrollToEnd();
  }

  detail(e: LogEntry): string {
    return JSON.stringify(
      { requestId: e.requestId, logGroup: e.group, logStream: e.stream, level: e.level, message: e.text },
      null,
      2,
    );
  }

  // ---- internals ----

  private currentExp(): ExperienceItem {
    return EXPERIENCES.find((e) => e.id === this.expId()) ?? EXPERIENCES[0];
  }

  private groupName(exp: ExperienceItem): string {
    const name = this.state.functionName(exp);
    switch (this.state.provider()) {
      case 'azure':
        return `${name}/traces`;
      case 'gcp':
        return `run.googleapis.com/${name}`;
      default:
        return `/aws/lambda/${name}`;
    }
  }

  private reset(): void {
    this.queue = [];
    this.expanded.set(null);
    this.stickToBottom = true;
    this.atBottom.set(true);
    this.seed();
  }

  private seed(): void {
    const now = Date.now();
    const list: LogEntry[] = [];
    for (let i = 15; i > 0; i--) {
      const ts = now - i * 1100;
      for (const line of this.generate()) list.push(this.toEntry(line, ts));
    }
    this.entries.set(list.slice(-MAX_LINES));
  }

  private scheduleNext(): void {
    this.stopTimer();
    const base = 700 + Math.random() * 800;
    const delay = this.reduceMotion ? base * 2.5 : base;
    this.timer = setTimeout(() => {
      this.tick();
      if (this.running()) this.scheduleNext();
    }, delay);
  }

  private stopTimer(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private tick(): void {
    if (this.queue.length === 0) this.queue = this.generate();
    const line = this.queue.shift();
    if (!line) return;
    const entry = this.toEntry(line, Date.now());
    this.entries.update((list) => {
      const next = [...list, entry];
      return next.length > MAX_LINES ? next.slice(next.length - MAX_LINES) : next;
    });
    if (this.expanded() !== null && !this.entries().some((e) => e.id === this.expanded())) {
      this.expanded.set(null);
    }
  }

  private toEntry(line: LogTemplateLine, ts: number): LogEntry {
    const exp = this.currentExp();
    return {
      id: this.nextId++,
      ts: new Date(ts).toISOString(),
      level: line.level,
      text: line.text,
      requestId: line.requestId,
      group: this.groupName(exp),
      stream: line.stream,
    };
  }

  /** Produce one log line, or an AWS START/msg/END/REPORT invocation block. */
  private generate(): LogTemplateLine[] {
    const exp = this.currentExp();
    const pool = TEMPLATES[exp.id] ?? TEMPLATES['acanto-fullstack'];
    const tpl = pickWeighted(pool);
    const requestId = uuid();
    const stream = this.streamName(exp);
    const msg: LogTemplateLine = { level: tpl.level, text: tpl.text, requestId, stream };

    if (this.state.provider() !== 'aws' || Math.random() > 0.45) return [msg];

    const dur = (20 + Math.random() * 260).toFixed(2);
    const billed = Math.ceil(Number(dur));
    const mem = 64 + Math.floor(Math.random() * 90);
    const info = (text: string): LogTemplateLine => ({ level: 'INFO', text, requestId, stream });
    return [
      info(`START RequestId: ${requestId} Version: $LATEST`),
      msg,
      info(`END RequestId: ${requestId}`),
      info(
        `REPORT RequestId: ${requestId}  Duration: ${dur} ms  Billed Duration: ${billed} ms  Memory Size: 256 MB  Memory Used: ${mem} MB`,
      ),
    ];
  }

  private streamName(exp: ExperienceItem): string {
    const d = new Date();
    const date = `${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${String(d.getUTCDate()).padStart(2, '0')}`;
    const hash = (exp.id.length * 7919).toString(16).padStart(8, 'a').slice(0, 8);
    return this.state.provider() === 'aws' ? `${date}/[$LATEST]${hash}${hash}` : `instance-${hash}`;
  }

  private scrollToEnd(): void {
    const el = this.scroller()?.nativeElement;
    if (el) el.scrollTop = el.scrollHeight;
  }
}

interface LogTemplateLine {
  level: Level;
  text: string;
  requestId: string;
  stream: string;
}

function pickWeighted(pool: LogTemplate[]): LogTemplate {
  const total = pool.reduce((s, p) => s + p.weight, 0);
  let r = Math.random() * total;
  for (const p of pool) {
    r -= p.weight;
    if (r <= 0) return p;
  }
  return pool[pool.length - 1];
}

function uuid(): string {
  const hex = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, '0');
  return `${hex()}${hex()}-${hex()}-4${hex().slice(1)}-a${hex().slice(1)}-${hex()}${hex()}${hex()}`;
}

/** CloudWatch filter-pattern-lite: `term` (all), `?term` (any of), `-term` (exclude). */
function parseFilter(raw: string): ParsedFilter {
  const f: ParsedFilter = { all: [], any: [], not: [] };
  for (const tok of raw.trim().split(/\s+/)) {
    if (!tok) continue;
    if (tok.startsWith('?') && tok.length > 1) f.any.push(tok.slice(1).toLowerCase());
    else if (tok.startsWith('-') && tok.length > 1) f.not.push(tok.slice(1).toLowerCase());
    else f.all.push(tok.toLowerCase());
  }
  return f;
}

function matches(text: string, f: ParsedFilter): boolean {
  const s = text.toLowerCase();
  if (!f.all.every((x) => s.includes(x))) return false;
  if (f.any.length > 0 && !f.any.some((x) => s.includes(x))) return false;
  return !f.not.some((x) => s.includes(x));
}

function highlight(text: string, terms: string[]): Segment[] {
  if (terms.length === 0) return [{ text, hit: false }];
  const lower = text.toLowerCase();
  const ranges: [number, number][] = [];
  for (const term of terms) {
    let from = 0;
    let idx: number;
    while ((idx = lower.indexOf(term, from)) !== -1) {
      ranges.push([idx, idx + term.length]);
      from = idx + term.length;
    }
  }
  if (ranges.length === 0) return [{ text, hit: false }];
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  const out: Segment[] = [];
  let pos = 0;
  for (const [s, e] of merged) {
    if (s > pos) out.push({ text: text.slice(pos, s), hit: false });
    out.push({ text: text.slice(s, e), hit: true });
    pos = e;
  }
  if (pos < text.length) out.push({ text: text.slice(pos), hit: false });
  return out;
}
