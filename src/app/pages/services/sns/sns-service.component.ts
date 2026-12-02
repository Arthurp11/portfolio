import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CONTACT_LINKS } from '../../../core/data/portfolio.data';
import { ContactLink } from '../../../core/models/portfolio.model';
import { ConsoleStateService } from '../../../core/services/console-state.service';
import { I18nService } from '../../../core/services/i18n.service';

@Component({
  selector: 'app-sns-service',
  standalone: true,
  imports: [],
  templateUrl: './sns-service.component.html',
  styleUrl: './sns-service.component.scss',
})
export class ContactServiceComponent implements OnInit, OnDestroy {
  readonly state = inject(ConsoleStateService);
  readonly i18n = inject(I18nService);

  readonly serviceMeta = computed(() => {
    const def = this.state.getServiceMeta('sns');
    return this.state.meta(def);
  });

  readonly contacts = CONTACT_LINKS;
  readonly targetEmail =
    CONTACT_LINKS.find((link) => link.id === 'email')?.value ?? 'arthurp1190@gmail.com';

  readonly copiedId = signal<string | null>(null);
  readonly subject = signal<string>('');
  readonly message = signal<string>('');
  readonly published = signal<boolean>(false);

  readonly mailtoHref = computed(() => {
    const subj = encodeURIComponent(this.subject().trim());
    const body = encodeURIComponent(this.message().trim());
    return `mailto:${this.targetEmail}?subject=${subj}&body=${body}`;
  });

  readonly canPublish = computed(
    () => this.subject().trim().length > 0 || this.message().trim().length > 0,
  );

  private copyTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.state.recordVisit('sns');
  }

  ngOnDestroy(): void {
    if (this.copyTimer) {
      clearTimeout(this.copyTimer);
    }
  }

  endpointArn(link: ContactLink): string {
    return `${this.serviceMeta().arnOrId}:${link.id}`;
  }

  isExternalWeb(link: ContactLink): boolean {
    return link.href.startsWith('http');
  }

  async copyValue(link: ContactLink): Promise<void> {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(link.value);
      }
      this.copiedId.set(link.id);
      if (this.copyTimer) {
        clearTimeout(this.copyTimer);
      }
      this.copyTimer = setTimeout(() => {
        this.copiedId.set(null);
      }, 2000);
    } catch {
      this.copiedId.set(null);
    }
  }

  onSubjectInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.subject.set(input.value);
    this.published.set(false);
  }

  onMessageInput(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    this.message.set(textarea.value);
    this.published.set(false);
  }

  applyPresetSubject(preset: string): void {
    this.subject.set(preset);
    this.published.set(false);
  }

  publishMessage(event: Event): void {
    event.preventDefault();
    if (!this.canPublish()) {
      return;
    }
    this.published.set(true);
    if (typeof window !== 'undefined') {
      window.location.href = this.mailtoHref();
    }
  }
}
