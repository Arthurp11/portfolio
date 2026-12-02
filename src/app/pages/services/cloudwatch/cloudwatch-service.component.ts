import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { EXPERIENCES, STAT_METRICS } from '../../../core/data/portfolio.data';
import { ExperienceItem, Localized } from '../../../core/models/portfolio.model';
import { ConsoleStateService } from '../../../core/services/console-state.service';
import { I18nService } from '../../../core/services/i18n.service';
import { CloudWatchLogsComponent } from './logs/cloudwatch-logs.component';

export type LogLevel = 'PROD' | 'ARCH' | 'AI/MCP' | 'FINTECH';
export type LogFilter = 'ALL' | LogLevel;

export interface CareerLogEntry {
  id: string;
  period: Localized;
  stream: string;
  company: string;
  level: LogLevel;
  message: Localized;
}

const BULLET_LEVEL_MAP: Record<string, LogLevel[]> = {
  'acanto-fullstack': ['PROD', 'FINTECH', 'ARCH', 'PROD', 'ARCH', 'FINTECH', 'AI/MCP', 'PROD'],
  'acanto-intern': ['PROD', 'ARCH'],
  'sigales-intern': ['FINTECH', 'FINTECH', 'ARCH'],
  'coinpel-intern': ['ARCH', 'PROD'],
};

@Component({
  selector: 'app-cloudwatch-service',
  standalone: true,
  imports: [CloudWatchLogsComponent],
  templateUrl: './cloudwatch-service.component.html',
  styleUrl: './cloudwatch-service.component.scss',
})
export class CloudwatchServiceComponent implements OnInit {
  readonly state = inject(ConsoleStateService);
  readonly i18n = inject(I18nService);

  readonly serviceMeta = computed(() => {
    const def = this.state.getServiceMeta('cloudwatch');
    return this.state.meta(def);
  });

  readonly metrics = STAT_METRICS;
  readonly logFilters: LogFilter[] = ['ALL', 'PROD', 'ARCH', 'AI/MCP', 'FINTECH'];
  readonly activeLevel = signal<LogFilter>('ALL');

  readonly logStream = computed<CareerLogEntry[]>(() => {
    this.state.provider();
    return EXPERIENCES.flatMap((exp) => this.mapExperienceLogs(exp));
  });

  readonly filteredLogs = computed(() => {
    const level = this.activeLevel();
    const entries = this.logStream();
    return level === 'ALL' ? entries : entries.filter((entry) => entry.level === level);
  });

  ngOnInit(): void {
    this.state.recordVisit('cloudwatch');
  }

  setLevel(level: LogFilter): void {
    this.activeLevel.set(level);
  }

  countForLevel(level: LogFilter): number {
    const entries = this.logStream();
    return level === 'ALL' ? entries.length : entries.filter((e) => e.level === level).length;
  }

  levelBadgeClass(level: LogLevel): string {
    switch (level) {
      case 'PROD':
        return 'cs-badge-success';
      case 'ARCH':
        return 'cs-badge-info';
      case 'AI/MCP':
        return 'cs-badge-warning';
      case 'FINTECH':
        return 'cs-badge-neutral';
    }
  }

  barX(index: number): number {
    return 12 + index * 34;
  }

  barHeight(value: number): number {
    return Math.max(4, Math.round((value / 100) * 46));
  }

  barY(value: number): number {
    return 56 - this.barHeight(value);
  }

  pointX(index: number): number {
    return this.barX(index) + 9;
  }

  polylinePoints(bars: number[]): string {
    return bars.map((val, idx) => `${this.pointX(idx)},${this.barY(val)}`).join(' ');
  }

  private mapExperienceLogs(exp: ExperienceItem): CareerLogEntry[] {
    const levels = BULLET_LEVEL_MAP[exp.id] ?? [];
    const stream = this.state.functionName(exp);

    return exp.bullets.pt.map((ptText, index) => ({
      id: `${exp.id}-${index}`,
      period: exp.period,
      stream,
      company: exp.company,
      level: levels[index] ?? 'PROD',
      message: {
        pt: ptText,
        en: exp.bullets.en[index] ?? ptText,
      },
    }));
  }
}
