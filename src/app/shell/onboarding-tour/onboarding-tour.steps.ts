import { Localized } from '../../core/models/portfolio.model';

export interface TourStep {
  id: string;
  title: Localized<string>;
  text: Localized<string>;
  /**
   * CSS selectors tried in order at step time. The first visible match is
   * spotlighted. Empty array (or no match) renders the card centered.
   */
  targets: readonly string[];
}

export const TOUR_STEPS: readonly TourStep[] = [
  {
    id: 'welcome',
    title: { pt: 'Bem-vindo ao console', en: 'Welcome to the console' },
    text: {
      pt: "Este portfólio é um console de cloud. Cada 'serviço' é uma parte do meu currículo.",
      en: "This portfolio is a cloud console. Each 'service' is a part of my résumé.",
    },
    targets: [],
  },
  {
    id: 'sidebar',
    title: { pt: 'Serviços', en: 'Services' },
    text: {
      pt: 'IAM = habilidades · Lambda = experiências · S3 = projetos · SNS = contato.',
      en: 'IAM = skills · Lambda = experience · S3 = projects · SNS = contact.',
    },
    targets: ['[data-tour="sidebar"]', '.cs-sidebar'],
  },
  {
    id: 'search',
    title: { pt: 'Busca', en: 'Search' },
    text: {
      pt: 'Busque qualquer coisa ou pressione Ctrl+K.',
      en: 'Search for anything or press Ctrl+K.',
    },
    targets: ['[data-tour="search"]', 'input[type=search]'],
  },
  {
    id: 'cloudshell',
    title: { pt: 'CloudShell', en: 'CloudShell' },
    text: {
      pt: 'Prefere terminal? Abra o CloudShell e digite help.',
      en: 'Prefer a terminal? Open CloudShell and type help.',
    },
    targets: ['[data-tour="cloudshell"]'],
  },
  {
    id: 'provider',
    title: { pt: 'Provedor e currículo', en: 'Provider and résumé' },
    text: {
      pt: 'Troque entre AWS, Azure e Google Cloud — ou veja o currículo clássico.',
      en: 'Switch between AWS, Azure and Google Cloud — or view the classic résumé.',
    },
    targets: ['[data-tour="provider"]', '.t-prov'],
  },
];
