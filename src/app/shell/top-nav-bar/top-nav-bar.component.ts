import {
  Component,
  ElementRef,
  HostListener,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CLOUD_SERVICES, PROFILE_DATA } from '../../core/data/portfolio.data';
import { CloudProvider, SearchResultItem } from '../../core/models/portfolio.model';
import { ConsoleStateService } from '../../core/services/console-state.service';
import { GlobalSearchService } from '../../core/services/global-search.service';
import { I18nService } from '../../core/services/i18n.service';
import { CommandPaletteService } from '../command-palette/command-palette.service';
import { NotificationsBellComponent } from '../notifications/notifications-bell.component';

@Component({
  selector: 'app-top-nav-bar',
  standalone: true,
  imports: [RouterLink, NgTemplateOutlet, NotificationsBellComponent],
  templateUrl: './top-nav-bar.component.html',
  styleUrl: './top-nav-bar.component.scss',
})
export class TopNavBarComponent {
  readonly state = inject(ConsoleStateService);
  readonly i18n = inject(I18nService);
  readonly palette = inject(CommandPaletteService);
  private readonly searchService = inject(GlobalSearchService);
  private readonly router = inject(Router);
  private readonly hostRef = inject(ElementRef<HTMLElement>);

  readonly searchInputRef = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  readonly services = CLOUD_SERVICES;
  readonly profile = PROFILE_DATA;
  readonly initials = PROFILE_DATA.name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .filter((_, i, a) => i === 0 || i === a.length - 1)
    .join('')
    .toUpperCase();

  readonly servicesOpen = signal(false);
  readonly providerOpen = signal(false);
  readonly settingsOpen = signal(false);
  readonly projectOpen = signal(false);
  readonly searchOpen = signal(false);
  readonly searchQuery = signal('');
  readonly selectedIndex = signal(0);

  readonly searchResults = computed(() => this.searchService.search(this.searchQuery()));
  readonly regionDisplay = computed(() => this.state.activeRegion().replace(' (', ' · ').replace(')', ''));
  readonly searchPlaceholder = computed(() => {
    const names: Record<CloudProvider, [string, string]> = {
      aws: ['Buscar serviços, projetos, skills... (/ ou Alt+S)', 'Search services, projects, skills... (/ or Alt+S)'],
      azure: ['Pesquisar recursos, serviços e documentos (G+/)', 'Search resources, services, and docs (G+/)'],
      gcp: ['Pesquisar (/) recursos, documentos, produtos e muito mais', 'Search (/) for resources, docs, products, and more'],
    };
    const [pt, en] = names[this.state.provider()];
    return this.i18n.text(pt, en);
  });

  toggleProviderMenu(): void {
    this.providerOpen.update((open) => !open);
    if (this.providerOpen()) {
      this.servicesOpen.set(false);
      this.searchOpen.set(false);
      this.settingsOpen.set(false);
      this.projectOpen.set(false);
    }
  }

  selectProvider(provider: CloudProvider): void {
    this.state.setProvider(provider);
    this.providerOpen.set(false);
    this.settingsOpen.set(false);
    this.projectOpen.set(false);
  }

  closeMenus(): void {
    this.servicesOpen.set(false);
    this.providerOpen.set(false);
    this.settingsOpen.set(false);
    this.projectOpen.set(false);
    this.searchOpen.set(false);
  }

  /** Azure gear / GCP "more" menu (provider, region, language, theme, view). */
  toggleSettings(): void {
    const next = !this.settingsOpen();
    this.closeMenus();
    this.settingsOpen.set(next);
  }

  /** GCP project selector dropdown. */
  toggleProject(): void {
    const next = !this.projectOpen();
    this.closeMenus();
    this.projectOpen.set(next);
  }

  giveFeedback(): void {
    this.closeMenus();
    void this.router.navigate(['/services/sns']);
  }

  /** GCP "Search" button: open the first match, or focus the field. */
  submitSearch(): void {
    const results = this.searchQuery().trim() ? this.searchResults() : [];
    const item = results[this.selectedIndex()] ?? results[0];
    if (item) this.navigateToResult(item);
    else this.focusSearch();
  }

  @HostListener('window:keydown', ['$event'])
  onWindowKeyDown(event: KeyboardEvent): void {
    // The command palette is modal: leave its keys (arrows, Enter, Esc) alone.
    if (this.palette.isOpen()) return;

    const target = event.target as HTMLElement | null;
    const isTypingField =
      target?.tagName === 'INPUT' ||
      target?.tagName === 'TEXTAREA' ||
      target?.tagName === 'SELECT' ||
      target?.isContentEditable;

    const isSlashShortcut =
      event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !isTypingField;
    // event.code: on macOS Option+S yields key 'ß'.
    const isAltSShortcut = event.altKey && !event.ctrlKey && !event.metaKey && event.code === 'KeyS';

    if (isSlashShortcut || isAltSShortcut) {
      event.preventDefault();
      this.focusSearch();
      return;
    }

    // Only drive the results list while the search input itself has focus,
    // so Enter/arrows in other inputs (e.g. CloudShell) never trigger a navigation.
    if (this.searchOpen() && target === this.searchInputRef()?.nativeElement) {
      const results = this.searchResults();
      if (event.key === 'ArrowDown' && results.length > 0) {
        event.preventDefault();
        this.selectedIndex.update((i) => (i + 1) % results.length);
      } else if (event.key === 'ArrowUp' && results.length > 0) {
        event.preventDefault();
        this.selectedIndex.update((i) => (i - 1 + results.length) % results.length);
      } else if (event.key === 'Enter' && results.length > 0) {
        event.preventDefault();
        const item = results[this.selectedIndex()] ?? results[0];
        this.navigateToResult(item);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        this.closeSearch(true);
      }
      return;
    }

    if (event.key === 'Escape') this.closeMenus();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as Element | null;
    // The bell owns its own panel: close ours so two popovers never overlap.
    if (!this.hostRef.nativeElement.contains(target) || target?.closest?.('app-notifications-bell')) {
      this.closeMenus();
    }
  }

  toggleViewMode(): void {
    if (this.router.url.startsWith('/cv')) {
      this.state.setViewMode('console');
      void this.router.navigateByUrl('/');
      return;
    }
    this.state.toggleViewMode();
  }

  toggleServicesMenu(): void {
    this.servicesOpen.update((open) => !open);
    if (this.servicesOpen()) {
      this.searchOpen.set(false);
      this.providerOpen.set(false);
      this.settingsOpen.set(false);
      this.projectOpen.set(false);
    }
  }

  navigateToService(route: string): void {
    this.servicesOpen.set(false);
    this.router.navigate([route]);
  }

  focusSearch(): void {
    this.servicesOpen.set(false);
    this.providerOpen.set(false);
    this.settingsOpen.set(false);
    this.projectOpen.set(false);
    this.searchOpen.set(true);
    this.selectedIndex.set(0);
    this.searchInputRef()?.nativeElement.focus();
  }

  onSearchFocus(): void {
    this.servicesOpen.set(false);
    this.searchOpen.set(true);
  }

  onSearchInput(value: string): void {
    this.searchQuery.set(value);
    this.searchOpen.set(true);
    this.selectedIndex.set(0);
  }

  navigateToResult(item: SearchResultItem): void {
    this.closeSearch(true);
    this.router.navigate([item.route], { queryParams: item.queryParams });
  }

  closeSearch(blur = false): void {
    this.searchOpen.set(false);
    if (blur) {
      this.searchInputRef()?.nativeElement.blur();
    }
  }

  categoryLabel(type: SearchResultItem['type']): string {
    switch (type) {
      case 'service':
        return this.i18n.text('Serviço', 'Service');
      case 'experience':
        return this.i18n.text('Experiência', 'Experience');
      case 'project':
        return this.i18n.text('Projeto', 'Project');
      case 'skill':
        return 'Skill';
    }
  }
}
