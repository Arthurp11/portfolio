import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  CLOUD_SERVICES,
  CONTACT_LINKS,
  EXPERIENCES,
  PROFILE_DATA,
  PROJECTS,
  STAT_METRICS,
} from '../../../core/data/portfolio.data';
import { ConsoleStateService } from '../../../core/services/console-state.service';
import { I18nService } from '../../../core/services/i18n.service';

interface ResourceRow {
  name: string;
  type: string;
  route: string;
  query?: Record<string, string>;
  color: string;
  icon: string;
}

const FEATURED_PROJECT_IDS = new Set(['mcp-brasil-api', 'ecommerce-api', 'terraform-azure', 'qrcode-aws-java']);

const COLORS: Record<string, string> = {
  iam: '#0078d4',
  lambda: '#f7a800',
  s3: '#0f9d58',
  cloudwatch: '#8661c5',
  sns: '#d13438',
  billing: '#107c10',
  architecture: '#00a3a3',
};

const ICONS: Record<string, string> = {
  iam: 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z',
  lambda: 'M13 2L5 13h6l-1 9 8-11h-6z',
  s3: 'M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zm0 3v4c0 1.7 3.6 3 8 3s8-1.3 8-3v-4M4 14v3c0 1.7 3.6 3 8 3s8-1.3 8-3v-3',
  cloudwatch: 'M4 19V5M4 19h16M8 15l3-4 3 2 5-6',
  sns: 'M4 6h16v12H4zM4 7l8 6 8-6',
  billing: 'M12 3v18M16 7.5c0-1.4-1.8-2.5-4-2.5s-4 1.1-4 2.5 1.8 2.5 4 2.5 4 1.1 4 2.5-1.8 2.5-4 2.5-4-1.1-4-2.5',
  architecture: 'M3 4h7v6H3zM14 4h7v6h-7zM8.5 14h7v6h-7zM6.5 10v2h11v-2M12 12v2',
};

@Component({
  selector: 'app-azure-home',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="az">
      <!-- Welcome hero -->
      <section class="hero">
        <img class="hero-photo" [src]="profile.photoUrl" [alt]="profile.name" width="96" height="96" />
        <div class="hero-text">
          <h1>{{ i18n.text('Bem-vindo ao Azure!', 'Welcome to Azure!') }}</h1>
          <p class="who">
            <strong>{{ profile.name }}</strong> · {{ i18n.pick(profile.roleTitle) }}
          </p>
          <p class="meta">
            {{ i18n.pick(profile.location) }} ·
            <span class="avail"><span class="dot"></span>{{ i18n.pick(profile.availability) }}</span>
          </p>
          <p class="summary">{{ i18n.pick(profile.summary) }}</p>
          <div class="hero-actions">
            <a class="btn primary" routerLink="/services/sns">{{ i18n.text('Contato', 'Contact') }}</a>
            <button type="button" class="btn" (click)="openResume()">
              {{ i18n.text('Ver currículo', 'View resume') }}
            </button>
          </div>
        </div>
      </section>

      <!-- Azure services -->
      <section>
        <h2>{{ i18n.text('Serviços do Azure', 'Azure services') }}</h2>
        <div class="svc-row">
          <a class="svc" routerLink="/services/sns">
            <span class="tile create">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            </span>
            <span class="lbl">{{ i18n.text('Criar um recurso', 'Create a resource') }}</span>
          </a>
          @for (svc of services; track svc.key) {
            <a class="svc" [routerLink]="svc.route">
              <span class="tile" [style.background]="color(svc.key)">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon(svc.key)" /></svg>
              </span>
              <span class="lbl">{{ state.meta(svc).name }}</span>
            </a>
          }
          <a class="svc" routerLink="/services/architecture">
            <span class="tile more">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </span>
            <span class="lbl">{{ i18n.text('Mais serviços', 'More services') }} →</span>
          </a>
        </div>
      </section>

      <!-- Resources -->
      <section>
        <div class="head">
          <h2>{{ i18n.text('Recursos', 'Resources') }}</h2>
          <a class="link" routerLink="/services/lambda">{{ i18n.text('Ver tudo', 'See all') }}</a>
        </div>
        <div class="tabs" role="tablist">
          <button type="button" role="tab" [class.active]="tab() === 'recent'" [attr.aria-selected]="tab() === 'recent'" (click)="tab.set('recent')">
            {{ i18n.text('Recentes', 'Recent') }}
          </button>
          <button type="button" role="tab" [class.active]="tab() === 'favorite'" [attr.aria-selected]="tab() === 'favorite'" (click)="tab.set('favorite')">
            {{ i18n.text('Favoritos', 'Favorite') }}
          </button>
        </div>
        <div class="table" role="table">
          <div class="tr th" role="row">
            <span role="columnheader">{{ i18n.text('Nome', 'Name') }}</span>
            <span role="columnheader">{{ i18n.text('Tipo', 'Type') }}</span>
            <span role="columnheader">{{ i18n.text('Última visualização', 'Last viewed') }}</span>
          </div>
          @for (row of rows(); track row.type + row.name; let i = $index) {
            <div class="tr" role="row">
              <span class="name" role="cell" [attr.data-label]="i18n.text('Nome', 'Name')">
                <span class="mini" [style.background]="row.color">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="row.icon" /></svg>
                </span>
                <a class="link" [routerLink]="row.route" [queryParams]="row.query">{{ row.name }}</a>
              </span>
              <span role="cell" [attr.data-label]="i18n.text('Tipo', 'Type')">{{ row.type }}</span>
              <span role="cell" class="muted" [attr.data-label]="i18n.text('Última visualização', 'Last viewed')">
                {{ tab() === 'recent' ? (i === 0 ? i18n.text('Agora', 'Just now') : i18n.text('Recentemente', 'Recently')) : '—' }}
              </span>
            </div>
          }
        </div>
      </section>

      <!-- Navigate -->
      <section>
        <h2>{{ i18n.text('Navegar', 'Navigate') }}</h2>
        <div class="nav">
          <a class="nav-item" routerLink="/services/iam" [attr.title]="state.accountValue()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></svg>
            <span>{{ i18n.text('Assinaturas', 'Subscriptions') }}</span>
            <small class="muted">{{ state.accountValue() }}</small>
          </a>
          <a class="nav-item" routerLink="/services/s3">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h7l2 2h9v11H3z" /></svg>
            <span>{{ i18n.text('Grupos de recursos', 'Resource groups') }}</span>
          </a>
          <a class="nav-item" routerLink="/services/lambda">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /></svg>
            <span>{{ i18n.text('Todos os recursos', 'All resources') }}</span>
          </a>
          <a class="nav-item" routerLink="/services/cloudwatch">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h8v10H3zM13 3h8v6h-8zM13 11h8v10h-8zM3 15h8v6H3z" /></svg>
            <span>Dashboard</span>
          </a>
        </div>
      </section>

      <!-- Tools -->
      <section>
        <h2>{{ i18n.text('Ferramentas', 'Tools') }}</h2>
        <div class="tools">
          <button type="button" class="tool" (click)="openResume()">
            <span class="tile" style="background:#0078d4"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7" /></svg></span>
            <strong>{{ i18n.text('Currículo', 'Resume') }}</strong>
            <span class="muted">{{ i18n.text('Abrir a versão clássica do CV.', 'Open the classic CV view.') }}</span>
          </button>
          <a class="tool" routerLink="/services/cloudwatch">
            <span class="tile" style="background:#8661c5"><svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon('cloudwatch')" /></svg></span>
            <strong>Azure Monitor</strong>
            <span class="muted">
              <b class="metric">{{ metric.value }}</b> {{ i18n.pick(metric.label) }}
            </span>
          </a>
          <a class="tool" routerLink="/services/billing">
            <span class="tile" style="background:#107c10"><svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon('billing')" /></svg></span>
            <strong>Cost Management</strong>
            <span class="muted">{{ i18n.text('Ver custos e formação.', 'View costs and background.') }}</span>
          </a>
          <button type="button" class="tool" (click)="state.setCloudShellOpen(true)">
            <span class="tile" style="background:#323130"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM7 9l3 3-3 3M12 15h5" /></svg></span>
            <strong>Cloud Shell</strong>
            <span class="muted">{{ i18n.text('Abrir terminal interativo.', 'Open interactive shell.') }}</span>
          </button>
        </div>
      </section>

      <!-- Useful links -->
      <section class="links">
        <h2>{{ i18n.text('Links úteis', 'Useful links') }}</h2>
        <div class="cols">
          <ul>
            @for (c of contacts; track c.id) {
              <li><a class="link" [href]="c.href" target="_blank" rel="noopener">{{ i18n.pick(c.label) }}</a> <span class="muted">{{ c.value }}</span></li>
            }
          </ul>
          <ul>
            @for (p of featuredProjects; track p.id) {
              <li><a class="link" [href]="p.repoUrl" target="_blank" rel="noopener">{{ p.repoName }}</a> <span class="muted">{{ i18n.pick(p.name) }}</span></li>
            }
          </ul>
        </div>
      </section>
    </div>
  `,
  styles: `
    :host {
      display: block;
      --az-link: #4ea6f5;
      --az-border: #3b3a39;
      font-family: 'Segoe UI', 'Segoe UI Web (West European)', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif;
      color: var(--cs-text-primary);
    }
    :host-context([data-theme='light']) {
      --az-link: #0078d4;
      --az-border: #e1dfdd;
    }
    .az { max-width: 1180px; margin: 0 auto; padding: 24px 24px 48px; display: flex; flex-direction: column; gap: 32px; }
    h1 { font-size: 24px; font-weight: 600; margin: 0 0 8px; }
    h2 { font-size: 16px; font-weight: 600; margin: 0 0 14px; }
    p { margin: 0; }
    .muted { color: var(--cs-text-secondary); }
    .link, .nav-item { color: var(--az-link); text-decoration: none; }
    .link:hover, .nav-item:hover span { text-decoration: underline; }
    svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }

    .hero { border: 1px solid var(--az-border); border-radius: 2px; padding: 20px 24px; background: var(--cs-bg-surface); border-left: 4px solid #0078d4; }
    .hero { display: flex; align-items: flex-start; gap: 20px; }
    .hero-photo { width: 96px; height: 96px; border-radius: 50%; object-fit: cover; flex-shrink: 0; border: 2px solid var(--az-border); }
    .hero-text { min-width: 0; }
    @media (max-width: 600px) { .hero { flex-direction: column; } .hero-photo { width: 72px; height: 72px; } }
    .who { font-size: 15px; margin-bottom: 4px; }
    .meta { font-size: 13px; color: var(--cs-text-secondary); margin-bottom: 10px; }
    .avail { display: inline-flex; align-items: center; gap: 6px; }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: #3fb950; }
    .summary { font-size: 13px; line-height: 1.55; max-width: 860px; color: var(--cs-text-secondary); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    .hero-actions { display: flex; gap: 8px; margin-top: 16px; flex-wrap: wrap; }
    .btn { font: inherit; font-size: 14px; padding: 6px 16px; border-radius: 2px; border: 1px solid var(--az-border); background: transparent; color: var(--cs-text-primary); cursor: pointer; text-decoration: none; }
    .btn:hover { background: var(--cs-bg-surface-alt); }
    .btn.primary { background: #0078d4; border-color: #0078d4; color: #fff; }
    .btn.primary:hover { background: #106ebe; }

    .svc-row { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 6px; }
    .svc { display: flex; flex-direction: column; align-items: center; gap: 8px; width: 104px; flex: 0 0 104px; padding: 8px 4px; text-decoration: none; color: var(--cs-text-primary); border-radius: 2px; }
    .svc:hover { background: var(--cs-bg-surface-alt); }
    .lbl { font-size: 12px; text-align: center; line-height: 1.3; }
    .tile { width: 44px; height: 44px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; color: #fff; flex: none; }
    .tile.create { background: transparent; color: #0078d4; border: 1px solid var(--az-border); }
    .tile.more { background: var(--cs-bg-surface-alt); color: var(--az-link); }
    :host-context([data-theme='dark']) .tile.create { color: var(--az-link); }

    .head { display: flex; justify-content: space-between; align-items: baseline; }
    .head h2 { margin-bottom: 8px; }
    .tabs { display: flex; gap: 20px; border-bottom: 1px solid var(--az-border); margin-bottom: 4px; }
    .tabs button { font: inherit; font-size: 14px; background: none; border: 0; border-bottom: 2px solid transparent; padding: 6px 0; color: var(--cs-text-secondary); cursor: pointer; margin-bottom: -1px; }
    .tabs button.active { color: var(--cs-text-primary); border-bottom-color: #0078d4; }
    .tr { display: grid; grid-template-columns: 2fr 1.4fr 1fr; gap: 12px; align-items: center; padding: 8px 4px; border-bottom: 1px solid var(--az-border); font-size: 13px; }
    .tr:not(.th):hover { background: var(--cs-bg-surface-alt); }
    .th { color: var(--cs-text-secondary); font-size: 12px; }
    .name { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .name a { overflow-wrap: anywhere; }
    .mini { width: 22px; height: 22px; border-radius: 2px; display: inline-flex; align-items: center; justify-content: center; color: #fff; flex: none; }
    .mini svg { width: 14px; height: 14px; }

    .nav { display: flex; flex-wrap: wrap; gap: 8px 32px; }
    .nav-item { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; }
    .nav-item svg { width: 18px; height: 18px; }
    .nav-item small { font-size: 11px; }

    .tools { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
    .tool { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; text-align: left; font: inherit; font-size: 13px; padding: 16px; border: 1px solid var(--az-border); border-radius: 2px; background: var(--cs-bg-surface); color: var(--cs-text-primary); text-decoration: none; cursor: pointer; }
    .tool:hover { border-color: var(--az-link); }
    .tool .tile { border-radius: 2px; }
    .tool strong { font-size: 14px; font-weight: 600; }
    .metric { font-size: 15px; color: var(--cs-text-primary); }

    .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; font-size: 13px; }
    li { overflow-wrap: anywhere; }

    @media (max-width: 800px) {
      .az { padding: 16px 12px 40px; }
      .tools, .cols { grid-template-columns: 1fr; }
      .th { display: none; }
      .tr { grid-template-columns: 1fr; gap: 2px; padding: 10px 4px; }
      .tr [data-label]:not(.name)::before { content: attr(data-label) ': '; color: var(--cs-text-secondary); }
    }
  `,
})
export class AzureHomeComponent implements OnInit {
  readonly state = inject(ConsoleStateService);
  readonly i18n = inject(I18nService);

  readonly profile = PROFILE_DATA;
  readonly services = CLOUD_SERVICES.filter((s) => s.key !== 'home');
  readonly contacts = CONTACT_LINKS.filter((c) => c.id !== 'phone');
  readonly featuredProjects = PROJECTS.filter((p) => FEATURED_PROJECT_IDS.has(p.id));
  readonly metric = STAT_METRICS[0];

  readonly tab = signal<'recent' | 'favorite'>('recent');

  readonly rows = computed<ResourceRow[]>(() => {
    const projectRow = (p: (typeof PROJECTS)[number]): ResourceRow => ({
      name: this.state.bucketId(p),
      type: this.i18n.text('Contêiner de armazenamento', 'Storage container'),
      route: '/services/s3',
      query: { bucket: p.id },
      color: COLORS['s3'],
      icon: ICONS['s3'],
    });
    const expRow = (e: (typeof EXPERIENCES)[number]): ResourceRow => ({
      name: this.state.functionName(e),
      type: 'Function App',
      route: '/services/lambda',
      query: { fn: e.id },
      color: COLORS['lambda'],
      icon: ICONS['lambda'],
    });

    if (this.tab() === 'favorite') {
      return [expRow(EXPERIENCES[0]), ...this.featuredProjects.slice(0, 3).map(projectRow)];
    }

    const svcRows = this.state
      .recentlyVisited()
      .filter((k) => k !== 'home')
      .map((k): ResourceRow => {
        const svc = this.state.getServiceMeta(k);
        const m = this.state.meta(svc);
        return {
          name: m.name,
          type: this.i18n.pick(m.category),
          route: svc.route,
          color: COLORS[k] ?? '#0078d4',
          icon: ICONS[k] ?? ICONS['iam'],
        };
      });
    return [
      ...svcRows,
      ...EXPERIENCES.slice(0, 3).map(expRow),
      ...this.featuredProjects.slice(0, 3).map(projectRow),
    ];
  });

  color(key: string): string {
    return COLORS[key] ?? '#0078d4';
  }

  icon(key: string): string {
    return ICONS[key] ?? ICONS['iam'];
  }

  openResume(): void {
    this.state.setViewMode('cv');
  }

  ngOnInit(): void {
    this.state.recordVisit('home');
  }
}
