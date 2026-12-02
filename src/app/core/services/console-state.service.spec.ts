import { TestBed } from '@angular/core/testing';
import { ConsoleStateService } from './console-state.service';

const KEY = 'arthur_cloud_console_prefs_v1';

describe('ConsoleStateService', () => {
  const create = () => TestBed.inject(ConsoleStateService);
  const flush = () => TestBed.flushEffects();

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('has sensible defaults', () => {
    const s = create();
    expect(s.provider()).toBe('aws');
    expect(s.theme()).toBe('dark');
    expect(s.lang()).toBe('pt');
    expect(s.viewMode()).toBe('console');
    expect(s.recentlyVisited().length).toBeGreaterThan(0);
  });

  it('setProvider persists to localStorage', () => {
    const s = create();
    s.setProvider('gcp');
    flush();
    expect(JSON.parse(localStorage.getItem(KEY)!).provider).toBe('gcp');
  });

  it('ignores invalid provider values', () => {
    const s = create();
    s.setProvider('foo' as any);
    expect(s.provider()).toBe('aws');
  });

  it('falls back to aws for an invalid persisted provider', () => {
    localStorage.setItem(KEY, JSON.stringify({ provider: 'oracle', theme: 'light' }));
    const s = create();
    expect(s.provider()).toBe('aws');
    expect(s.theme()).toBe('light');
  });

  it('falls back to defaults on corrupted JSON', () => {
    localStorage.setItem(KEY, '{not json');
    expect(create().provider()).toBe('aws');
  });

  it('recordVisit dedupes, moves to front and caps at 6', () => {
    const s = create();
    s.recentlyVisited.set(['iam', 'lambda', 's3']);
    s.recordVisit('s3');
    expect(s.recentlyVisited()).toEqual(['s3', 'iam', 'lambda']);
    for (const k of ['home', 'iam', 'lambda', 's3', 'cloudwatch', 'sns', 'billing', 'architecture'] as const) {
      s.recordVisit(k);
    }
    expect(s.recentlyVisited().length).toBe(6);
    expect(new Set(s.recentlyVisited()).size).toBe(6);
    expect(s.recentlyVisited()[0]).toBe('architecture');
  });

  it('drops unknown persisted recent keys', () => {
    localStorage.setItem(KEY, JSON.stringify({ recent: ['bogus', 'iam', 'nope', 's3'] }));
    expect(create().recentlyVisited()).toEqual(['iam', 's3']);
  });

  it('uses default recents when all persisted keys are unknown', () => {
    localStorage.setItem(KEY, JSON.stringify({ recent: ['bogus'] }));
    expect(create().recentlyVisited()).toContain('iam');
  });

  it('applies data-provider and data-theme to <html>', () => {
    const s = create();
    flush();
    const html = document.documentElement;
    expect(html.getAttribute('data-provider')).toBe('aws');
    s.setProvider('azure');
    s.setTheme('light');
    flush();
    expect(html.getAttribute('data-provider')).toBe('azure');
    expect(html.getAttribute('data-theme')).toBe('light');
    s.setLanguage('en');
    flush();
    expect(html.getAttribute('lang')).toBe('en');
  });
});
