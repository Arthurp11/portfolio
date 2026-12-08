export type CloudProvider = 'aws' | 'azure' | 'gcp';
export type ThemeMode = 'dark' | 'light';
export type Language = 'pt' | 'en';
export type ViewMode = 'console' | 'cv';
export type ServiceKey = 'home' | 'iam' | 'lambda' | 's3' | 'cloudwatch' | 'sns' | 'billing' | 'architecture';

export interface Localized<T = string> {
  pt: T;
  en: T;
}

export interface ProviderServiceMeta {
  name: string;
  shortName: string;
  category: Localized;
  description: Localized;
  arnOrId: string;
}

export interface CloudServiceDefinition {
  key: ServiceKey;
  route: string;
  icon: string;
  aws: ProviderServiceMeta;
  azure: ProviderServiceMeta;
  gcp: ProviderServiceMeta;
}

export interface ProfileData {
  name: string;
  shortName: string;
  photoUrl: string;
  accountId: string;
  regionAws: string;
  regionAzure: string;
  regionGcp: string;
  gcpProjectId: string;
  location: Localized;
  roleTitle: Localized;
  headline: Localized;
  summary: Localized;
  availability: Localized;
  education: {
    degree: Localized;
    institution: string;
    expectedGraduation: string;
  };
  languages: Array<{
    name: Localized;
    level: Localized;
  }>;
}

export interface StatMetric {
  id: string;
  value: string;
  label: Localized;
  detail: Localized;
  trend: string;
  bars: number[];
}

export interface SkillGroup {
  id: string;
  policyName: string;
  title: Localized;
  effect: 'Allow';
  items: string[];
}

export interface ExperienceItem {
  id: string;
  functionName: string;
  azureResourceName: string;
  gcpFunctionName: string;
  role: Localized;
  company: string;
  location: string;
  period: Localized;
  environment: 'production' | 'internship';
  runtime: string;
  triggers: string[];
  stack: string[];
  bullets: Localized<string[]>;
}

export interface ProjectPreview {
  /** Path under /public, e.g. 'projects/mcp-brasil-api.webm'. .mp4/.webm render as looping video; anything else as <img> (GIF, WebP, PNG). */
  src: string;
  alt: Localized;
  /** Optional still frame shown before a video loads. */
  poster?: string;
}

export interface ProjectItem {
  id: string;
  bucketName: string;
  azureContainerName: string;
  gcpBucketName: string;
  name: Localized;
  description: Localized;
  architectureNote: Localized;
  stack: string[];
  badge: string;
  cloudTags: ('aws' | 'azure' | 'gcp' | 'ai' | 'fullstack')[];
  repoUrl: string;
  repoName: string;
  preview?: ProjectPreview;
}

export interface ContactLink {
  id: 'email' | 'github' | 'linkedin' | 'phone';
  label: Localized;
  value: string;
  href: string;
  copyable: boolean;
  protocol: string;
}

export type WidgetId =
  | 'welcome'
  | 'recently-visited'
  | 'career-health'
  | 'cloudwatch-metrics'
  | 'featured-projects'
  | 'quick-actions';

export interface DashboardWidgetConfig {
  id: WidgetId;
  title: Localized;
  span: 'full' | 'wide' | 'half';
  visible: boolean;
}

export interface SearchResultItem {
  id: string;
  type: 'service' | 'experience' | 'project' | 'skill';
  title: string;
  subtitle: string;
  route: string;
  queryParams?: Record<string, string>;
  keywords: string;
}
