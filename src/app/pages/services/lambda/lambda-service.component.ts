import { DestroyRef, Component, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EXPERIENCES } from '../../../core/data/portfolio.data';
import { ExperienceItem } from '../../../core/models/portfolio.model';
import { ConsoleStateService } from '../../../core/services/console-state.service';
import { I18nService } from '../../../core/services/i18n.service';

export type LambdaTechFilter =
  | 'All'
  | 'TypeScript'
  | 'NestJS'
  | 'Angular'
  | 'AWS/SQS'
  | 'MCP'
  | 'Stripe'
  | 'Laravel';

export const LAMBDA_TECH_FILTERS: readonly LambdaTechFilter[] = [
  'All',
  'TypeScript',
  'NestJS',
  'Angular',
  'AWS/SQS',
  'MCP',
  'Stripe',
  'Laravel',
];

@Component({
  selector: 'app-lambda-service',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './lambda-service.component.html',
  styleUrl: './lambda-service.component.scss',
})
export class LambdaServiceComponent implements OnInit {
  readonly state = inject(ConsoleStateService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  readonly i18n = inject(I18nService);

  readonly experiences = EXPERIENCES;
  readonly filters = LAMBDA_TECH_FILTERS;

  readonly activeFilter = signal<LambdaTechFilter>('All');
  readonly selectedId = signal<string>(EXPERIENCES[0]?.id ?? '');

  readonly filteredExperiences = computed(() => {
    const filter = this.activeFilter();
    if (filter === 'All') {
      return this.experiences;
    }
    return this.experiences.filter((exp) => this.matchesFilter(exp, filter));
  });

  readonly selectedExperience = computed<ExperienceItem | null>(() => {
    const list = this.filteredExperiences();
    return list.find((exp) => exp.id === this.selectedId()) ?? list[0] ?? null;
  });

  ngOnInit(): void {
    this.state.recordVisit('lambda');

    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const fnId = params.get('fn');
        if (fnId && this.experiences.some((exp) => exp.id === fnId)) {
          this.activeFilter.set('All');
          this.selectedId.set(fnId);
        }
      });
  }

  setFilter(filter: LambdaTechFilter): void {
    this.activeFilter.set(filter);
  }

  selectExperience(id: string): void {
    this.selectedId.set(id);
  }

  filterLabel(filter: LambdaTechFilter): string {
    return filter === 'All' ? this.i18n.text('Todos', 'All') : filter;
  }

  countForFilter(filter: LambdaTechFilter): number {
    if (filter === 'All') {
      return this.experiences.length;
    }
    return this.experiences.filter((exp) => this.matchesFilter(exp, filter)).length;
  }

  getFunctionArn(exp: ExperienceItem): string {
    return this.state.terms().fnId(this.state.functionName(exp));
  }

  private matchesFilter(exp: ExperienceItem, filter: LambdaTechFilter): boolean {
    if (filter === 'All') {
      return true;
    }

    if (filter === 'AWS/SQS') {
      const searchable = [...exp.stack, ...exp.triggers, exp.runtime].join(' ').toLowerCase();
      return /aws|sqs|lambda|eventbridge/.test(searchable);
    }

    const needle = filter.toLowerCase();
    return exp.stack.some((item) => item.toLowerCase() === needle);
  }
}
