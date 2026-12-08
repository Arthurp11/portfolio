import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { PROJECTS } from '../../../core/data/portfolio.data';
import { ProjectItem } from '../../../core/models/portfolio.model';
import { ConsoleStateService } from '../../../core/services/console-state.service';
import { I18nService } from '../../../core/services/i18n.service';
import { ProjectPreviewComponent } from '../../../shared/project-preview.component';

export type BucketFilterKey = 'all' | 'aws' | 'azure' | 'gcp' | 'ai' | 'fullstack';

interface FilterTab {
  key: BucketFilterKey;
  pt: string;
  en: string;
}

@Component({
  selector: 'app-s3-service',
  standalone: true,
  imports: [ProjectPreviewComponent],
  templateUrl: './s3-service.component.html',
  styleUrl: './s3-service.component.scss',
})
export class S3ServiceComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  readonly state = inject(ConsoleStateService);
  readonly i18n = inject(I18nService);

  readonly serviceMeta = computed(() => {
    const def = this.state.getServiceMeta('s3');
    return this.state.meta(def);
  });

  readonly filterTabs: FilterTab[] = [
    { key: 'all', pt: 'Todos', en: 'All' },
    { key: 'aws', pt: 'AWS', en: 'AWS' },
    { key: 'azure', pt: 'Azure', en: 'Azure' },
    { key: 'ai', pt: 'AI / MCP', en: 'AI / MCP' },
    { key: 'fullstack', pt: 'Full Stack', en: 'Full Stack' },
  ];

  readonly projects = PROJECTS;
  readonly activeFilter = signal<BucketFilterKey>('all');
  readonly selectedBucketId = signal<string | null>(null);

  readonly filteredProjects = computed(() => {
    const filter = this.activeFilter();
    if (filter === 'all') {
      return this.projects;
    }
    return this.projects.filter((project) => project.cloudTags.includes(filter));
  });

  readonly selectedProject = computed<ProjectItem | null>(() => {
    const id = this.selectedBucketId();
    if (!id) return null;
    return this.projects.find((project) => project.id === id) ?? null;
  });

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const bucketId = params.get('bucket');
      if (bucketId && this.projects.some((p) => p.id === bucketId)) {
        this.selectedBucketId.set(bucketId);
        this.activeFilter.set('all');
      } else if (!bucketId) {
        this.selectedBucketId.set(null);
      }
    });
  }

  ngOnInit(): void {
    this.state.recordVisit('s3');
  }

  setFilter(filter: BucketFilterKey): void {
    this.activeFilter.set(filter);
  }

  countForFilter(filter: BucketFilterKey): number {
    if (filter === 'all') {
      return this.projects.length;
    }
    return this.projects.filter((p) => p.cloudTags.includes(filter)).length;
  }

  selectBucket(id: string): void {
    this.selectedBucketId.update((current) => (current === id ? null : id));
  }

  bucketIdentifier(project: ProjectItem): string {
    return this.state.bucketId(project);
  }
}
