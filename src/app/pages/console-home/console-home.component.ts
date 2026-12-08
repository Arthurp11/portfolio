import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AzureHomeComponent } from './azure-home/azure-home.component';
import { GcpHomeComponent } from './gcp-home/gcp-home.component';
import {
  CONTACT_LINKS,
  EXPERIENCES,
  PROFILE_DATA,
  PROJECTS,
  STAT_METRICS,
} from '../../core/data/portfolio.data';
import { CloudServiceDefinition, WidgetId } from '../../core/models/portfolio.model';
import { ConsoleStateService } from '../../core/services/console-state.service';
import { DashboardLayoutService } from '../../core/services/dashboard-layout.service';
import { I18nService } from '../../core/services/i18n.service';
import { ProjectPreviewComponent } from '../../shared/project-preview.component';

const FEATURED_PROJECT_IDS = new Set([
  'ragnarok-files',
  'mcp-brasil-api',
  'ecommerce-api',
  'terraform-azure',
]);

@Component({
  selector: 'app-console-home',
  standalone: true,
  imports: [RouterLink, AzureHomeComponent, GcpHomeComponent, ProjectPreviewComponent],
  templateUrl: './console-home.component.html',
  styleUrl: './console-home.component.scss',
})
export class ConsoleHomeComponent implements OnInit {
  readonly state = inject(ConsoleStateService);
  readonly layoutService = inject(DashboardLayoutService);
  readonly i18n = inject(I18nService);

  readonly profile = PROFILE_DATA;
  readonly statMetrics = STAT_METRICS;
  readonly currentRole = EXPERIENCES[0];
  readonly timelineExperiences = EXPERIENCES.slice(1);
  readonly featuredProjects = PROJECTS.filter((p) => FEATURED_PROJECT_IDS.has(p.id));
  readonly emailContact = CONTACT_LINKS.find((c) => c.id === 'email');

  readonly draggedWidgetId = signal<WidgetId | null>(null);
  readonly dragOverWidgetId = signal<WidgetId | null>(null);
  readonly emailCopied = signal<boolean>(false);

  readonly recentServices = computed<CloudServiceDefinition[]>(() => {
    const keys = this.state.recentlyVisited().filter((key) => key !== 'home');
    return keys.map((key) => this.state.getServiceMeta(key));
  });

  ngOnInit(): void {
    this.state.recordVisit('home');
  }

  onDragStart(event: DragEvent, id: WidgetId): void {
    this.draggedWidgetId.set(id);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', id);
    }
  }

  onDragOver(event: DragEvent, id: WidgetId): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    if (this.dragOverWidgetId() !== id) {
      this.dragOverWidgetId.set(id);
    }
  }

  onDragLeave(id: WidgetId): void {
    if (this.dragOverWidgetId() === id) {
      this.dragOverWidgetId.set(null);
    }
  }

  onDrop(event: DragEvent, targetId: WidgetId): void {
    event.preventDefault();
    const fromId =
      this.draggedWidgetId() ?? (event.dataTransfer?.getData('text/plain') as WidgetId | null);
    if (fromId && fromId !== targetId) {
      this.layoutService.moveWidget(fromId, targetId);
    }
    this.draggedWidgetId.set(null);
    this.dragOverWidgetId.set(null);
  }

  onDragEnd(): void {
    this.draggedWidgetId.set(null);
    this.dragOverWidgetId.set(null);
  }

  isFirstWidget(id: WidgetId): boolean {
    return this.layoutService.widgets()[0]?.id === id;
  }

  isLastWidget(id: WidgetId): boolean {
    const all = this.layoutService.widgets();
    return all[all.length - 1]?.id === id;
  }

  copyEmail(): void {
    const email = this.emailContact?.value;
    if (!email || typeof navigator === 'undefined' || !navigator.clipboard) return;
    void navigator.clipboard.writeText(email).then(() => {
      this.emailCopied.set(true);
      setTimeout(() => this.emailCopied.set(false), 2200);
    });
  }
}
