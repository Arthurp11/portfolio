import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  CONTACT_LINKS,
  EXPERIENCES,
  PROFILE_DATA,
  PROJECTS,
  SKILL_GROUPS,
} from '../../core/data/portfolio.data';
import { ConsoleStateService } from '../../core/services/console-state.service';
import { I18nService } from '../../core/services/i18n.service';

@Component({
  selector: 'app-classic-cv',
  standalone: true,
  imports: [],
  templateUrl: './classic-cv.component.html',
  styleUrl: './classic-cv.component.scss',
})
export class ClassicCvComponent {
  readonly state = inject(ConsoleStateService);
  readonly i18n = inject(I18nService);
  private readonly router = inject(Router);

  readonly profile = PROFILE_DATA;
  readonly experiences = EXPERIENCES;
  readonly projects = PROJECTS;
  readonly skillGroups = SKILL_GROUPS;
  readonly contactLinks = CONTACT_LINKS;

  printCv(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }

  backToConsole(): void {
    this.state.setViewMode('console');
    if (this.router.url.startsWith('/cv')) {
      void this.router.navigateByUrl('/');
    }
  }
}
