import { Injectable, computed, effect, signal } from '@angular/core';
import { DEFAULT_WIDGETS } from '../data/portfolio.data';
import { DashboardWidgetConfig, WidgetId } from '../models/portfolio.model';

const LAYOUT_STORAGE_KEY = 'arthur_cloud_console_widgets_v1';

@Injectable({ providedIn: 'root' })
export class DashboardLayoutService {
  readonly widgets = signal<DashboardWidgetConfig[]>(this.loadWidgets());
  readonly visibleWidgets = computed(() => this.widgets().filter((w) => w.visible));
  readonly customizeMode = signal<boolean>(false);

  constructor() {
    effect(() => {
      this.saveWidgets(this.widgets());
    });
  }

  toggleCustomizeMode(): void {
    this.customizeMode.update((v) => !v);
  }

  toggleVisibility(id: WidgetId): void {
    this.widgets.update((items) =>
      items.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w)),
    );
  }

  moveWidget(fromId: WidgetId, toId: WidgetId): void {
    if (fromId === toId) return;
    this.widgets.update((items) => {
      const copy = [...items];
      const fromIdx = copy.findIndex((w) => w.id === fromId);
      const toIdx = copy.findIndex((w) => w.id === toId);
      if (fromIdx < 0 || toIdx < 0) return items;
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
  }

  stepWidget(id: WidgetId, direction: -1 | 1): void {
    this.widgets.update((items) => {
      const idx = items.findIndex((w) => w.id === id);
      const target = idx + direction;
      if (idx < 0 || target < 0 || target >= items.length) return items;
      const copy = [...items];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  }

  resetLayout(): void {
    this.widgets.set(DEFAULT_WIDGETS.map((w) => ({ ...w })));
  }

  private loadWidgets(): DashboardWidgetConfig[] {
    if (typeof localStorage === 'undefined') {
      return DEFAULT_WIDGETS.map((w) => ({ ...w }));
    }
    try {
      const raw = localStorage.getItem(LAYOUT_STORAGE_KEY);
      if (!raw) return DEFAULT_WIDGETS.map((w) => ({ ...w }));
      const saved = JSON.parse(raw) as Array<{ id: WidgetId; visible: boolean }>;
      const defaultMap = new Map(DEFAULT_WIDGETS.map((w) => [w.id, w]));
      const ordered: DashboardWidgetConfig[] = [];

      for (const entry of saved) {
        const base = defaultMap.get(entry.id);
        if (base) {
          ordered.push({ ...base, visible: Boolean(entry.visible) });
          defaultMap.delete(entry.id);
        }
      }
      for (const remaining of defaultMap.values()) {
        ordered.push({ ...remaining });
      }
      return ordered;
    } catch {
      return DEFAULT_WIDGETS.map((w) => ({ ...w }));
    }
  }

  private saveWidgets(widgets: DashboardWidgetConfig[]): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const compact = widgets.map((w) => ({ id: w.id, visible: w.visible }));
      localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage errors
    }
  }
}
