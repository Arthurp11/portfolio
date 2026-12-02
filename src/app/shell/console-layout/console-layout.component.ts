import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { CLOUD_SERVICES } from '../../core/data/portfolio.data';
import { ConsoleStateService } from '../../core/services/console-state.service';
import { I18nService } from '../../core/services/i18n.service';
import { ClassicCvComponent } from '../../pages/classic-cv/classic-cv.component';
import { OnboardingTourComponent } from '../onboarding-tour/onboarding-tour.component';
import { CommandPaletteComponent } from '../command-palette/command-palette.component';
import { CloudShellComponent } from '../cloud-shell/cloud-shell.component';
import { ServiceSidebarComponent } from '../service-sidebar/service-sidebar.component';
import { TopNavBarComponent } from '../top-nav-bar/top-nav-bar.component';

@Component({
  selector: 'app-console-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    TopNavBarComponent,
    ServiceSidebarComponent,
    CloudShellComponent,
    ClassicCvComponent,
    CommandPaletteComponent,
    OnboardingTourComponent,
  ],
  templateUrl: './console-layout.component.html',
  styleUrl: './console-layout.component.scss',
})
export class ConsoleLayoutComponent {
  readonly state = inject(ConsoleStateService);

  readonly i18n = inject(I18nService);
  private readonly router = inject(Router);
  private readonly currentPath = signal(this.router.url.split(/[?#]/)[0]);

  /** Service matching the current URL (used by the Azure breadcrumb); undefined on Home. */
  readonly currentService = computed(() => {
    const path = this.currentPath();
    return CLOUD_SERVICES.filter((s) => s.route !== '/')
      .sort((a, b) => b.route.length - a.route.length)
      .find((s) => path === s.route || path.startsWith(s.route + '/'));
  });

  constructor() {
    // In CV mode the router outlet is hidden, so any navigation (search, palette,
    // notifications, deep links) must switch back to the console, and /cv to the CV.
    this.router
      .events.pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((e) => {
        const path = e.urlAfterRedirects.split(/[?#]/)[0];
        this.currentPath.set(path);
        this.state.setViewMode(path === '/cv' ? 'cv' : 'console');
      });
  }
}
