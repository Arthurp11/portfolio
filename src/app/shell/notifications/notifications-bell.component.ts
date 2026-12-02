import {
  Component,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { CloudProvider } from '../../core/models/portfolio.model';
import { ConsoleStateService } from '../../core/services/console-state.service';
import { I18nService } from '../../core/services/i18n.service';
import { NOTIFICATIONS, NotificationItem, NotificationSeverity } from './notifications.data';

type NotificationFilter = 'all' | 'unread';

const READ_STORAGE_KEY = 'arthur_cloud_notifications_read_v1';
const PANEL_TITLES: Record<CloudProvider, string> = {
  aws: 'AWS Health Dashboard',
  azure: 'Service Health',
  gcp: 'Notifications',
};
const SEVERITY_LABELS: Record<NotificationSeverity, [string, string]> = {
  success: ['Sucesso', 'Success'],
  info: ['Info', 'Info'],
  warning: ['Atenção', 'Warning'],
};

@Component({
  selector: 'app-notifications-bell',
  standalone: true,
  templateUrl: './notifications-bell.component.html',
  styleUrl: './notifications-bell.component.scss',
})
export class NotificationsBellComponent {
  readonly state = inject(ConsoleStateService);
  readonly i18n = inject(I18nService);
  private readonly router = inject(Router);
  private readonly host = inject(ElementRef<HTMLElement>);

  private readonly bellButton = viewChild<ElementRef<HTMLButtonElement>>('bell');

  /** Pinned first, then newest first. */
  readonly items: readonly NotificationItem[] = [...NOTIFICATIONS].sort(
    (a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.date.localeCompare(a.date),
  );

  readonly open = signal(false);
  readonly filter = signal<NotificationFilter>('all');
  readonly readIds = signal<ReadonlySet<string>>(this.loadReadIds());

  readonly unreadCount = computed(() => this.items.filter((n) => !this.readIds().has(n.id)).length);
  readonly visibleItems = computed(() =>
    this.filter() === 'unread' ? this.items.filter((n) => !this.readIds().has(n.id)) : this.items,
  );
  readonly panelTitle = computed(() => PANEL_TITLES[this.state.provider()]);
  readonly relativeFormatter = computed(
    () => new Intl.RelativeTimeFormat(this.state.lang() === 'pt' ? 'pt-BR' : 'en', { numeric: 'auto' }),
  );

  constructor() {
    effect(() => {
      const ids = [...this.readIds()];
      if (typeof localStorage === 'undefined') return;
      try {
        localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(ids));
      } catch {
        // Ignore storage quota errors
      }
    });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (!this.open()) return;
    this.close();
    this.bellButton()?.nativeElement.focus();
  }

  toggle(): void {
    this.open.update((value) => !value);
  }

  close(): void {
    this.open.set(false);
  }

  isUnread(id: string): boolean {
    return !this.readIds().has(id);
  }

  markAllRead(): void {
    this.readIds.set(new Set(this.items.map((n) => n.id)));
  }

  activate(item: NotificationItem): void {
    this.readIds.update((ids) => new Set(ids).add(item.id));
    this.close();

    if (item.route) {
      void this.router.navigate([item.route], { queryParams: item.queryParams });
    } else if (item.url) {
      window.open(item.url, '_blank', 'noopener,noreferrer');
    }
  }

  relativeDate(iso: string): string {
    const target = new Date(`${iso}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Math.round((target.getTime() - today.getTime()) / 86_400_000);
    const rtf = this.relativeFormatter();
    const abs = Math.abs(days);

    if (abs < 30) return rtf.format(days, 'day');
    if (abs < 365) return rtf.format(Math.round(days / 30), 'month');
    return rtf.format(Math.round(days / 365), 'year');
  }

  severityLabel(severity: NotificationSeverity): string {
    return this.i18n.text(...SEVERITY_LABELS[severity]);
  }

  buttonLabel(): string {
    const count = this.unreadCount();
    const base = this.i18n.text('Notificações', 'Notifications');
    if (count === 0) return base;
    const shown = count > 99 ? '99+' : String(count);
    return this.i18n.text(`${shown} ${base.toLowerCase()} não lidas`, `${shown} unread ${base.toLowerCase()}`);
  }

  badgeLabel(): string {
    const count = this.unreadCount();
    return this.i18n.text(`${count} não lidas`, `${count} unread`);
  }

  private loadReadIds(): ReadonlySet<string> {
    if (typeof localStorage === 'undefined') return new Set<string>();
    try {
      const raw = localStorage.getItem(READ_STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : []);
    } catch {
      return new Set<string>();
    }
  }
}
