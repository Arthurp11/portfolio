import { Component, computed, inject, input } from '@angular/core';
import { ProjectPreview } from '../core/models/portfolio.model';
import { I18nService } from '../core/services/i18n.service';

const REDUCED_MOTION =
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Inline demo for a project. .mp4/.webm play as a muted loop (like a GIF, at a fraction of the size);
 * anything else renders as an <img>. With prefers-reduced-motion the video does not autoplay and shows controls.
 */
@Component({
  selector: 'app-project-preview',
  standalone: true,
  template: `
    @if (isVideo()) {
      <video
        [src]="preview().src"
        [attr.poster]="preview().poster ?? null"
        [attr.aria-label]="i18n.pick(preview().alt)"
        [autoplay]="!reducedMotion"
        [controls]="reducedMotion"
        muted
        loop
        playsinline
        preload="metadata"
      ></video>
    } @else {
      <img [src]="preview().src" [alt]="i18n.pick(preview().alt)" loading="lazy" decoding="async" />
    }
  `,
  styles: `
    :host {
      display: block;
      overflow: hidden;
      background: var(--cs-bg-surface);
      border: 1px solid var(--cs-border);
      border-radius: var(--cs-radius-sm);
    }
    img,
    video {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  `,
})
export class ProjectPreviewComponent {
  readonly i18n = inject(I18nService);
  readonly preview = input.required<ProjectPreview>();
  readonly reducedMotion = REDUCED_MOTION;
  readonly isVideo = computed(() => /\.(mp4|webm)$/i.test(this.preview().src));
}
