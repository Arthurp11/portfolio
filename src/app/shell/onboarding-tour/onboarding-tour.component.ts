import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { I18nService } from '../../core/services/i18n.service';
import { OnboardingTourService } from './onboarding-tour.service';
import { TourStep } from './onboarding-tour.steps';

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

const SPOT_PAD = 8;
const CARD_GAP = 14;
const EDGE = 12;
const CARD_MAX_W = 340;
const MOBILE_MAX_W = 599;

function isVisible(el: HTMLElement): boolean {
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return false;
  if (r.bottom <= 0 || r.right <= 0 || r.top >= window.innerHeight || r.left >= window.innerWidth) return false;
  return getComputedStyle(el).visibility !== 'hidden';
}

function findTarget(selectors: readonly string[]): HTMLElement | null {
  for (const selector of selectors) {
    let matches: NodeListOf<HTMLElement>;
    try {
      matches = document.querySelectorAll<HTMLElement>(selector);
    } catch {
      continue; // invalid selector: skip
    }
    for (const el of Array.from(matches)) {
      if (isVisible(el)) return el;
    }
  }
  return null;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

@Component({
  selector: 'app-onboarding-tour',
  standalone: true,
  templateUrl: './onboarding-tour.component.html',
  styleUrl: './onboarding-tour.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OnboardingTourComponent implements OnInit, OnDestroy {
  readonly tour = inject(OnboardingTourService);
  readonly i18n = inject(I18nService);

  private readonly card = viewChild<ElementRef<HTMLElement>>('card');
  private readonly primary = viewChild<ElementRef<HTMLButtonElement>>('primary');

  /** Spotlight rectangle (viewport coords). Null = no target, card is centered over a backdrop. */
  readonly spot = signal<Box | null>(null);
  /** Floating card position (viewport coords). Null = centered (or bottom sheet on mobile). */
  readonly cardPos = signal<{ top: number; left: number } | null>(null);

  private target: HTMLElement | null = null;
  private previousFocus: HTMLElement | null = null;
  private rafId = 0;

  private readonly onViewportChange = (): void => this.scheduleLayout();

  constructor() {
    effect(() => {
      const active = this.tour.active();
      this.tour.step(); // track step changes
      untracked(() => {
        if (active) {
          if (!this.previousFocus) {
            this.previousFocus = document.activeElement as HTMLElement | null;
          }
          this.enterStep();
        } else if (this.previousFocus) {
          this.previousFocus.focus?.({ preventScroll: true });
          this.previousFocus = null;
          this.target = null;
          this.spot.set(null);
          this.cardPos.set(null);
        }
      });
    });
  }

  ngOnInit(): void {
    this.tour.scheduleFirstVisit(800);
    window.addEventListener('resize', this.onViewportChange);
    window.addEventListener('scroll', this.onViewportChange, { capture: true, passive: true });
  }

  ngOnDestroy(): void {
    this.tour.cancelScheduled();
    window.removeEventListener('resize', this.onViewportChange);
    window.removeEventListener('scroll', this.onViewportChange, { capture: true });
    cancelAnimationFrame(this.rafId);
  }

  get step(): TourStep {
    return this.tour.current();
  }

  get counter(): string {
    const n = this.tour.step() + 1;
    return this.i18n.text(`Passo ${n} de ${this.tour.total}`, `Step ${n} of ${this.tour.total}`);
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (!this.tour.active()) return;

    const target = event.target as HTMLElement | null;
    const isTyping =
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target?.isContentEditable === true;
    const isControl = target instanceof HTMLButtonElement || target instanceof HTMLAnchorElement;

    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        this.tour.skip();
        break;
      case 'ArrowRight':
        if (isTyping) return;
        event.preventDefault();
        this.tour.next();
        break;
      case 'ArrowLeft':
        if (isTyping) return;
        event.preventDefault();
        this.tour.prev();
        break;
      case 'Enter':
        // Buttons already handle Enter natively via click; only advance elsewhere.
        if (isTyping || isControl) return;
        event.preventDefault();
        this.tour.next();
        break;
      case 'Tab':
        this.trapFocus(event);
        break;
    }
  }

  private trapFocus(event: KeyboardEvent): void {
    const card = this.card()?.nativeElement;
    if (!card) return;
    const buttons = Array.from(card.querySelectorAll<HTMLButtonElement>('button:not([disabled])'));
    if (buttons.length === 0) return;
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    const active = document.activeElement;

    if (!card.contains(active)) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private prefersReducedMotion(): boolean {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /** Resolves the target for the current step, scrolls it into view, then lays out. */
  private enterStep(): void {
    this.target = findTarget(this.step.targets);
    if (this.target) {
      this.target.scrollIntoView({
        block: 'nearest',
        inline: 'nearest',
        behavior: this.prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
    this.scheduleLayout();
    // Card is rendered after change detection; defer focus until the DOM is updated.
    requestAnimationFrame(() => this.primary()?.nativeElement.focus({ preventScroll: true }));
  }

  private scheduleLayout(): void {
    cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(() => this.layout());
  }

  private layout(): void {
    if (!this.tour.active()) return;

    const el = this.target && this.target.isConnected && isVisible(this.target) ? this.target : null;
    if (!el) {
      this.spot.set(null);
      this.cardPos.set(null);
      return;
    }

    const r = el.getBoundingClientRect();
    const box: Box = {
      top: r.top - SPOT_PAD,
      left: r.left - SPOT_PAD,
      width: r.width + SPOT_PAD * 2,
      height: r.height + SPOT_PAD * 2,
    };
    this.spot.set(box);

    // Mobile: CSS renders the card as a bottom sheet.
    if (window.innerWidth <= MOBILE_MAX_W) {
      this.cardPos.set(null);
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cardEl = this.card()?.nativeElement;
    const ch = cardEl?.offsetHeight ?? 180;
    const cw = Math.min(CARD_MAX_W, vw - EDGE * 2);

    const below = box.top + box.height + CARD_GAP;
    const above = box.top - CARD_GAP - ch;
    let top: number;
    if (below + ch <= vh - EDGE) top = below;
    else if (above >= EDGE) top = above;
    else top = clamp(below, EDGE, vh - ch - EDGE);

    const left = clamp(box.left + box.width / 2 - cw / 2, EDGE, vw - cw - EDGE);
    this.cardPos.set({ top, left });
  }
}
