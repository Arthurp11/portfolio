import {
  ChangeDetectionStrategy,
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
import { CONTACT_LINKS } from '../../core/data/portfolio.data';
import { GlobalSearchService } from '../../core/services/global-search.service';
import { ConsoleStateService } from '../../core/services/console-state.service';
import { CommandPaletteService } from './command-palette.service';

interface Segment {
  text: string;
  hit: boolean;
}

interface PaletteEntry {
  id: string;
  kind: 'action' | 'result';
  group: string;
  icon: string;
  label: string;
  sublabel: string;
  labelSegs: Segment[];
  subSegs: Segment[];
  route?: string;
  queryParams?: Record<string, string>;
}

interface RecentRecord {
  id: string;
  kind: 'action' | 'result';
  icon: string;
  label: string;
  sublabel: string;
  route?: string;
  queryParams?: Record<string, string>;
}

interface ActionDef {
  id: string;
  icon: string;
  label: string;
  sublabel: string;
  run: () => void;
  keepOpen?: boolean;
}

const RECENT_KEY = 'arthur_command_palette_recent_v1';
const TYPE_ICON: Record<string, string> = { service: '▣', experience: 'ƒ', project: '◧', skill: '◆' };

function norm(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Per-character normalization keeps indexes aligned with the original string. */
function normAligned(value: string): string {
  let out = '';
  for (const ch of value) out += norm(ch)[0] ?? ch;
  return out;
}

function highlight(text: string, terms: string[]): Segment[] {
  if (!terms.length) return [{ text, hit: false }];
  const n = normAligned(text);
  const flags = new Array<boolean>(text.length).fill(false);
  for (const term of terms) {
    let from = 0;
    let idx: number;
    while ((idx = n.indexOf(term, from)) !== -1) {
      for (let i = idx; i < idx + term.length; i++) flags[i] = true;
      from = idx + term.length;
    }
  }
  const segs: Segment[] = [];
  for (let i = 0; i < text.length; i++) {
    const last = segs[segs.length - 1];
    if (last && last.hit === flags[i]) last.text += text[i];
    else segs.push({ text: text[i], hit: flags[i] });
  }
  return segs;
}

/** Subsequence fuzzy score; -1 when no match. Higher is better. */
function fuzzy(query: string, target: string): number {
  const q = norm(query).replace(/\s+/g, '');
  const t = norm(target);
  if (!q) return 0;
  const sub = t.indexOf(q);
  if (sub !== -1) return 1000 - sub;
  let qi = 0;
  let score = 0;
  let prev = -2;
  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] === q[qi]) {
      score += prev === i - 1 ? 5 : 1;
      prev = i;
      qi++;
    }
  }
  return qi === q.length ? score : -1;
}

import { OnboardingTourService } from '../onboarding-tour/onboarding-tour.service';
@Component({
  selector: 'app-command-palette',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './command-palette.component.html',
  styleUrl: './command-palette.component.scss',
})
export class CommandPaletteComponent {
  private readonly state = inject(ConsoleStateService);
  private readonly search = inject(GlobalSearchService);
  private readonly router = inject(Router);
  private readonly palette = inject(CommandPaletteService);
  private readonly tour = inject(OnboardingTourService);

  readonly isOpen = this.palette.isOpen;
  readonly query = signal('');
  readonly activeIndex = signal(0);
  readonly copied = signal(false);
  private readonly recent = signal<RecentRecord[]>(this.loadRecent());

  private readonly inputRef = viewChild<ElementRef<HTMLInputElement>>('input');
  private readonly listRef = viewChild<ElementRef<HTMLElement>>('list');
  private previousFocus: HTMLElement | null = null;
  private copiedTimer: ReturnType<typeof setTimeout> | undefined;

  readonly pt = computed(() => this.state.lang() === 'pt');
  readonly isActionsMode = computed(() => this.query().trimStart().startsWith('>'));

  readonly placeholder = computed(() =>
    this.pt() ? 'Buscar ou digite > para comandos…' : 'Search or type > for commands…',
  );

  private readonly actions = computed<ActionDef[]>(() => {
    const pt = this.pt();
    const t = (p: string, e: string) => (pt ? p : e);
    const email = CONTACT_LINKS.find((c) => c.id === 'email');
    const gh = CONTACT_LINKS.find((c) => c.id === 'github');
    const li = CONTACT_LINKS.find((c) => c.id === 'linkedin');
    const list: ActionDef[] = [
      { id: 'prov-aws', icon: '☁', label: t('Mudar para AWS', 'Switch to AWS'), sublabel: t('Provedor', 'Provider'), run: () => this.state.setProvider('aws') },
      { id: 'prov-azure', icon: '☁', label: t('Mudar para Azure', 'Switch to Azure'), sublabel: t('Provedor', 'Provider'), run: () => this.state.setProvider('azure') },
      { id: 'prov-gcp', icon: '☁', label: t('Mudar para Google Cloud', 'Switch to Google Cloud'), sublabel: t('Provedor', 'Provider'), run: () => this.state.setProvider('gcp') },
      { id: 'theme-dark', icon: '◐', label: t('Tema: escuro', 'Theme: dark'), sublabel: t('Aparência', 'Appearance'), run: () => this.state.setTheme('dark') },
      { id: 'theme-light', icon: '◑', label: t('Tema: claro', 'Theme: light'), sublabel: t('Aparência', 'Appearance'), run: () => this.state.setTheme('light') },
      { id: 'lang-pt', icon: 'A', label: t('Idioma: Português', 'Language: Português'), sublabel: t('Idioma', 'Language'), run: () => this.state.setLanguage('pt') },
      { id: 'lang-en', icon: 'A', label: t('Idioma: English', 'Language: English'), sublabel: t('Idioma', 'Language'), run: () => this.state.setLanguage('en') },
      { id: 'shell', icon: '>_', label: t('Abrir CloudShell', 'Open CloudShell'), sublabel: t('Terminal', 'Terminal'), run: () => this.state.setCloudShellOpen(true) },
      { id: 'tour', icon: '?', label: t('Fazer o tour guiado', 'Take the guided tour'), sublabel: t('Ajuda', 'Help'), run: () => setTimeout(() => this.tour.start(), 150) },
      { id: 'sidebar', icon: '☰', label: t('Alternar barra lateral', 'Toggle sidebar'), sublabel: t('Layout', 'Layout'), run: () => this.state.toggleSidebar() },
      {
        id: 'cv',
        icon: '▤',
        label: t('Ver CV clássico', 'View classic CV'),
        sublabel: t('Visualização', 'View'),
        run: () => {
          this.state.setViewMode('cv');
          void this.router.navigate(['/cv']);
        },
      },
    ];
    if (email) {
      list.push({
        id: 'copy-email',
        icon: '⧉',
        label: t('Copiar e-mail', 'Copy email'),
        sublabel: email.value,
        keepOpen: true,
        run: () => this.copyEmail(email.value),
      });
    }
    if (gh) list.push({ id: 'open-github', icon: '↗', label: t('Abrir GitHub', 'Open GitHub'), sublabel: gh.value, run: () => this.openExternal(gh.href) });
    if (li) list.push({ id: 'open-linkedin', icon: '↗', label: t('Abrir LinkedIn', 'Open LinkedIn'), sublabel: li.value, run: () => this.openExternal(li.href) });
    return list;
  });

  private static readonly SUGGESTED = ['prov-aws', 'theme-light', 'shell', 'copy-email'];

  private actionEntry(a: ActionDef, group: string, terms: string[] = []): PaletteEntry {
    return {
      id: a.id,
      kind: 'action',
      group,
      icon: a.icon,
      label: a.label,
      sublabel: a.sublabel,
      labelSegs: highlight(a.label, terms),
      subSegs: [{ text: a.sublabel, hit: false }],
    };
  }

  readonly entries = computed<PaletteEntry[]>(() => {
    const pt = this.pt();
    const raw = this.query();
    const trimmed = raw.trimStart();

    if (trimmed.startsWith('>')) {
      const q = trimmed.slice(1).trim();
      const group = pt ? 'Comandos' : 'Commands';
      const terms = norm(q).split(/\s+/).filter(Boolean);
      return this.actions()
        .map((a) => ({ a, s: Math.max(fuzzy(q, a.label), fuzzy(q, `${a.label} ${a.sublabel}`) - 1) }))
        .filter((x) => x.s >= 0)
        .sort((x, y) => y.s - x.s)
        .map((x) => this.actionEntry(x.a, group, terms));
    }

    if (!trimmed) {
      const out: PaletteEntry[] = [];
      const actions = this.actions();
      for (const r of this.recent()) {
        const act = r.kind === 'action' ? actions.find((a) => a.id === r.id) : undefined;
        if (r.kind === 'action' && !act) continue;
        const label = act ? act.label : r.label;
        const sub = act ? act.sublabel : r.sublabel;
        out.push({
          id: r.id,
          kind: r.kind,
          group: pt ? 'Recentes' : 'Recent',
          icon: r.icon,
          label,
          sublabel: sub,
          labelSegs: [{ text: label, hit: false }],
          subSegs: [{ text: sub, hit: false }],
          route: r.route,
          queryParams: r.queryParams,
        });
      }
      const seen = new Set(out.map((e) => e.id));
      for (const id of CommandPaletteComponent.SUGGESTED) {
        const a = actions.find((x) => x.id === id);
        if (a && !seen.has(id)) out.push(this.actionEntry(a, pt ? 'Sugestões' : 'Suggested'));
      }
      return out;
    }

    const terms = norm(trimmed).split(/\s+/).filter(Boolean);
    const groupNames: Record<string, string> = pt
      ? { service: 'Serviços', experience: 'Experiências', project: 'Projetos', skill: 'Habilidades' }
      : { service: 'Services', experience: 'Experience', project: 'Projects', skill: 'Skills' };
    const order = ['service', 'experience', 'project', 'skill'];
    return this.search
      .search(trimmed)
      .sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type))
      .map((r) => ({
        id: r.id,
        kind: 'result' as const,
        group: groupNames[r.type],
        icon: TYPE_ICON[r.type],
        label: r.title,
        sublabel: r.subtitle,
        labelSegs: highlight(r.title, terms),
        subSegs: highlight(r.subtitle, terms),
        route: r.route,
        queryParams: r.queryParams,
      }));
  });

  /** Entries with a flag marking where a new group header starts. */
  readonly rows = computed(() => {
    let prev = '';
    return this.entries().map((entry, index) => {
      const header = entry.group !== prev ? entry.group : null;
      prev = entry.group;
      return { entry, index, header };
    });
  });

  readonly activeId = computed(() => (this.entries().length ? `cp-opt-${this.activeIndex()}` : null));

  readonly labels = computed(() =>
    this.pt()
      ? { empty: 'Nenhum resultado', copied: 'E-mail copiado!', nav: 'navegar', select: 'selecionar', close: 'fechar', cmds: 'comandos', title: 'Paleta de comandos' }
      : { empty: 'No results', copied: 'Email copied!', nav: 'navigate', select: 'select', close: 'close', cmds: 'commands', title: 'Command palette' },
  );

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        this.query.set('');
        this.activeIndex.set(0);
        this.copied.set(false);
        queueMicrotask(() => setTimeout(() => this.inputRef()?.nativeElement.focus(), 0));
      } else if (this.previousFocus) {
        const el = this.previousFocus;
        this.previousFocus = null;
        setTimeout(() => el.focus(), 0);
      }
    });

    effect(() => {
      // Reset selection whenever the list changes.
      this.entries();
      this.activeIndex.set(0);
    });
  }

  @HostListener('window:keydown', ['$event'])
  onWindowKeydown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.palette.toggle();
      return;
    }
    if (!this.isOpen()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.palette.close();
    } else if (event.key === 'Tab') {
      // Focus trap: the input is the only focusable control.
      event.preventDefault();
      this.inputRef()?.nativeElement.focus();
    }
  }

  onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  onInputKeydown(event: KeyboardEvent): void {
    const count = this.entries().length;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (count) this.setActive((this.activeIndex() + 1) % count);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (count) this.setActive((this.activeIndex() - 1 + count) % count);
        break;
      case 'Home':
        if (count && !this.query()) {
          event.preventDefault();
          this.setActive(0);
        }
        break;
      case 'Enter': {
        event.preventDefault();
        const entry = this.entries()[this.activeIndex()];
        if (entry) this.execute(entry);
        break;
      }
    }
  }

  private setActive(index: number): void {
    this.activeIndex.set(index);
    queueMicrotask(() => {
      const el = this.listRef()?.nativeElement.querySelector<HTMLElement>(`#cp-opt-${index}`);
      el?.scrollIntoView({ block: 'nearest' });
    });
  }

  hover(index: number): void {
    if (this.activeIndex() !== index) this.activeIndex.set(index);
  }

  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.palette.close();
  }

  execute(entry: PaletteEntry): void {
    this.remember(entry);
    if (entry.kind === 'action') {
      const act = this.actions().find((a) => a.id === entry.id);
      if (!act) return;
      act.run();
      if (!act.keepOpen) this.palette.close();
    } else if (entry.route) {
      void this.router.navigate([entry.route], { queryParams: entry.queryParams });
      this.palette.close();
    }
  }

  private remember(entry: PaletteEntry): void {
    const rec: RecentRecord = {
      id: entry.id,
      kind: entry.kind,
      icon: entry.icon,
      label: entry.label,
      sublabel: entry.sublabel,
      route: entry.route,
      queryParams: entry.queryParams,
    };
    this.recent.update((list) => [rec, ...list.filter((r) => r.id !== rec.id)].slice(0, 5));
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(this.recent()));
    } catch {
      // ignore storage errors
    }
  }

  private loadRecent(): RecentRecord[] {
    try {
      const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
      return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
    } catch {
      return [];
    }
  }

  private copyEmail(value: string): void {
    const done = () => {
      this.copied.set(true);
      clearTimeout(this.copiedTimer);
      this.copiedTimer = setTimeout(() => this.copied.set(false), 1800);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).then(done, done);
    } else {
      done();
    }
  }

  private openExternal(href: string): void {
    window.open(href, '_blank', 'noopener,noreferrer');
  }
}
