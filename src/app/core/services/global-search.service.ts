import { Injectable, inject } from '@angular/core';
import { CLOUD_SERVICES, EXPERIENCES, PROJECTS, SKILL_GROUPS } from '../data/portfolio.data';
import { SearchResultItem } from '../models/portfolio.model';
import { ConsoleStateService } from './console-state.service';

function normalize(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

@Injectable({ providedIn: 'root' })
export class GlobalSearchService {
  private readonly state = inject(ConsoleStateService);

  search(rawQuery: string): SearchResultItem[] {
    const terms = normalize(rawQuery).split(/\s+/).filter(Boolean);
    const lang = this.state.lang();
    const all = this.buildIndex(lang);

    if (terms.length === 0) {
      return all.slice(0, 8);
    }

    return all
      .filter((item) => terms.every((term) => item.keywords.includes(term)))
      .slice(0, 10);
  }

  private buildIndex(lang: 'pt' | 'en'): SearchResultItem[] {
    const results: SearchResultItem[] = [];
    const provider = this.state.provider();

    for (const svc of CLOUD_SERVICES) {
      results.push({
        id: `svc-${svc.key}`,
        type: 'service',
        title: svc[provider].name,
        subtitle: svc[provider].description[lang],
        route: svc.route,
        keywords: normalize(
          [svc.aws, svc.azure, svc.gcp]
            .map((m) => `${m.name} ${m.shortName} ${m.description.pt} ${m.description.en}`)
            .join(' '),
        ),
      });
    }

    for (const exp of EXPERIENCES) {
      results.push({
        id: `exp-${exp.id}`,
        type: 'experience',
        title: `${exp.role[lang]} — ${exp.company}`,
        subtitle: `${exp.period[lang]} · ${exp.stack.slice(0, 4).join(', ')}`,
        route: '/services/lambda',
        queryParams: { fn: exp.id },
        keywords: normalize(`${exp.company} ${exp.role.pt} ${exp.role.en} ${exp.functionName} ${exp.azureResourceName} ${exp.gcpFunctionName} lambda functions azure functions cloud run ${exp.stack.join(' ')} ${exp.bullets.pt.join(' ')} ${exp.bullets.en.join(' ')}`),
      });
    }

    for (const proj of PROJECTS) {
      results.push({
        id: `proj-${proj.id}`,
        type: 'project',
        title: proj.name[lang],
        subtitle: `${proj.badge} · ${proj.stack.slice(0, 4).join(', ')}`,
        route: '/services/s3',
        queryParams: { bucket: proj.id },
        keywords: normalize(`${proj.name.pt} ${proj.name.en} ${proj.description.pt} ${proj.description.en} ${proj.stack.join(' ')} ${proj.repoName} ${proj.bucketName} ${proj.azureContainerName} ${proj.gcpBucketName} s3 blob storage cloud storage bucket`),
      });
    }

    for (const group of SKILL_GROUPS) {
      results.push({
        id: `skill-${group.id}`,
        type: 'skill',
        title: `${group.title[lang]} (${group.policyName})`,
        subtitle: group.items.join(', '),
        route: '/services/iam',
        queryParams: { policy: group.id },
        keywords: normalize(`${group.title.pt} ${group.title.en} ${group.policyName} ${group.items.join(' ')} iam entra id`),
      });
    }

    return results;
  }
}
