import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  CLOUD_SERVICES,
  EXPERIENCES,
  PROFILE_DATA,
  PROJECTS,
  SKILL_GROUPS,
  STAT_METRICS,
} from '../../../core/data/portfolio.data';
import { ConsoleStateService } from '../../../core/services/console-state.service';
import { I18nService } from '../../../core/services/i18n.service';

type GcpTab = 'dashboard' | 'activity' | 'recommendations';

const ICON_COLORS = ['#1a73e8', '#ea4335', '#f9ab00', '#1e8e3e'];

@Component({
  selector: 'app-gcp-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './gcp-home.component.html',
  styleUrl: './gcp-home.component.scss',
})
export class GcpHomeComponent implements OnInit {
  readonly state = inject(ConsoleStateService);
  readonly i18n = inject(I18nService);

  readonly profile = PROFILE_DATA;
  readonly experiences = EXPERIENCES;
  readonly projects = PROJECTS;
  readonly metrics = STAT_METRICS;
  readonly services = CLOUD_SERVICES.filter((s) => s.key !== 'home');

  readonly projectNumber = PROFILE_DATA.accountId.replace(/\D/g, '');

  readonly tabs: { id: GcpTab; pt: string; en: string }[] = [
    { id: 'dashboard', pt: 'Painel', en: 'Dashboard' },
    { id: 'activity', pt: 'Atividade', en: 'Activity' },
    { id: 'recommendations', pt: 'Recomendações', en: 'Recommendations' },
  ];
  readonly tab = signal<GcpTab>('dashboard');

  readonly resources = [
    { route: '/services/lambda', pt: 'Funções Cloud Run', en: 'Cloud Run functions', count: EXPERIENCES.length },
    { route: '/services/s3', pt: 'Buckets do Cloud Storage', en: 'Cloud Storage buckets', count: PROJECTS.length },
    { route: '/services/iam', pt: 'Papéis do IAM', en: 'IAM roles', count: SKILL_GROUPS.length },
  ];

  readonly selectedMetricId = signal(STAT_METRICS[0]?.id ?? '');
  readonly selectedMetric = computed(
    () => STAT_METRICS.find((m) => m.id === this.selectedMetricId()) ?? STAT_METRICS[0],
  );

  /** Chart geometry in a 300x120 viewBox. */
  readonly chartPoints = computed(() => {
    const bars = this.selectedMetric()?.bars ?? [];
    if (bars.length === 0) return [] as { x: number; y: number }[];
    const max = Math.max(...bars, 1);
    const step = bars.length > 1 ? 280 / (bars.length - 1) : 0;
    return bars.map((b, i) => ({ x: 10 + i * step, y: 105 - (b / max) * 85 }));
  });
  readonly linePath = computed(() =>
    this.chartPoints().map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
  );
  readonly areaPath = computed(() => {
    const pts = this.chartPoints();
    if (pts.length === 0) return '';
    return `${this.linePath()} L${pts[pts.length - 1].x.toFixed(1)},110 L${pts[0].x.toFixed(1)},110 Z`;
  });

  ngOnInit(): void {
    this.state.recordVisit('home');
  }

  iconColor(index: number): string {
    return ICON_COLORS[index % ICON_COLORS.length];
  }

  openShell(): void {
    this.state.setCloudShellOpen(true);
  }
}
