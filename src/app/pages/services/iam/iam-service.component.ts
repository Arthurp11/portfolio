import { DestroyRef, Component, OnInit, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { PROFILE_DATA, SKILL_GROUPS } from '../../../core/data/portfolio.data';
import { SkillGroup } from '../../../core/models/portfolio.model';
import { ConsoleStateService } from '../../../core/services/console-state.service';
import { I18nService } from '../../../core/services/i18n.service';

export type IamPolicyViewMode = 'visual' | 'json';
export type IamLayoutMode = 'cards' | 'all';

export interface RenderedJson {
  readonly raw: string;
  readonly html: string;
  readonly filename: string;
}

const AWS_POLICY_VERSION = '2012-10-17';
const JSON_TOKEN_RE =
  /("(?:\\.|[^"\\])*")(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[{}[\],:]/g;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Lowercase, accent-free, hyphen-separated slug: "CI/CD (GitHub Actions)" -> "ci-cd-github-actions". */
function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Wraps JSON tokens in classed spans. Each line is escaped as it is tokenized, so no raw HTML leaks through. */
function highlightJsonLine(line: string): string {
  let out = '';
  let last = 0;
  for (const match of line.matchAll(JSON_TOKEN_RE)) {
    const index = match.index ?? 0;
    out += escapeHtml(line.slice(last, index));
    const text = match[0];
    if (match[1] !== undefined) {
      if (match[2] !== undefined) {
        out += `<span class="tok-key">${escapeHtml(match[1])}</span><span class="tok-punct">${escapeHtml(match[2])}</span>`;
      } else {
        out += `<span class="tok-str">${escapeHtml(match[1])}</span>`;
      }
    } else if (/^(?:true|false)$/.test(text)) {
      out += `<span class="tok-bool">${text}</span>`;
    } else if (text === 'null') {
      out += `<span class="tok-null">${text}</span>`;
    } else if (/^-?\d/.test(text)) {
      out += `<span class="tok-num">${escapeHtml(text)}</span>`;
    } else {
      out += `<span class="tok-punct">${escapeHtml(text)}</span>`;
    }
    last = index + text.length;
  }
  return out + escapeHtml(line.slice(last));
}

function renderJson(document: unknown, filename: string): RenderedJson {
  const raw = JSON.stringify(document, null, 2);
  const html = raw
    .split('\n')
    .map(
      (line, i) =>
        `<span class="iam-json-line"><span class="iam-json-ln" aria-hidden="true">${i + 1}</span>` +
        `<span class="iam-json-code">${highlightJsonLine(line) || ' '}</span></span>`,
    )
    .join('');
  return { raw, html, filename };
}

@Component({
  selector: 'app-iam-service',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './iam-service.component.html',
  styleUrl: './iam-service.component.scss',
})
export class IamServiceComponent implements OnInit {
  readonly state = inject(ConsoleStateService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  readonly i18n = inject(I18nService);

  readonly profile = PROFILE_DATA;
  readonly skillGroups = SKILL_GROUPS;
  get iamArn(): string {
    return this.state.meta(this.state.getServiceMeta('iam')).arnOrId;
  }
  readonly totalSkillsCount = SKILL_GROUPS.reduce((sum, group) => sum + group.items.length, 0);

  /** Per-policy Visual / JSON mode, keyed by group id. Defaults to visual. */
  readonly cardViews = signal<Record<string, IamPolicyViewMode>>({});
  /** Section layout: individual policy cards, or one combined JSON document. */
  readonly layout = signal<IamLayoutMode>('cards');
  readonly highlightedPolicyId = signal<string | null>(null);
  readonly copiedId = signal<string | null>(null);

  /** Pre-rendered (highlighted) JSON for every policy, recomputed when provider, account or language changes. */
  readonly renderedPolicies = computed<Record<string, RenderedJson>>(() => {
    const provider = this.state.provider();
    const rendered: Record<string, RenderedJson> = {};
    for (const group of SKILL_GROUPS) {
      rendered[group.id] = renderJson(this.buildDocument([group]), `${group.id}.${provider}.json`);
    }
    return rendered;
  });

  readonly renderedAll = computed<RenderedJson>(() =>
    renderJson(this.buildDocument(SKILL_GROUPS), `all-policies.${this.state.provider()}.json`),
  );

  private copyTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.state.recordVisit('iam');

    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const policyId = params.get('policy');
        if (policyId && this.skillGroups.some((group) => group.id === policyId)) {
          this.highlightedPolicyId.set(policyId);
          this.layout.set('cards');
          this.scrollToPolicy(policyId);
        } else {
          this.highlightedPolicyId.set(null);
        }
      });
  }

  viewOf(groupId: string): IamPolicyViewMode {
    return this.cardViews()[groupId] ?? 'visual';
  }

  setPolicyView(groupId: string, mode: IamPolicyViewMode): void {
    this.cardViews.update((views) => ({ ...views, [groupId]: mode }));
  }

  setLayout(mode: IamLayoutMode): void {
    this.layout.set(mode);
  }

  copyArn(): void {
    this.copyText('arn', this.iamArn);
  }

  copyJson(key: string, rendered: RenderedJson): void {
    this.copyText(key, rendered.raw);
  }

  downloadJson(rendered: RenderedJson): void {
    if (typeof document === 'undefined' || typeof URL === 'undefined') return;
    const blob = new Blob([rendered.raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = rendered.filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  /** Builds the provider-specific document for one or more skill policies. */
  private buildDocument(groups: readonly SkillGroup[]): unknown {
    const provider = this.state.provider();
    const account = this.state.accountValue();

    if (provider === 'azure') {
      const roles = groups.map((group) => this.azureRole(group, account));
      return roles.length === 1 ? roles[0] : roles;
    }

    if (provider === 'gcp') {
      const roles = groups.map((group) => this.gcpRole(group, account));
      return roles.length === 1 ? roles[0] : roles;
    }

    return {
      Version: AWS_POLICY_VERSION,
      Statement: groups.map((group) => ({
        Sid: group.policyName,
        Effect: group.effect,
        Action: group.items.map((item) => `${slugify(item)}:*`),
        Resource: `arn:aws:iam::${account}:skill/${group.id}`,
      })),
    };
  }

  private azureRole(group: SkillGroup, subscriptionId: string): object {
    return {
      Name: group.policyName,
      IsCustom: true,
      Description: this.i18n.pick(group.title),
      Actions: group.items.map((item) => `Skills.${item.replace(/[^A-Za-z0-9]/g, '')}/*`),
      AssignableScopes: [`/subscriptions/${subscriptionId}`],
    };
  }

  private gcpRole(group: SkillGroup, projectId: string): object {
    const roleId = group.policyName.charAt(0).toLowerCase() + group.policyName.slice(1);
    return {
      name: `projects/${projectId}/roles/${roleId}`,
      title: this.i18n.pick(group.title),
      includedPermissions: group.items.map((item) => `skills.${slugify(item).replace(/-/g, '')}.use`),
      stage: 'GA',
    };
  }

  private copyText(key: string, value: string): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(value);
    }

    this.copiedId.set(key);
    if (this.copyTimer) {
      clearTimeout(this.copyTimer);
    }
    this.copyTimer = setTimeout(() => {
      if (this.copiedId() === key) {
        this.copiedId.set(null);
      }
    }, 2000);
  }

  private scrollToPolicy(policyId: string): void {
    if (typeof document === 'undefined') return;
    setTimeout(() => {
      document.getElementById(`policy-${policyId}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 60);
  }
}
