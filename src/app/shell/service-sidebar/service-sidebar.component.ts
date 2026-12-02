import { NgTemplateOutlet } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CLOUD_SERVICES, PROFILE_DATA } from '../../core/data/portfolio.data';
import { ConsoleStateService } from '../../core/services/console-state.service';
import { I18nService } from '../../core/services/i18n.service';

@Component({
  selector: 'app-service-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgTemplateOutlet],
  templateUrl: './service-sidebar.component.html',
  styleUrl: './service-sidebar.component.scss',
})
export class ServiceSidebarComponent implements OnInit {
  readonly state = inject(ConsoleStateService);
  readonly i18n = inject(I18nService);

  readonly services = CLOUD_SERVICES;
  readonly profile = PROFILE_DATA;

  /** Azure "All services" disclosure. */
  readonly servicesExpanded = signal(true);

  /** AWS lists every entry; Azure/GCP have dedicated Home/Overview items, so skip the 'home' service. */
  readonly listedServices = computed(() =>
    this.state.provider() === 'aws' ? this.services : this.services.filter((s) => s.key !== 'home'),
  );

  private readonly azureColors: Record<string, string> = {
    iam: '#0078d4',
    lambda: '#d83b01',
    s3: '#107c10',
    cloudwatch: '#8661c5',
    sns: '#00859b',
    billing: '#498205',
    architecture: '#5c2d91',
    home: '#0078d4',
  };

  azureColor(key: string): string {
    return this.azureColors[key] ?? '#0078d4';
  }

  readonly sidebarTitle = computed(() => {
    const p = this.state.provider();
    if (p === 'aws') return this.i18n.text('Serviços AWS', 'AWS Services');
    if (p === 'azure') return this.i18n.text('Todos os serviços', 'All services');
    return this.i18n.text('Produtos', 'Products');
  });
  readonly accountLabel = computed(() => {
    const p = this.state.provider();
    if (p === 'azure') return this.i18n.text('Assinatura', 'Subscription');
    if (p === 'gcp') return this.i18n.text('Projeto', 'Project');
    return this.i18n.text('Conta', 'Account');
  });
  readonly accountValue = computed(() =>
    this.state.provider() === 'gcp' ? this.profile.gcpProjectId : this.profile.accountId,
  );

  ngOnInit(): void {
    if (typeof window !== 'undefined' && window.innerWidth < 900) {
      this.state.setSidebarOpen(false);
    }
  }

  onServiceLinkClick(): void {
    if (typeof window !== 'undefined' && window.innerWidth < 900) {
      this.state.setSidebarOpen(false);
    }
  }

  closeBackdrop(): void {
    this.state.setSidebarOpen(false);
  }
}
