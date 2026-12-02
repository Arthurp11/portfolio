import { Injectable, computed, signal } from '@angular/core';
import { TOUR_STEPS } from './onboarding-tour.steps';

const STORAGE_KEY = 'arthur_tour_done_v1';

@Injectable({ providedIn: 'root' })
export class OnboardingTourService {
  readonly steps = TOUR_STEPS;
  readonly total = TOUR_STEPS.length;

  readonly active = signal(false);
  readonly step = signal(0);
  readonly current = computed(() => TOUR_STEPS[this.step()]);
  readonly isFirst = computed(() => this.step() === 0);
  readonly isLast = computed(() => this.step() === TOUR_STEPS.length - 1);

  private autoTimer: ReturnType<typeof setTimeout> | null = null;

  /** Auto-starts the tour once per browser, after a short delay. */
  scheduleFirstVisit(delayMs = 800): void {
    if (this.hasCompleted() || this.active() || this.autoTimer !== null) return;
    this.autoTimer = setTimeout(() => {
      this.autoTimer = null;
      if (this.hasCompleted()) return;
      this.markCompleted();
      this.start();
    }, delayMs);
  }

  cancelScheduled(): void {
    if (this.autoTimer !== null) {
      clearTimeout(this.autoTimer);
      this.autoTimer = null;
    }
  }

  /** Starts (or restarts) the tour from step 1. */
  start(): void {
    this.step.set(0);
    this.active.set(true);
  }

  next(): void {
    if (!this.active()) return;
    if (this.isLast()) {
      this.finish();
      return;
    }
    this.step.update((i) => i + 1);
  }

  prev(): void {
    if (!this.active() || this.isFirst()) return;
    this.step.update((i) => i - 1);
  }

  skip(): void {
    this.finish();
  }

  private finish(): void {
    this.markCompleted();
    this.active.set(false);
    this.step.set(0);
  }

  private hasCompleted(): boolean {
    try {
      return localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }

  private markCompleted(): void {
    try {
      localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Storage unavailable (private mode / quota): tour may show again.
    }
  }
}
