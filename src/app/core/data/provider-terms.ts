import { CloudProvider, Localized } from '../models/portfolio.model';

/** Provider-specific console terminology used by the service pages. */
export interface ProviderTerms {
  homeTitle: string;
  accountLabel: Localized;
  idLabel: string;
  copyIdLabel: Localized;
  iamEyebrow: (shortName: string) => string;
  fnEyebrow: string;
  fnTitle: Localized;
  fnSubtitle: Localized;
  fnPattern: string;
  fnListTitle: Localized;
  fnNameLabel: Localized;
  fnIdLabel: string;
  fnId: (name: string) => string;
  bucketsTitle: Localized;
  bucketLabel: Localized;
  bucketSelected: Localized;
  bucketColumn: Localized;
  bucketUriLabel: string;
  logStreamPrefix: string;
  /** Short names used in cross-links and quick actions. */
  linkFn: string;
  linkStorage: string;
  linkMonitor: string;
  linkContact: string;
  linkIam: string;
  shellPrompt: (user: string) => string;
  shellName: string;
  shellBanner: Localized;
}

export const PROVIDER_TERMS: Record<CloudProvider, ProviderTerms> = {
  aws: {
    homeTitle: 'AWS Console Home',
    accountLabel: { pt: 'Conta', en: 'Account' },
    idLabel: 'ARN',
    copyIdLabel: { pt: 'Copiar ARN', en: 'Copy ARN' },
    iamEyebrow: (n) => `IAM › Users › ${n}`,
    fnEyebrow: 'Lambda › Functions',
    fnTitle: { pt: 'Funções Lambda · Experiência Profissional', en: 'Lambda Functions · Professional Experience' },
    fnSubtitle: {
      pt: 'Trajetória profissional em produção e estágios modelada como funções serverless executadas na AWS.',
      en: 'Production engineering roles and internships modeled as serverless functions executed across my career.',
    },
    fnPattern: 'arn:aws:lambda:sa-east-1:119048217053:function:*',
    fnListTitle: { pt: 'Funções', en: 'Functions' },
    fnNameLabel: { pt: 'Nome da função', en: 'Function name' },
    fnIdLabel: 'Function ARN',
    fnId: (n) => `arn:aws:lambda:sa-east-1:119048217053:function:${n}`,
    bucketsTitle: { pt: 'Buckets de Projetos', en: 'Project Buckets' },
    bucketLabel: { pt: 'Bucket / Projeto', en: 'Bucket / Project' },
    bucketSelected: { pt: 'Bucket selecionado', en: 'Selected bucket' },
    bucketColumn: { pt: 'Bucket / Projeto', en: 'Bucket / Project' },
    bucketUriLabel: 'URI',
    logStreamPrefix: 'Log stream',
    linkFn: 'Lambda',
    linkStorage: 'S3',
    linkMonitor: 'CloudWatch',
    linkContact: 'SNS',
    linkIam: 'IAM',
    shellPrompt: () => '[cloudshell-user@ip-10-130-42-8 ~]$',
    shellName: 'AWS CloudShell',
    shellBanner: { pt: 'Digite "help" ou clique em um atalho abaixo.', en: 'Type "help" or click a quick command below.' },
  },
  azure: {
    homeTitle: 'Microsoft Azure · Home',
    accountLabel: { pt: 'Assinatura', en: 'Subscription' },
    idLabel: 'Resource ID',
    copyIdLabel: { pt: 'Copiar Resource ID', en: 'Copy Resource ID' },
    iamEyebrow: (n) => `Microsoft Entra ID › Users › ${n}`,
    fnEyebrow: 'Function App › Functions',
    fnTitle: { pt: 'Azure Functions · Experiência Profissional', en: 'Azure Functions · Professional Experience' },
    fnSubtitle: {
      pt: 'Trajetória profissional em produção e estágios modelada como Function Apps executados ao longo da carreira.',
      en: 'Production engineering roles and internships modeled as Function Apps executed across my career.',
    },
    fnPattern: '/subscriptions/arthur-primo/resourceGroups/career/providers/Microsoft.Web/sites/*',
    fnListTitle: { pt: 'Function Apps', en: 'Function Apps' },
    fnNameLabel: { pt: 'Nome do Function App', en: 'Function App name' },
    fnIdLabel: 'Resource ID',
    fnId: (n) => `/subscriptions/arthur-primo/resourceGroups/career/providers/Microsoft.Web/sites/${n}`,
    bucketsTitle: { pt: 'Contas de armazenamento / Containers', en: 'Storage accounts / Containers' },
    bucketLabel: { pt: 'Container / Projeto', en: 'Container / Project' },
    bucketSelected: { pt: 'Container selecionado', en: 'Selected container' },
    bucketColumn: { pt: 'Container / Projeto', en: 'Container / Project' },
    bucketUriLabel: 'Blob URL',
    logStreamPrefix: 'Log stream',
    linkFn: 'Azure Functions',
    linkStorage: 'Blob Storage',
    linkMonitor: 'Azure Monitor',
    linkContact: 'Communication Services',
    linkIam: 'Entra ID',
    shellPrompt: () => 'arthur@Azure:~$',
    shellName: 'Azure Cloud Shell',
    shellBanner: { pt: 'Bash · Digite "help" ou clique em um atalho abaixo.', en: 'Bash · Type "help" or click a quick command below.' },
  },
  gcp: {
    homeTitle: 'Google Cloud Console · Welcome',
    accountLabel: { pt: 'Projeto', en: 'Project' },
    idLabel: 'Resource name',
    copyIdLabel: { pt: 'Copiar nome do recurso', en: 'Copy resource name' },
    iamEyebrow: (n) => `IAM & Admin › IAM › ${n}`,
    fnEyebrow: 'Cloud Run › Functions',
    fnTitle: { pt: 'Cloud Run functions · Experiência Profissional', en: 'Cloud Run functions · Professional Experience' },
    fnSubtitle: {
      pt: 'Trajetória profissional em produção e estágios modelada como Cloud Run functions executadas ao longo da carreira.',
      en: 'Production engineering roles and internships modeled as Cloud Run functions executed across my career.',
    },
    fnPattern: 'projects/arthur-primo-portfolio/locations/southamerica-east1/functions/*',
    fnListTitle: { pt: 'Funções', en: 'Functions' },
    fnNameLabel: { pt: 'Nome da função', en: 'Function name' },
    fnIdLabel: 'Resource name',
    fnId: (n) => `projects/arthur-primo-portfolio/locations/southamerica-east1/functions/${n}`,
    bucketsTitle: { pt: 'Buckets do Cloud Storage', en: 'Cloud Storage buckets' },
    bucketLabel: { pt: 'Bucket / Projeto', en: 'Bucket / Project' },
    bucketSelected: { pt: 'Bucket selecionado', en: 'Selected bucket' },
    bucketColumn: { pt: 'Bucket / Projeto', en: 'Bucket / Project' },
    bucketUriLabel: 'gsutil URI',
    logStreamPrefix: 'Logs Explorer',
    linkFn: 'Cloud Run functions',
    linkStorage: 'Cloud Storage',
    linkMonitor: 'Cloud Monitoring',
    linkContact: 'Pub/Sub',
    linkIam: 'IAM & Admin',
    shellPrompt: () => 'arthur@cloudshell:~ (arthur-primo-portfolio)$',
    shellName: 'Cloud Shell',
    shellBanner: { pt: 'Digite "help" ou clique em um atalho abaixo.', en: 'Type "help" or click a quick command below.' },
  },
};
