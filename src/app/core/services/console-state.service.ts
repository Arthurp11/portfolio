import { Injectable, computed, effect, signal } from '@angular/core';
import { CLOUD_SERVICES, PROFILE_DATA } from '../data/portfolio.data';
import { PROVIDER_TERMS } from '../data/provider-terms';
import {
  CloudProvider,
  CloudServiceDefinition,
  Language,
  ServiceKey,
  ThemeMode,
  ExperienceItem,
  ProjectItem,
  ProviderServiceMeta,
  ViewMode,
} from '../models/portfolio.model';

interface PersistedPreferences {
  provider: CloudProvider;
  theme: ThemeMode;
  lang: Language;
  viewMode: ViewMode;
  recent: ServiceKey[];
}

const PROVIDERS: readonly CloudProvider[] = ['aws', 'azure', 'gcp'];

export const PROVIDER_LABELS: Record<CloudProvider, string> = {
  aws: 'AWS',
  azure: 'Microsoft Azure',
  gcp: 'Google Cloud',
};

const STORAGE_KEY = 'arthur_cloud_console_prefs_v1';

@Injectable({ providedIn: 'root' })
export class ConsoleStateService {
  private readonly initial = this.loadPreferences();

  readonly provider = signal<CloudProvider>(this.initial.provider);
  readonly theme = signal<ThemeMode>(this.initial.theme);
  readonly lang = signal<Language>(this.initial.lang);
  readonly viewMode = signal<ViewMode>(this.initial.viewMode);
  readonly cloudShellOpen = signal<boolean>(false);
  readonly sidebarOpen = signal<boolean>(true);
  readonly recentlyVisited = signal<ServiceKey[]>(this.initial.recent);

  readonly providers = PROVIDERS;
  readonly providerLabels = PROVIDER_LABELS;
  readonly providerLabel = computed(() => PROVIDER_LABELS[this.provider()]);

  readonly activeRegion = computed(() => {
    switch (this.provider()) {
      case 'azure':
        return PROFILE_DATA.regionAzure;
      case 'gcp':
        return PROFILE_DATA.regionGcp;
      default:
        return PROFILE_DATA.regionAws;
    }
  });

  readonly terms = computed(() => PROVIDER_TERMS[this.provider()]);

  readonly accountValue = computed(() =>
    this.provider() === 'gcp' ? PROFILE_DATA.gcpProjectId : PROFILE_DATA.accountId,
  );

  /** Provider-specific name of an experience's function/app resource. */
  functionName(exp: ExperienceItem): string {
    switch (this.provider()) {
      case 'azure':
        return exp.azureResourceName;
      case 'gcp':
        return exp.gcpFunctionName;
      default:
        return exp.functionName;
    }
  }

  /** Provider-specific bucket/container identifier of a project. */
  bucketId(project: ProjectItem): string {
    switch (this.provider()) {
      case 'azure':
        return project.azureContainerName;
      case 'gcp':
        return project.gcpBucketName;
      default:
        return project.bucketName;
    }
  }

  /** Returns the active provider's metadata for a service definition. */
  meta(svc: CloudServiceDefinition): ProviderServiceMeta {
    return svc[this.provider()];
  }

  constructor() {
    effect(() => {
      const provider = this.provider();
      const theme = this.theme();
      const lang = this.lang();

      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-provider', provider);
        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.setAttribute('lang', lang === 'pt' ? 'pt-BR' : 'en');
      }

      this.savePreferences({
        provider,
        theme,
        lang,
        viewMode: this.viewMode(),
        recent: this.recentlyVisited(),
      });
    });
  }

  setProvider(provider: CloudProvider): void {
    if (PROVIDERS.includes(provider)) this.provider.set(provider);
  }

  toggleTheme(): void {
    this.theme.update((current) => (current === 'dark' ? 'light' : 'dark'));
  }

  setTheme(mode: ThemeMode): void {
    this.theme.set(mode);
  }

  toggleLanguage(): void {
    this.lang.update((current) => (current === 'pt' ? 'en' : 'pt'));
  }

  setLanguage(lang: Language): void {
    this.lang.set(lang);
  }

  toggleViewMode(): void {
    this.viewMode.update((current) => (current === 'console' ? 'cv' : 'console'));
  }

  setViewMode(mode: ViewMode): void {
    this.viewMode.set(mode);
  }

  toggleCloudShell(): void {
    this.cloudShellOpen.update((open) => !open);
  }

  setCloudShellOpen(open: boolean): void {
    this.cloudShellOpen.set(open);
  }

  toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  setSidebarOpen(open: boolean): void {
    this.sidebarOpen.set(open);
  }

  recordVisit(key: ServiceKey): void {
    this.recentlyVisited.update((list) => {
      const filtered = list.filter((item) => item !== key);
      return [key, ...filtered].slice(0, 6);
    });
  }

  getServiceMeta(key: ServiceKey): CloudServiceDefinition {
    return CLOUD_SERVICES.find((s) => s.key === key) ?? CLOUD_SERVICES[0];
  }

  private loadPreferences(): PersistedPreferences {
    const defaults: PersistedPreferences = {
      provider: 'aws',
      theme: 'dark',
      lang: 'pt',
      viewMode: 'console',
      recent: ['iam', 'lambda', 's3', 'cloudwatch', 'sns'],
    };

    if (typeof localStorage === 'undefined') {
      return defaults;
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw) as Partial<PersistedPreferences>;
      return {
        provider: PROVIDERS.includes(parsed.provider as CloudProvider) ? (parsed.provider as CloudProvider) : 'aws',
        theme: parsed.theme === 'light' ? 'light' : 'dark',
        lang: parsed.lang === 'en' ? 'en' : 'pt',
        viewMode: parsed.viewMode === 'cv' ? 'cv' : 'console',
        recent: Array.isArray(parsed.recent)
          ? (() => {
              const valid = parsed.recent.filter((k) => CLOUD_SERVICES.some((s) => s.key === k));
              return valid.length > 0 ? valid : defaults.recent;
            })()
          : defaults.recent,
      };
    } catch {
      return defaults;
    }
  }

  private savePreferences(prefs: PersistedPreferences): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }
}
