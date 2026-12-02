import { Injectable, inject } from '@angular/core';
import { Localized } from '../models/portfolio.model';
import { ConsoleStateService } from './console-state.service';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly state = inject(ConsoleStateService);

  readonly lang = this.state.lang;

  pick<T>(value: Localized<T>): T {
    return value[this.state.lang()];
  }

  text(pt: string, en: string): string {
    return this.state.lang() === 'pt' ? pt : en;
  }
}
