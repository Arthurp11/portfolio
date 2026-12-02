import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Localized } from '../../../core/models/portfolio.model';
import { ConsoleStateService } from '../../../core/services/console-state.service';
import { I18nService } from '../../../core/services/i18n.service';

type AreaKey = 'backend' | 'frontend' | 'cloud' | 'database' | 'ai';
type CompanyKey = 'coinpel' | 'sigales' | 'acanto';
type GroupBy = 'area' | 'company';

interface Series {
  key: string;
  label: Localized;
  color: string;
}

interface Job {
  company: CompanyKey;
  start: number; // year*12 + month(0-based)
  end: number;
  /** Estimated % of time per area (illustrative). */
  mix: Record<AreaKey, number>;
}

const ym = (y: number, m: number) => y * 12 + (m - 1);
const HOURS_PER_MONTH = 160;
const YEARS = [2022, 2023, 2024, 2025, 2026];

const AREAS: Series[] = [
  { key: 'backend', label: { pt: 'Back-end', en: 'Back-end' }, color: 'var(--cs-accent)' },
  { key: 'frontend', label: { pt: 'Front-end', en: 'Front-end' }, color: 'var(--cs-success)' },
  { key: 'cloud', label: { pt: 'Cloud / DevOps', en: 'Cloud / DevOps' }, color: 'var(--cs-brand)' },
  { key: 'database', label: { pt: 'Bancos de dados', en: 'Databases' }, color: 'var(--bill-purple)' },
  { key: 'ai', label: { pt: 'IA / MCP', en: 'AI / MCP' }, color: 'var(--bill-pink)' },
];

const COMPANIES: Series[] = [
  { key: 'coinpel', label: { pt: 'COINPEL', en: 'COINPEL' }, color: 'var(--cs-accent)' },
  { key: 'sigales', label: { pt: 'Sigales', en: 'Sigales' }, color: 'var(--bill-purple)' },
  { key: 'acanto', label: { pt: 'Acanto', en: 'Acanto' }, color: 'var(--cs-brand)' },
];

const JOBS: Job[] = [
  { company: 'coinpel', start: ym(2022, 10), end: ym(2024, 10), mix: { backend: 45, frontend: 35, cloud: 5, database: 15, ai: 0 } },
  { company: 'sigales', start: ym(2025, 1), end: ym(2025, 7), mix: { backend: 65, frontend: 10, cloud: 5, database: 20, ai: 0 } },
  { company: 'acanto', start: ym(2025, 2), end: ym(2026, 2) - 1, mix: { backend: 30, frontend: 40, cloud: 5, database: 25, ai: 0 } },
  { company: 'acanto', start: ym(2026, 2), end: ym(2026, 12), mix: { backend: 35, frontend: 20, cloud: 25, database: 10, ai: 10 } },
];

export interface YearColumn {
  year: number;
  total: number;
  values: Record<string, number>;
}

export interface BreakdownRow {
  series: Series;
  hours: number;
  share: number;
  trend: number; // delta in share points, last year vs previous
}

@Component({
  selector: 'app-billing-service',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './billing-service.component.html',
  styleUrl: './billing-service.component.scss',
})
export class BillingServiceComponent implements OnInit {
  readonly state = inject(ConsoleStateService);
  readonly i18n = inject(I18nService);

  readonly serviceMeta = computed(() => this.state.meta(this.state.getServiceMeta('billing')));
  readonly contactName = computed(() => this.state.terms().linkContact);

  readonly groupBy = signal<GroupBy>('area');
  readonly hovered = signal<{ col: number; key: string | null } | null>(null);

  // Chart geometry
  readonly W = 640;
  readonly H = 320;
  readonly pad = { l: 52, r: 16, t: 14, b: 34 };
  readonly barW = 56;

  readonly series = computed<Series[]>(() => (this.groupBy() === 'area' ? AREAS : COMPANIES));

  private readonly dataset = computed(() => this.compute(this.groupBy()));
  readonly columns = computed(() => this.dataset());
  private readonly areaColumns = computed(() => this.compute('area'));

  readonly yMax = computed(() => {
    const max = Math.max(...this.columns().map((c) => c.total));
    return Math.ceil(max / 500) * 500;
  });
  readonly ticks = computed(() => {
    const max = this.yMax();
    return [0, 1, 2, 3, 4].map((i) => (max / 4) * i);
  });

  readonly totalHours = computed(() => this.areaColumns().reduce((a, c) => a + c.total, 0));

  readonly rows = computed<BreakdownRow[]>(() => {
    const cols = this.columns();
    const total = this.totalHours();
    const last = cols[cols.length - 1];
    const prev = cols[cols.length - 2];
    return this.series()
      .map((s) => {
        const hours = cols.reduce((a, c) => a + c.values[s.key], 0);
        const share = (hours / total) * 100;
        const trend = (last.values[s.key] / last.total) * 100 - (prev.values[s.key] / prev.total) * 100;
        return { series: s, hours, share, trend };
      })
      .sort((a, b) => b.hours - a.hours);
  });

  readonly topService = computed(() => {
    const cols = this.areaColumns();
    const totals = AREAS.map((s) => ({ s, h: cols.reduce((a, c) => a + c.values[s.key], 0) }));
    return totals.sort((a, b) => b.h - a.h)[0];
  });

  readonly forecast = computed(() => {
    const job = JOBS[JOBS.length - 1];
    const entries = AREAS.map((s) => ({ s, h: Math.round((HOURS_PER_MONTH * job.mix[s.key as AreaKey]) / 100) }));
    return entries.filter((e) => e.h > 0).sort((a, b) => b.h - a.h);
  });

  readonly tooltip = computed(() => {
    const h = this.hovered();
    if (!h) return null;
    const col = this.columns()[h.col];
    const items = this.series().map((s) => ({ s, v: Math.round(col.values[s.key]) }));
    const x = (this.barX(h.col) + this.barW / 2) / this.W;
    return { year: col.year, total: Math.round(col.total), items, left: x * 100, key: h.key };
  });

  ngOnInit(): void {
    this.state.recordVisit('billing');
  }

  setGroup(g: GroupBy): void {
    this.groupBy.set(g);
    this.hovered.set(null);
  }

  barX(i: number): number {
    const inner = this.W - this.pad.l - this.pad.r;
    const slot = inner / YEARS.length;
    return this.pad.l + slot * i + (slot - this.barW) / 2;
  }

  yFor(v: number): number {
    const inner = this.H - this.pad.t - this.pad.b;
    return this.H - this.pad.b - (v / this.yMax()) * inner;
  }

  /** Returns y/height for each segment of a stacked column. */
  segments(col: YearColumn) {
    let acc = 0;
    return this.series()
      .map((s) => {
        const v = col.values[s.key];
        const y1 = this.yFor(acc + v);
        const y0 = this.yFor(acc);
        acc += v;
        return { s, v, y: y1, h: Math.max(0, y0 - y1) };
      })
      .filter((seg) => seg.h > 0);
  }

  label(s: Series): string {
    return this.i18n.pick(s.label);
  }

  fmt(n: number): string {
    return Math.round(n).toLocaleString(this.state.lang() === 'pt' ? 'pt-BR' : 'en-US');
  }

  trendLabel(delta: number): string {
    if (Math.abs(delta) < 1) return this.i18n.text('estável', 'flat');
    return `${delta > 0 ? '+' : ''}${delta.toFixed(0)} pp`;
  }

  private compute(group: GroupBy): YearColumn[] {
    const keys = (group === 'area' ? AREAS : COMPANIES).map((s) => s.key);
    const cols: YearColumn[] = YEARS.map((year) => ({
      year,
      total: 0,
      values: Object.fromEntries(keys.map((k) => [k, 0])),
    }));
    for (let col = 0; col < YEARS.length; col++) {
      for (let m = 0; m < 12; m++) {
        const t = ym(YEARS[col], m + 1);
        const active = JOBS.filter((j) => t >= j.start && t <= j.end);
        if (!active.length) continue;
        const share = HOURS_PER_MONTH / active.length;
        for (const j of active) {
          if (group === 'company') {
            cols[col].values[j.company] += share;
          } else {
            for (const a of AREAS) cols[col].values[a.key] += (share * j.mix[a.key as AreaKey]) / 100;
          }
          cols[col].total += share;
        }
      }
    }
    return cols;
  }
}
