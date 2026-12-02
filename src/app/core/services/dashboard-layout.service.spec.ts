import { TestBed } from '@angular/core/testing';
import { DashboardLayoutService } from './dashboard-layout.service';
import { DEFAULT_WIDGETS } from '../data/portfolio.data';

const KEY = 'arthur_cloud_console_widgets_v1';

describe('DashboardLayoutService', () => {
  const create = () => TestBed.inject(DashboardLayoutService);
  const ids = (s: DashboardLayoutService) => s.widgets().map((w) => w.id);

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('starts with default widgets', () => {
    expect(ids(create())).toEqual(DEFAULT_WIDGETS.map((w) => w.id));
  });

  it('moveWidget reorders and ignores same/unknown ids', () => {
    const s = create();
    const first = DEFAULT_WIDGETS[0].id;
    const last = DEFAULT_WIDGETS[DEFAULT_WIDGETS.length - 1].id;
    s.moveWidget(first, last);
    expect(ids(s)[ids(s).length - 1]).toBe(first);
    const before = ids(s);
    s.moveWidget(first, first);
    s.moveWidget('nope' as any, first);
    expect(ids(s)).toEqual(before);
  });

  it('stepWidget swaps neighbours and respects bounds', () => {
    const s = create();
    const [a, b] = ids(s);
    s.stepWidget(a, 1);
    expect(ids(s).slice(0, 2)).toEqual([b, a]);
    s.stepWidget(b, -1);
    expect(ids(s)[0]).toBe(b);
    const snapshot = ids(s);
    s.stepWidget(snapshot[0], -1);
    s.stepWidget(snapshot[snapshot.length - 1], 1);
    expect(ids(s)).toEqual(snapshot);
  });

  it('toggleVisibility updates visibleWidgets and persists', () => {
    const s = create();
    const id = ids(s)[0];
    s.toggleVisibility(id);
    TestBed.flushEffects();
    expect(s.visibleWidgets().some((w) => w.id === id)).toBeFalse();
    const saved = JSON.parse(localStorage.getItem(KEY)!);
    expect(saved.find((w: any) => w.id === id).visible).toBeFalse();
  });

  it('toggleCustomizeMode flips the flag', () => {
    const s = create();
    s.toggleCustomizeMode();
    expect(s.customizeMode()).toBeTrue();
  });

  it('resetLayout restores defaults', () => {
    const s = create();
    s.toggleVisibility(ids(s)[0]);
    s.stepWidget(ids(s)[0], 1);
    s.resetLayout();
    expect(s.widgets()).toEqual(DEFAULT_WIDGETS);
  });

  it('restores saved order, skips unknown ids and appends missing ones', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify([{ id: 'quick-actions', visible: false }, { id: 'ghost', visible: true }]),
    );
    const s = create();
    expect(ids(s)[0]).toBe('quick-actions');
    expect(s.widgets()[0].visible).toBeFalse();
    expect(s.widgets().length).toBe(DEFAULT_WIDGETS.length);
  });

  it('falls back to defaults on corrupted storage', () => {
    localStorage.setItem(KEY, '%%%');
    expect(ids(create())).toEqual(DEFAULT_WIDGETS.map((w) => w.id));
  });

  it('falls back to defaults when stored value is not an array', () => {
    localStorage.setItem(KEY, '{"a":1}');
    expect(ids(create())).toEqual(DEFAULT_WIDGETS.map((w) => w.id));
  });
});
