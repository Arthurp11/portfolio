import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  CLOUD_SERVICES,
  CONTACT_LINKS,
  EXPERIENCES,
  PROFILE_DATA,
  PROJECTS,
  SKILL_GROUPS,
  STAT_METRICS,
} from '../../core/data/portfolio.data';
import { CloudProvider, ExperienceItem, ProjectItem, ServiceKey, SkillGroup } from '../../core/models/portfolio.model';
import { ConsoleStateService } from '../../core/services/console-state.service';
import { I18nService } from '../../core/services/i18n.service';

export type SegClass = 'ok' | 'err' | 'mut' | 'acc' | 'warn' | 'key';

export interface Seg {
  t: string;
  c?: SegClass;
  href?: string;
}

export interface TerminalLine {
  id: number;
  kind: 'command' | 'output' | 'info' | 'error' | 'json';
  segs: Seg[];
}

type Action = 'fn-list' | 'fn-get' | 'st-list' | 'st-get' | 'iam-list' | 'iam-get' | 'mon' | 'contact';
interface Leaf {
  a: Action;
  flag?: string;
  pos?: boolean;
  ifTarget?: Action;
}
interface Tree {
  [key: string]: Tree | Leaf;
}

const isLeaf = (n: Tree | Leaf): n is Leaf => typeof (n as Leaf).a === 'string';

const CLI_BIN: Record<CloudProvider, string> = { aws: 'aws', azure: 'az', gcp: 'gcloud' };
const BIN_PROVIDER: Record<string, CloudProvider> = { aws: 'aws', az: 'azure', gcloud: 'gcp' };
const PROVIDER_NAME: Record<CloudProvider, string> = { aws: 'AWS', azure: 'Azure', gcp: 'Google Cloud' };

const CLI_TREE: Record<CloudProvider, Tree> = {
  aws: {
    lambda: {
      'list-functions': { a: 'fn-list' },
      'get-function': { a: 'fn-get', flag: '--function-name' },
    },
    s3: { ls: { a: 'st-list', pos: true, ifTarget: 'st-get' } },
    s3api: {
      'list-buckets': { a: 'st-list' },
      'get-object': { a: 'st-get', flag: '--bucket' },
    },
    iam: {
      'list-policies': { a: 'iam-list' },
      'get-policy': { a: 'iam-get', flag: '--policy-name' },
    },
    cloudwatch: { 'get-metric-data': { a: 'mon' }, 'list-metrics': { a: 'mon' } },
    sns: { publish: { a: 'contact' } },
  },
  azure: {
    functionapp: { list: { a: 'fn-list' }, show: { a: 'fn-get', flag: '--name' } },
    storage: {
      container: { list: { a: 'st-list' }, show: { a: 'st-get', flag: '--name' } },
    },
    role: { definition: { list: { a: 'iam-list', flag: '--name', ifTarget: 'iam-get' } } },
    monitor: { metrics: { list: { a: 'mon' } } },
    communication: { email: { send: { a: 'contact' } } },
  },
  gcp: {
    functions: { list: { a: 'fn-list' }, describe: { a: 'fn-get', pos: true } },
    storage: { ls: { a: 'st-list', pos: true, ifTarget: 'st-get' } },
    iam: { roles: { list: { a: 'iam-list' }, describe: { a: 'iam-get', pos: true } } },
    monitoring: {
      metrics: { list: { a: 'mon' } },
      'time-series': { list: { a: 'mon' } },
    },
    pubsub: { topics: { publish: { a: 'contact', pos: true } } },
  },
};

const CLI_EXAMPLES: Record<CloudProvider, Record<'fn' | 'st' | 'iam' | 'mon' | 'contact', [string, string][]>> = {
  aws: {
    fn: [['aws lambda list-functions', 'experience'], ['aws lambda get-function --function-name <id>', 'experience']],
    st: [['aws s3 ls', 'projects'], ['aws s3 ls s3://<bucket>', 'project'], ['aws s3api get-object --bucket <id>', 'project']],
    iam: [['aws iam list-policies', 'skills'], ['aws iam get-policy --policy-name <name>', 'skills']],
    mon: [['aws cloudwatch get-metric-data', 'metrics']],
    contact: [['aws sns publish', 'contact']],
  },
  azure: {
    fn: [['az functionapp list', 'experience'], ['az functionapp show --name <id>', 'experience']],
    st: [['az storage container list', 'projects'], ['az storage container show --name <id>', 'project']],
    iam: [['az role definition list', 'skills'], ['az role definition list --name <name>', 'skills']],
    mon: [['az monitor metrics list', 'metrics']],
    contact: [['az communication email send', 'contact']],
  },
  gcp: {
    fn: [['gcloud functions list', 'experience'], ['gcloud functions describe <id>', 'experience']],
    st: [['gcloud storage ls', 'projects'], ['gcloud storage ls gs://<bucket>', 'project']],
    iam: [['gcloud iam roles list', 'skills'], ['gcloud iam roles describe <name>', 'skills']],
    mon: [['gcloud monitoring metrics list', 'metrics'], ['gcloud monitoring time-series list', 'metrics']],
    contact: [['gcloud pubsub topics publish contact', 'contact']],
  },
};

const SERVICE_ALIASES: Record<string, { key: ServiceKey; route: string }> = {
  '': { key: 'home', route: '/' },
  '~': { key: 'home', route: '/' },
  '/': { key: 'home', route: '/' },
  home: { key: 'home', route: '/' },
  console: { key: 'home', route: '/' },
  iam: { key: 'iam', route: '/services/iam' },
  about: { key: 'iam', route: '/services/iam' },
  sobre: { key: 'iam', route: '/services/iam' },
  skills: { key: 'iam', route: '/services/iam' },
  lambda: { key: 'lambda', route: '/services/lambda' },
  functions: { key: 'lambda', route: '/services/lambda' },
  functionapp: { key: 'lambda', route: '/services/lambda' },
  experience: { key: 'lambda', route: '/services/lambda' },
  experiencia: { key: 'lambda', route: '/services/lambda' },
  s3: { key: 's3', route: '/services/s3' },
  storage: { key: 's3', route: '/services/s3' },
  projects: { key: 's3', route: '/services/s3' },
  projetos: { key: 's3', route: '/services/s3' },
  cloudwatch: { key: 'cloudwatch', route: '/services/cloudwatch' },
  monitor: { key: 'cloudwatch', route: '/services/cloudwatch' },
  monitoring: { key: 'cloudwatch', route: '/services/cloudwatch' },
  metrics: { key: 'cloudwatch', route: '/services/cloudwatch' },
  metricas: { key: 'cloudwatch', route: '/services/cloudwatch' },
  logs: { key: 'cloudwatch', route: '/services/cloudwatch' },
  sns: { key: 'sns', route: '/services/sns' },
  ses: { key: 'sns', route: '/services/sns' },
  contact: { key: 'sns', route: '/services/sns' },
  contato: { key: 'sns', route: '/services/sns' },
  billing: { key: 'billing', route: '/services/billing' },
  cost: { key: 'billing', route: '/services/billing' },
  architecture: { key: 'architecture', route: '/services/architecture' },
  arquitetura: { key: 'architecture', route: '/services/architecture' },
  diagram: { key: 'architecture', route: '/services/architecture' },
};

const NAV_COMPLETIONS = ['home', 'about', 'skills', 'experience', 'projects', 'metrics', 'contact', 'iam', 'lambda', 's3', 'cloudwatch', 'sns', 'billing', 'architecture'];
const FILES = ['about.txt', 'skills.json', 'experience.txt', 'contact.txt'];
const GENERIC_COMMANDS = [
  'help', 'whoami', 'ls', 'cd', 'open', 'cat', 'contact', 'resume', 'cv', 'theme', 'lang', 'switch',
  'history', 'date', 'echo', 'neofetch', 'clear', 'exit', 'sudo', 'coffee', 'cowsay', 'rm',
];

const ok = (t: string): Seg => ({ t, c: 'ok' });
const mut = (t: string): Seg => ({ t, c: 'mut' });
const acc = (t: string): Seg => ({ t, c: 'acc' });
const key = (t: string): Seg => ({ t, c: 'key' });
const warn = (t: string): Seg => ({ t, c: 'warn' });
const plain = (t: string): Seg => ({ t });
const link = (t: string, href: string): Seg => ({ t, c: 'acc', href });
const NL: Seg = plain('\n');

@Component({
  selector: 'app-cloud-shell',
  standalone: true,
  imports: [],
  templateUrl: './cloud-shell.component.html',
  styleUrl: './cloud-shell.component.scss',
})
export class CloudShellComponent {
  readonly state = inject(ConsoleStateService);
  readonly i18n = inject(I18nService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private readonly cmdInput = viewChild<ElementRef<HTMLInputElement>>('cmdInput');
  private readonly outputArea = viewChild<ElementRef<HTMLDivElement>>('outputArea');

  private lineSeq = 1;
  private readonly history = signal<string[]>([]);
  private historyIndex = -1;
  private draft = '';
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private lastProvider: CloudProvider = this.state.provider();

  readonly busy = signal(false);

  readonly prompt = computed(() => this.state.terms().shellPrompt('arthur'));
  readonly bannerTitle = computed(() => {
    const shell = this.state.terms().shellName;
    const region = this.state.activeRegion().split(' ')[0];
    return `${shell} · ${region} (${this.state.provider() === 'gcp' ? PROFILE_DATA.gcpProjectId : PROFILE_DATA.shortName})`;
  });

  readonly isTall = signal(false);
  readonly commandInput = signal('');
  readonly quickCommands = computed(() => {
    const first = CLI_EXAMPLES[this.state.provider()].fn[0][0];
    return ['help', 'whoami', 'neofetch', first, 'sudo hire arthur'];
  });
  readonly lines = signal<TerminalLine[]>([
    {
      id: this.nextId(),
      kind: 'info',
      segs: [plain(`${this.bannerTitle()} — ${this.i18n.pick(this.state.terms().shellBanner)}`)],
    },
  ]);

  constructor() {
    this.destroyRef.onDestroy(() => this.cancelTimers());

    effect(() => {
      if (this.state.cloudShellOpen()) {
        queueMicrotask(() => {
          this.focusInput();
          this.scrollToBottom();
        });
      }
    });

    effect(() => {
      this.lines();
      queueMicrotask(() => this.scrollToBottom());
    });

    // Print a fresh banner whenever the provider changes (shell command or header switcher).
    effect(() => {
      const provider = this.state.provider();
      untracked(() => {
        if (provider === this.lastProvider) return;
        this.lastProvider = provider;
        this.printBanner();
      });
    });
  }

  toggleHeight(): void {
    this.isTall.update((v) => !v);
    this.focusInput();
  }

  clearTerminal(): void {
    this.lines.set([]);
    this.focusInput();
  }

  closeShell(): void {
    this.state.setCloudShellOpen(false);
  }

  focusInput(): void {
    this.cmdInput()?.nativeElement.focus();
  }

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.commandInput.set(target.value);
    this.historyIndex = -1;
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.ctrlKey && !event.metaKey && !event.altKey) {
      const k = event.key.toLowerCase();
      if (k === 'l') {
        event.preventDefault();
        this.lines.set([]);
        return;
      }
      if (k === 'c') {
        event.preventDefault();
        this.cancelTimers();
        this.busy.set(false);
        this.appendSegs('command', [acc(`${this.prompt()} `), plain(this.commandInput()), mut('^C')]);
        this.commandInput.set('');
        this.historyIndex = -1;
        return;
      }
    }

    if (event.key === 'Tab') {
      event.preventDefault();
      this.autocomplete();
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      if (this.busy()) return;
      const raw = this.commandInput();
      this.commandInput.set('');
      this.runCommand(raw);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      const items = this.history();
      if (items.length === 0) return;
      if (this.historyIndex === -1) {
        this.draft = this.commandInput();
        this.historyIndex = items.length - 1;
      } else if (this.historyIndex > 0) {
        this.historyIndex--;
      }
      this.commandInput.set(items[this.historyIndex]);
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const items = this.history();
      if (this.historyIndex === -1) return;
      if (this.historyIndex < items.length - 1) {
        this.historyIndex++;
        this.commandInput.set(items[this.historyIndex]);
      } else {
        this.historyIndex = -1;
        this.commandInput.set(this.draft);
      }
    }
  }

  // ---------------------------------------------------------------- autocomplete

  private autocomplete(): void {
    const input = this.commandInput();
    const endsWithSpace = /\s$/.test(input);
    const tokens = input.split(/\s+/).filter(Boolean);
    const cur = endsWithSpace ? '' : (tokens.pop() ?? '');
    const prev = tokens;
    const candidates = this.candidatesFor(prev, cur).filter((c) => c.toLowerCase().startsWith(cur.toLowerCase()));
    if (candidates.length === 0) return;

    const base = [...prev].join(' ');
    const join = (word: string) => (base ? `${base} ${word}` : word);

    if (candidates.length === 1) {
      this.commandInput.set(`${join(candidates[0])} `);
      return;
    }

    let common = candidates[0];
    for (const c of candidates) {
      while (!c.toLowerCase().startsWith(common.toLowerCase())) common = common.slice(0, -1);
    }
    if (common.length > cur.length) {
      this.commandInput.set(join(common));
      return;
    }
    this.appendSegs('command', [acc(`${this.prompt()} `), plain(input)]);
    this.appendSegs('output', [mut(candidates.join('   '))]);
  }

  private candidatesFor(prev: string[], cur: string): string[] {
    if (prev.length === 0) {
      return [...GENERIC_COMMANDS, ...Object.keys(BIN_PROVIDER)];
    }
    const cmd = prev[0].toLowerCase();
    const idx = prev.length;
    const projectIds = PROJECTS.map((p) => p.id);
    const expIds = EXPERIENCES.map((e) => e.id);

    if (cmd in BIN_PROVIDER) return this.cliCandidates(BIN_PROVIDER[cmd], prev.slice(1), cur);
    if (idx !== 1 && !(cmd === 'sudo' && idx === 2)) return [];
    switch (cmd) {
      case 'cd':
        return NAV_COMPLETIONS;
      case 'open':
        return [...NAV_COMPLETIONS, ...projectIds, ...expIds, ...SKILL_GROUPS.map((g) => g.id)];
      case 'cat':
        return FILES;
      case 'theme':
        return ['dark', 'light'];
      case 'lang':
        return ['pt', 'en'];
      case 'switch':
        return ['aws', 'azure', 'gcp'];
      case 'ls':
        return ['services', 'projects', 'experience', 'skills'];
      case 'sudo':
        return idx === 1 ? ['hire'] : ['arthur'];
      default:
        return [];
    }
  }

  private cliCandidates(provider: CloudProvider, prev: string[], cur: string): string[] {
    let node: Tree | Leaf = CLI_TREE[provider];
    const rest: string[] = [];
    for (const tok of prev) {
      if (isLeaf(node)) {
        rest.push(tok);
      } else if (tok in node) {
        node = node[tok];
      } else {
        return [];
      }
    }
    if (!isLeaf(node)) return Object.keys(node);
    const leaf = node;
    const last = rest[rest.length - 1];
    const wantsValue = (!!leaf.flag && last === leaf.flag) || (!!leaf.pos && rest.filter((r) => !r.startsWith('-')).length === 0);
    if (wantsValue || (leaf.flag && last?.startsWith(`${leaf.flag}=`))) {
      return this.resourceNames(leaf, provider, cur, !!leaf.flag && last === leaf.flag);
    }
    return leaf.flag && !rest.includes(leaf.flag) ? [leaf.flag] : [];
  }

  private resourceNames(leaf: Leaf, provider: CloudProvider, cur: string, viaFlag: boolean): string[] {
    const act = leaf.ifTarget ?? leaf.a;
    if (act === 'fn-get') return EXPERIENCES.map((e) => this.fnNameFor(e, provider));
    if (act === 'iam-get') return SKILL_GROUPS.map((g) => g.policyName);
    if (act === 'st-get') {
      const ids = PROJECTS.map((p) => this.bucketFor(p, provider));
      if (viaFlag) return ids;
      const scheme = provider === 'gcp' ? 'gs://' : provider === 'aws' ? 's3://' : '';
      return ids.map((i) => `${scheme}${i}`);
    }
    return [];
  }

  // ---------------------------------------------------------------- command dispatch

  runCommand(raw: string): void {
    const trimmed = raw.trim();
    if (!trimmed) {
      this.appendSegs('command', [acc(this.prompt())]);
      return;
    }

    this.appendSegs('command', [acc(`${this.prompt()} `), plain(trimmed)]);
    this.history.update((items) => [...items, trimmed]);
    this.historyIndex = -1;

    const tokens = this.tokenize(trimmed);
    const cmd = (tokens[0] ?? '').toLowerCase();
    const args = tokens.slice(1);
    const arg = args.join(' ').toLowerCase();

    if (cmd === 'clear') {
      this.lines.set([]);
      this.focusInput();
      return;
    }

    if (cmd in BIN_PROVIDER) {
      this.handleCli(BIN_PROVIDER[cmd], tokens);
    } else if (cmd === 'help' || cmd === '?') {
      this.printHelp();
    } else if (cmd === 'whoami') {
      this.printWhoami();
    } else if (cmd === 'ls') {
      this.handleLs(arg);
    } else if (cmd === 'cd' || cmd === 'open') {
      this.handleNavigate(arg, cmd === 'open');
    } else if (cmd === 'cat') {
      this.handleCat(arg);
    } else if (cmd === 'contact') {
      this.printContact();
    } else if (cmd === 'theme') {
      this.handleTheme(arg);
    } else if (cmd === 'lang') {
      this.handleLang(arg);
    } else if (cmd === 'cv' || cmd === 'resume') {
      this.state.setViewMode('cv');
      this.info(this.i18n.text('Modo Currículo Clássico ativado.', 'Classic CV view activated.'));
    } else if (cmd === 'switch') {
      this.handleSwitch(arg);
    } else if (cmd === 'history') {
      this.printHistory();
    } else if (cmd === 'date') {
      this.appendSegs('output', [plain(new Date().toString())]);
    } else if (cmd === 'echo') {
      this.appendSegs('output', [plain(args.join(' '))]);
    } else if (cmd === 'neofetch') {
      this.printNeofetch();
    } else if (cmd === 'exit' || cmd === 'logout') {
      this.info(this.i18n.text('Até logo!', 'Bye!'));
      this.closeShell();
      return;
    } else if (cmd === 'sudo') {
      this.handleSudo(args);
    } else if (cmd === 'rm') {
      this.handleRm(args.join(' '));
    } else if (cmd === 'coffee' || cmd === 'cafe' || cmd === 'café') {
      this.printCoffee();
    } else if (cmd === 'cowsay') {
      this.printCowsay(args.join(' '));
    } else {
      this.error(
        this.i18n.text(
          `Comando não encontrado: "${trimmed}". Digite "help" para ver os comandos disponíveis.`,
          `Command not found: "${trimmed}". Type "help" to list available commands.`,
        ),
      );
    }

    this.focusInput();
  }

  private tokenize(input: string): string[] {
    const out: string[] = [];
    const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(input))) out.push(m[1] ?? m[2] ?? m[3]);
    return out;
  }

  // ---------------------------------------------------------------- provider CLIs

  private handleCli(cliProvider: CloudProvider, tokens: string[]): void {
    const current = this.state.provider();
    const bin = tokens[0].toLowerCase();
    if (cliProvider !== current) {
      this.appendSegs('error', [
        { t: `${bin}: command not found`, c: 'err' },
        mut(
          this.i18n.text(
            ` — você está em ${PROVIDER_NAME[current]}. Tente `,
            ` — you're on ${PROVIDER_NAME[current]}. Try `,
          ),
        ),
        acc(CLI_EXAMPLES[current].fn[0][0]),
        mut(this.i18n.text(' ou ', ' or ')),
        acc(`switch ${cliProvider}`),
      ]);
      return;
    }

    let node: Tree | Leaf = CLI_TREE[current];
    const path: string[] = [bin];
    let i = 1;
    while (i < tokens.length && !isLeaf(node)) {
      const tok = tokens[i];
      if (tok.startsWith('-')) break;
      const next: Tree | Leaf | undefined = node[tok];
      if (!next) {
        this.error(
          this.i18n.text(
            `${path.join(' ')}: subcomando inválido "${tok}". Opções: ${Object.keys(node).join(', ')}`,
            `${path.join(' ')}: invalid subcommand "${tok}". Options: ${Object.keys(node).join(', ')}`,
          ),
        );
        return;
      }
      node = next;
      path.push(tok);
      i++;
    }
    if (!isLeaf(node)) {
      this.appendSegs('output', [
        mut(this.i18n.text('Uso: ', 'Usage: ')),
        plain(`${path.join(' ')} <${Object.keys(node).join('|')}>`),
      ]);
      return;
    }

    const flags: Record<string, string> = {};
    const positional: string[] = [];
    for (; i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok.startsWith('--')) {
        const eq = tok.indexOf('=');
        if (eq > 0) {
          flags[tok.slice(0, eq)] = tok.slice(eq + 1);
        } else if (tokens[i + 1] && !tokens[i + 1].startsWith('-')) {
          flags[tok] = tokens[++i];
        } else {
          flags[tok] = '';
        }
      } else {
        positional.push(tok);
      }
    }

    const target = (node.flag ? flags[node.flag] : undefined) || (node.pos ? positional[0] : undefined);
    const action: Action = target && node.ifTarget ? node.ifTarget : node.a;
    this.runAction(action, target, current, path.join(' '));
  }

  private runAction(action: Action, target: string | undefined, provider: CloudProvider, cmdPath: string): void {
    switch (action) {
      case 'fn-list':
        return this.fnList(provider);
      case 'fn-get':
        return this.fnGet(target, provider, cmdPath);
      case 'st-list':
        return this.stList(provider);
      case 'st-get':
        return this.stGet(target, provider, cmdPath);
      case 'iam-list':
        return this.iamList();
      case 'iam-get':
        return this.iamGet(target, cmdPath);
      case 'mon':
        return this.metrics();
      case 'contact':
        return this.publish(provider);
    }
  }

  private fnNameFor(e: ExperienceItem, provider: CloudProvider): string {
    return provider === 'azure' ? e.azureResourceName : provider === 'gcp' ? e.gcpFunctionName : e.functionName;
  }

  private bucketFor(p: ProjectItem, provider: CloudProvider): string {
    return provider === 'azure' ? p.azureContainerName : provider === 'gcp' ? p.gcpBucketName : p.bucketName;
  }

  private findExperience(q: string): ExperienceItem | undefined {
    const n = q.toLowerCase();
    return EXPERIENCES.find(
      (e) => [e.id, e.functionName, e.azureResourceName, e.gcpFunctionName].some((v) => v.toLowerCase() === n || n.endsWith(`:${v.toLowerCase()}`)),
    );
  }

  private findProject(q: string): ProjectItem | undefined {
    const n = q.toLowerCase().replace(/^(s3|gs):\/\//, '').replace(/\/+$/, '').split('/')[0];
    return PROJECTS.find((p) =>
      [p.id, p.repoName, p.bucketName, p.azureContainerName, p.gcpBucketName].some((v) => v.toLowerCase() === n),
    );
  }

  private findPolicy(q: string): SkillGroup | undefined {
    const n = q.toLowerCase().replace(/^roles\//, '');
    return SKILL_GROUPS.find((g) => g.id.toLowerCase() === n || g.policyName.toLowerCase() === n);
  }

  private fnList(provider: CloudProvider): void {
    const rows = EXPERIENCES.map((e) => [
      acc(this.fnNameFor(e, provider)),
      plain(e.runtime),
      plain(e.company),
      mut(this.i18n.pick(e.period)),
    ]);
    this.table(
      [this.i18n.pick(this.state.terms().fnNameLabel), 'Runtime', this.i18n.text('Empresa', 'Company'), this.i18n.text('Período', 'Period')],
      rows,
    );
    this.hint(this.i18n.text('Detalhes', 'Details'), CLI_EXAMPLES[provider].fn[1][0]);
  }

  private fnGet(target: string | undefined, provider: CloudProvider, cmdPath: string): void {
    if (!target) {
      return this.error(this.i18n.text(`Uso: ${cmdPath} <id>. Tab completa os ids.`, `Usage: ${cmdPath} <id>. Tab completes ids.`));
    }
    const e = this.findExperience(target);
    if (!e) {
      return this.error(
        this.i18n.text(`Recurso não encontrado: ${target}. Rode a listagem para ver os ids.`, `Resource not found: ${target}. Run the list command to see ids.`),
      );
    }
    const name = this.fnNameFor(e, provider);
    const segs: Seg[] = [
      key(this.state.terms().fnIdLabel + ': '), plain(this.state.terms().fnId(name)), NL,
      key(this.i18n.text('Nome: ', 'Name: ')), acc(name), NL,
      key(this.i18n.text('Cargo: ', 'Role: ')), plain(`${this.i18n.pick(e.role)} @ ${e.company}`), NL,
      key(this.i18n.text('Período: ', 'Period: ')), plain(this.i18n.pick(e.period)), NL,
      key(this.i18n.text('Local: ', 'Location: ')), plain(`${e.location} (${e.environment})`), NL,
      key('Runtime: '), plain(e.runtime), NL,
      key('Triggers: '), plain(e.triggers.join(', ')), NL,
      key('Stack: '), plain(e.stack.join(', ')), NL,
      mut(this.i18n.text('Entregas:', 'Highlights:')),
    ];
    for (const b of this.i18n.pick(e.bullets)) segs.push(NL, ok('  + '), plain(b));
    this.appendSegs('output', segs);
  }

  private stList(provider: CloudProvider): void {
    const scheme = provider === 'gcp' ? 'gs://' : provider === 'aws' ? 's3://' : '';
    const rows = PROJECTS.map((p) => [
      acc(`${scheme}${this.bucketFor(p, provider)}`),
      plain(p.badge),
      plain(p.stack.slice(0, 3).join(', ')),
    ]);
    this.table([this.i18n.pick(this.state.terms().bucketColumn), 'Badge', 'Stack'], rows);
    this.hint(this.i18n.text('Detalhes', 'Details'), CLI_EXAMPLES[provider].st[1][0]);
  }

  private stGet(target: string | undefined, provider: CloudProvider, cmdPath: string): void {
    if (!target) {
      return this.error(this.i18n.text(`Uso: ${cmdPath} <bucket>. Tab completa os ids.`, `Usage: ${cmdPath} <bucket>. Tab completes ids.`));
    }
    const p = this.findProject(target);
    if (!p) {
      return this.error(
        this.i18n.text(`Bucket não encontrado: ${target}. Rode a listagem para ver os ids.`, `Bucket not found: ${target}. Run the list command to see ids.`),
      );
    }
    const scheme = provider === 'gcp' ? 'gs://' : provider === 'aws' ? 's3://' : 'az://';
    const segs: Seg[] = [
      key(this.state.terms().bucketUriLabel + ': '), acc(`${scheme}${this.bucketFor(p, provider)}`), NL,
      key(this.i18n.text('Projeto: ', 'Project: ')), plain(`${this.i18n.pick(p.name)} (${p.badge})`), NL,
      key(this.i18n.text('Descrição: ', 'Description: ')), plain(this.i18n.pick(p.description)), NL,
      key(this.i18n.text('Arquitetura: ', 'Architecture: ')), plain(this.i18n.pick(p.architectureNote)), NL,
      key('Stack: '), plain(p.stack.join(', ')), NL,
      key('Tags: '), plain(p.cloudTags.join(', ')), NL,
      key('Repo: '), link(p.repoUrl, p.repoUrl),
    ];
    this.appendSegs('output', segs);
  }

  private iamList(): void {
    const rows = SKILL_GROUPS.map((g) => [
      acc(g.policyName),
      ok(g.effect),
      plain(String(g.items.length)),
      mut(this.i18n.pick(g.title)),
    ]);
    this.table(['Policy', 'Effect', this.i18n.text('Itens', 'Items'), this.i18n.text('Descrição', 'Title')], rows);
    this.hint(this.i18n.text('Detalhes', 'Details'), CLI_EXAMPLES[this.state.provider()].iam[1][0]);
  }

  private iamGet(target: string | undefined, cmdPath: string): void {
    if (!target) {
      return this.error(this.i18n.text(`Uso: ${cmdPath} <policy>. Tab completa os nomes.`, `Usage: ${cmdPath} <policy>. Tab completes names.`));
    }
    const g = this.findPolicy(target);
    if (!g) {
      return this.error(
        this.i18n.text(`Policy não encontrada: ${target}. Rode a listagem para ver os nomes.`, `Policy not found: ${target}. Run the list command to see names.`),
      );
    }
    const segs: Seg[] = [
      key('PolicyName: '), acc(g.policyName), NL,
      key('Title: '), plain(this.i18n.pick(g.title)), NL,
      key('Effect: '), ok(g.effect), NL,
      key('Actions:'),
    ];
    for (const item of g.items) segs.push(NL, ok('  ✓ '), plain(item));
    this.appendSegs('output', segs);
  }

  private metrics(): void {
    const spark = '▁▂▃▄▅▆▇█';
    const rows = STAT_METRICS.map((m) => [
      acc(m.id),
      ok(m.value),
      plain(this.i18n.pick(m.label)),
      ok(m.bars.map((b) => spark[Math.min(7, Math.floor((b / 100) * 7.99))]).join('')),
      mut(m.trend),
    ]);
    this.table(
      [this.i18n.text('Métrica', 'Metric'), this.i18n.text('Valor', 'Value'), this.i18n.text('Descrição', 'Label'), 'Trend', ''],
      rows,
    );
  }

  private publish(provider: CloudProvider): void {
    const topic = provider === 'aws' ? 'TopicArn' : provider === 'azure' ? 'Channel' : 'Topic';
    const segs: Seg[] = [
      ok('✓ '),
      plain(this.i18n.text('Mensagem entregue! Fale com o Arthur:', 'Message published! Reach Arthur at:')),
      NL,
      mut(`${topic}: ${this.state.terms().linkContact}/arthur-contact`),
      NL,
    ];
    CONTACT_LINKS.forEach((c, idx) => {
      segs.push(plain('  '), key(this.i18n.pick(c.label).padEnd(20)), link(c.value, c.href));
      if (idx < CONTACT_LINKS.length - 1) segs.push(NL);
    });
    this.appendSegs('output', segs);
  }

  // ---------------------------------------------------------------- generic commands

  private printBanner(): void {
    this.appendSegs('info', [
      plain(`${this.bannerTitle()} — ${this.i18n.pick(this.state.terms().shellBanner)}`),
      NL,
      mut(this.i18n.text('Comandos agora usam a CLI: ', 'Commands now use the CLI: ')),
      acc(CLI_BIN[this.state.provider()]),
      mut(this.i18n.text(' · digite help', ' · type help')),
    ]);
  }

  private printHelp(): void {
    const p = this.state.provider();
    const ex = CLI_EXAMPLES[p];
    const L = (pt: string, en: string) => this.i18n.text(pt, en);
    const segs: Seg[] = [];
    const section = (title: string) => {
      if (segs.length) segs.push(NL, NL);
      segs.push(key(title));
    };
    const row = (cmd: string, desc: string) => {
      segs.push(NL, plain('  '), acc(cmd.padEnd(46)), mut(desc));
    };
    const cliGroup = (name: string, items: [string, string][]) => {
      for (const [c, d] of items) row(c, `${L('detalhe de ' + d, d + ' details')}`);
      void name;
    };

    section(`${PROVIDER_NAME[p]} CLI (${CLI_BIN[p]})`);
    row(ex.fn[0][0], L('lista experiências', 'list experience'));
    row(ex.fn[1][0], L('detalhe de uma experiência', 'experience details'));
    row(ex.st[0][0], L('lista projetos', 'list projects'));
    row(ex.st[ex.st.length - 1][0], L('detalhe do projeto + repositório', 'project details + repo URL'));
    row(ex.iam[0][0], L('lista skills (policies)', 'list skills (policies)'));
    row(ex.iam[1][0], L('detalhe de um grupo de skills', 'skill group details'));
    row(ex.mon[0][0], L('métricas de carreira', 'career metrics'));
    row(ex.contact[0][0], L('mostra contato', 'show contact info'));
    void cliGroup;

    section(L('Navegação', 'Navigation'));
    row('ls [services|projects|experience|skills]', L('lista recursos', 'list resources'));
    row('cd <service>', L('vai para um serviço', 'go to a service'));
    row('open <service|project|id>', L('abre serviço, projeto ou experiência', 'open service, project or experience'));
    row('resume', L('abre o currículo clássico', 'open the classic CV'));

    section(L('Perfil', 'Profile'));
    row('whoami', L('perfil resumido', 'profile summary'));
    row('cat about.txt | skills.json | contact.txt', L('lê arquivos', 'read files'));
    row('cat experience.txt', L('trajetória completa', 'full career'));
    row('neofetch', L('cartão do sistema', 'system card'));

    section(L('Ambiente', 'Environment'));
    row('switch aws|azure|gcp', L('troca de provedor', 'switch provider'));
    row('theme dark|light', L('tema', 'theme'));
    row('lang pt|en', L('idioma', 'language'));
    row('history · date · echo · clear · exit', L('utilitários', 'utilities'));

    section(L('Atalhos', 'Shortcuts'));
    segs.push(
      NL,
      mut(L('  Tab completa · ↑/↓ histórico · Ctrl+L limpa · Ctrl+C cancela', '  Tab completes · Up/Down history · Ctrl+L clears · Ctrl+C cancels')),
      NL,
      mut(L('  Dica: existem easter eggs por aqui...', '  Hint: there are easter eggs in here...')),
    );
    this.appendSegs('output', segs);
  }

  private printWhoami(): void {
    const langs = PROFILE_DATA.languages
      .map((l) => `${this.i18n.pick(l.name)}: ${this.i18n.pick(l.level)}`)
      .join(' | ');

    const lines = [
      `${PROFILE_DATA.name} (${PROFILE_DATA.shortName}) · ${this.i18n.pick(this.state.terms().accountLabel)} ${this.state.accountValue()}`,
      `${this.i18n.text('Cargo', 'Role')}: ${this.i18n.pick(PROFILE_DATA.roleTitle)}`,
      `${this.i18n.text('Localização', 'Location')}: ${this.i18n.pick(PROFILE_DATA.location)}`,
      `${this.i18n.text('Formação', 'Education')}: ${this.i18n.pick(PROFILE_DATA.education.degree)} — ${PROFILE_DATA.education.institution} (${this.i18n.text('Previsão', 'Expected')}: ${PROFILE_DATA.education.expectedGraduation})`,
      `${this.i18n.text('Idiomas', 'Languages')}: ${langs}`,
      '',
      this.i18n.pick(PROFILE_DATA.summary),
    ];
    this.appendLine('output', lines.join('\n'));
  }

  private handleLs(arg: string): void {
    if (!arg || arg === 'services') {
      const rows = CLOUD_SERVICES.map((svc) => [
        acc(svc.key),
        mut(svc.route),
        plain(this.state.meta(svc).name),
        mut(this.i18n.pick(this.state.meta(svc).description)),
      ]);
      this.appendSegs('output', [mut(this.i18n.text('Serviços disponíveis (use "cd <serviço>"):', 'Available services (use "cd <service>"):'))]);
      this.table(['Key', 'Route', this.i18n.text('Serviço', 'Service'), ''], rows, false);
      return;
    }

    if (arg === 'projects') {
      const rows = PROJECTS.map((p) => [acc(p.id), plain(p.badge), plain(p.stack.slice(0, 3).join(', ')), link(p.repoUrl, p.repoUrl)]);
      this.table(['ID', 'Badge', 'Stack', 'GitHub'], rows);
      return;
    }

    if (arg === 'experience') {
      this.table(
        ['ID', this.i18n.text('Cargo', 'Role'), this.i18n.text('Empresa', 'Company'), this.i18n.text('Período', 'Period')],
        EXPERIENCES.map((e) => [acc(e.id), plain(this.i18n.pick(e.role)), plain(e.company), mut(this.i18n.pick(e.period))]),
      );
      return;
    }

    if (arg === 'skills') {
      this.iamList();
      return;
    }

    this.error(
      this.i18n.text(
        `Alvo inválido para ls: "${arg}". Use "ls", "ls projects", "ls experience" ou "ls skills".`,
        `Invalid ls target: "${arg}". Try "ls", "ls projects", "ls experience", or "ls skills".`,
      ),
    );
  }

  private handleNavigate(arg: string, isOpen: boolean): void {
    const k = arg.replace(/^\.\//, '').replace(/\/$/, '');
    let route: string | null = null;
    let queryParams: Record<string, string> | undefined;
    let svcKey: ServiceKey = 'home';

    const alias = SERVICE_ALIASES[k];
    if (alias) {
      route = alias.route;
      svcKey = alias.key;
    } else if (isOpen) {
      const proj = this.findProject(k);
      const exp = this.findExperience(k);
      const pol = this.findPolicy(k);
      if (proj) {
        route = '/services/s3';
        svcKey = 's3';
        queryParams = { bucket: proj.id };
      } else if (exp) {
        route = '/services/lambda';
        svcKey = 'lambda';
        queryParams = { fn: exp.id };
      } else if (pol) {
        route = '/services/iam';
        svcKey = 'iam';
        queryParams = { policy: pol.id };
      }
    }

    if (!route) {
      return this.error(
        this.i18n.text(
          `Serviço desconhecido: "${arg}". Opções: home, iam, lambda, s3, cloudwatch, sns, billing, architecture (ou about, skills, experience, projects, contact).`,
          `Unknown service: "${arg}". Options: home, iam, lambda, s3, cloudwatch, sns, billing, architecture (or about, skills, experience, projects, contact).`,
        ),
      );
    }

    if (this.state.viewMode() === 'cv') this.state.setViewMode('console');
    this.state.recordVisit(svcKey);
    void this.router.navigate([route], { queryParams });
    this.info(this.i18n.text(`Navegando para ${route} (${svcKey})...`, `Navigating to ${route} (${svcKey})...`));
  }

  private handleCat(arg: string): void {
    if (arg === 'about.txt') {
      this.appendSegs('output', [
        key(`${PROFILE_DATA.name} — ${this.i18n.pick(PROFILE_DATA.roleTitle)}`), NL,
        mut(this.i18n.pick(PROFILE_DATA.headline)), NL, NL,
        plain(this.i18n.pick(PROFILE_DATA.summary)), NL, NL,
        ok('● '), plain(this.i18n.pick(PROFILE_DATA.availability)),
      ]);
      return;
    }

    if (arg === 'contact.txt') {
      this.printContact();
      return;
    }

    if (arg === 'skills.json') {
      const payload = SKILL_GROUPS.map((group) => ({
        id: group.id,
        policyName: group.policyName,
        title: this.i18n.pick(group.title),
        effect: group.effect,
        items: group.items,
      }));
      this.appendLine('json', JSON.stringify(payload, null, 2));
      return;
    }

    if (arg === 'experience.txt') {
      const blocks = EXPERIENCES.map((exp) => {
        const bullets = this.i18n
          .pick(exp.bullets)
          .map((b) => `  - ${b}`)
          .join('\n');
        return [
          `# ${this.i18n.pick(exp.role)} @ ${exp.company} (${this.i18n.pick(exp.period)})`,
          `  ${exp.location} | ${exp.environment.toUpperCase()} | ${exp.runtime}`,
          `  Stack: ${exp.stack.join(', ')}`,
          bullets,
        ].join('\n');
      });
      this.appendLine('output', blocks.join('\n\n'));
      return;
    }

    this.error(
      this.i18n.text(
        `Arquivo não encontrado: "${arg}". Arquivos disponíveis: ${FILES.join(', ')}`,
        `File not found: "${arg}". Available files: ${FILES.join(', ')}`,
      ),
    );
  }

  private printContact(): void {
    const segs: Seg[] = [mut(this.i18n.text('Canais de contato:', 'Contact channels:'))];
    for (const c of CONTACT_LINKS) {
      segs.push(NL, plain('  '), key(this.i18n.pick(c.label).padEnd(20)), link(c.value, c.href));
    }
    this.appendSegs('output', segs);
  }

  private handleTheme(arg: string): void {
    if (arg === 'dark' || arg === 'light') {
      this.state.setTheme(arg);
      this.info(this.i18n.text(`Tema alterado para "${arg}".`, `Theme set to "${arg}".`));
      return;
    }
    this.error(this.i18n.text('Uso: theme <dark|light>', 'Usage: theme <dark|light>'));
  }

  private handleLang(arg: string): void {
    if (arg === 'pt' || arg === 'en') {
      this.state.setLanguage(arg);
      this.info(arg === 'pt' ? 'Idioma alterado para Português (pt).' : 'Language set to English (en).');
      return;
    }
    this.error(this.i18n.text('Uso: lang <pt|en>', 'Usage: lang <pt|en>'));
  }

  private handleSwitch(arg: string): void {
    if (arg === 'aws' || arg === 'azure' || arg === 'gcp') {
      if (arg === this.state.provider()) {
        this.info(this.i18n.text(`Você já está em ${PROVIDER_NAME[arg]}.`, `You're already on ${PROVIDER_NAME[arg]}.`));
        return;
      }
      // The provider effect prints the new banner.
      this.state.setProvider(arg);
      return;
    }
    this.error(this.i18n.text('Uso: switch <aws|azure|gcp>', 'Usage: switch <aws|azure|gcp>'));
  }

  private printHistory(): void {
    const items = this.history();
    this.appendSegs(
      'output',
      items.flatMap((h, i) => [i ? NL : plain(''), mut(String(i + 1).padStart(4) + '  '), plain(h)]),
    );
  }

  private printNeofetch(): void {
    const stackOf = (id: string) => SKILL_GROUPS.find((g) => g.id === id)?.items.slice(0, 3).join(', ') ?? '';
    const stack = ['backend', 'frontend', 'cloud'].map(stackOf).filter(Boolean).join(' · ');
    const years = STAT_METRICS.find((m) => m.id === 'experience')?.value ?? '4';
    const art = [
      '      .--.        ',
      '   .-(    ).      ',
      ' (___.__)__)      ',
      '  ~ ~ ~ ~ ~ ~     ',
      '   cloud native   ',
      '                  ',
    ];
    const info: Seg[][] = [
      [key(`arthur@${this.state.provider()}`)],
      [mut('─────────────────────')],
      [key('Name   '), plain(PROFILE_DATA.name)],
      [key('Role   '), plain(this.i18n.pick(PROFILE_DATA.roleTitle))],
      [key('Stack  '), plain(stack)],
      [key('Cloud  '), plain(PROVIDER_NAME[this.state.provider()])],
      [key('Uptime '), ok(`${years} ${this.i18n.text('anos', 'years')}`)],
      [key('Region '), plain(this.state.activeRegion())],
      [key('Shell  '), plain(this.state.terms().shellName)],
    ];
    const segs: Seg[] = [];
    const rows = Math.max(art.length, info.length);
    for (let r = 0; r < rows; r++) {
      if (r) segs.push(NL);
      segs.push({ t: art[r] ?? ' '.repeat(art[0].length), c: 'acc' }, ...(info[r] ?? []));
    }
    this.appendSegs('output', segs);
  }

  // ---------------------------------------------------------------- easter eggs

  private handleSudo(args: string[]): void {
    const rest = args.join(' ').toLowerCase();
    if (rest === 'hire arthur' || rest === 'hire arthur primo' || rest === 'contratar arthur') {
      this.hireSequence();
      return;
    }
    if (rest.startsWith('rm')) {
      this.handleRm(rest.replace(/^rm\s*/, ''));
      return;
    }
    this.error(
      this.i18n.text(
        'arthur não está no arquivo sudoers. Este incidente será reportado. (tente: sudo hire arthur)',
        'arthur is not in the sudoers file. This incident will be reported. (try: sudo hire arthur)',
      ),
    );
  }

  private hireSequence(): void {
    this.busy.set(true);
    const id = this.appendSegs('output', [mut(this.i18n.text('Concedendo permissões...', 'Granting permissions...'))]);
    const total = 20;
    let step = 0;
    const tick = () => {
      step++;
      const pct = Math.round((step / total) * 100);
      const bar = '█'.repeat(step) + '░'.repeat(total - step);
      this.replaceLine(id, [
        mut(this.i18n.text('Concedendo permissões... ', 'Granting permissions... ')),
        acc(`[${bar}] ${pct}%`),
      ]);
      if (step < total) {
        this.later(tick, 90);
        return;
      }
      this.later(() => {
        const email = CONTACT_LINKS.find((c) => c.id === 'email');
        const li = CONTACT_LINKS.find((c) => c.id === 'linkedin');
        const segs: Seg[] = [
          ok('✔ ' + this.i18n.text('Permissão concedida: ', 'Permission granted: ')),
          { t: 'arn:aws:iam::hired:role/ArthurPrimo', c: 'ok' },
          NL,
          plain(this.i18n.text('Excelente decisão! Vamos conversar:', 'Excellent decision! Let us talk:')),
        ];
        if (email) segs.push(NL, plain('  '), key('Email    '), link(email.value, email.href));
        if (li) segs.push(NL, plain('  '), key('LinkedIn '), link(li.value, li.href));
        this.appendSegs('output', segs);
        this.busy.set(false);
        this.focusInput();
      }, 150);
    };
    this.later(tick, 90);
  }

  private handleRm(arg: string): void {
    if (/-\w*r\w*f?\s+\/\s*$|-\w*f\w*r?\s+\/\s*$|^\/\s*$|-rf\s+\/\*?$/.test(arg.trim()) || arg.includes('-rf /')) {
      this.error(
        this.i18n.text(
          'rm: operação recusada. Eu ainda preciso desse servidor para ser contratado. ¯\\_(ツ)_/¯',
          'rm: permission denied. I still need this server to get hired. ¯\\_(ツ)_/¯',
        ),
      );
      return;
    }
    this.error(this.i18n.text('rm: este shell é somente leitura (e eu gosto assim).', 'rm: this shell is read-only (and I like it that way).'));
  }

  private printCoffee(): void {
    this.appendSegs('output', [
      warn('    ( (\n     ) )\n  .______.\n  |      |]\n  \\      /\n   `----\'\n'),
      ok(this.i18n.text('Café servido. Produtividade +42%. ☕', 'Coffee served. Productivity +42%. ☕')),
    ]);
  }

  private printCowsay(text: string): void {
    const msg = text || this.i18n.text('Contrate o Arthur!', 'Hire Arthur!');
    const border = '-'.repeat(msg.length + 2);
    this.appendSegs('output', [
      plain(` ${border}\n< ${msg} >\n ${border}\n`),
      acc('        \\   ^__^\n         \\  (oo)\\_______\n            (__)\\       )\\/\\\n                ||----w |\n                ||     ||'),
    ]);
  }

  // ---------------------------------------------------------------- output helpers

  private table(headers: string[], rows: Seg[][], showHint = true): void {
    void showHint;
    const widths = headers.map((h, i) => Math.max(h.length, ...rows.map((r) => (r[i]?.t.length ?? 0))));
    const segs: Seg[] = [];
    segs.push(mut(headers.map((h, i) => h.padEnd(widths[i])).join('  ').trimEnd()), NL);
    segs.push(mut(widths.map((w) => '─'.repeat(w)).join('  ')));
    for (const r of rows) {
      segs.push(NL);
      r.forEach((cell, i) => {
        const pad = ' '.repeat(Math.max(0, widths[i] - cell.t.length));
        segs.push(cell);
        if (i < r.length - 1) segs.push(plain(pad + '  '));
      });
    }
    this.appendSegs('output', segs);
  }

  private hint(label: string, command: string): void {
    this.appendSegs('output', [mut(`${label}: `), acc(command)]);
  }

  private info(text: string): void {
    this.appendLine('info', text);
  }

  private error(text: string): void {
    this.appendSegs('error', [{ t: text, c: 'err' }]);
  }

  /** Plain text line; http(s) URLs are turned into clickable links. */
  private appendLine(kind: TerminalLine['kind'], text: string): number {
    const segs: Seg[] = [];
    for (const part of text.split(/(https?:\/\/[^\s)]+)/g)) {
      if (!part) continue;
      segs.push(/^https?:\/\//.test(part) ? link(part, part) : plain(part));
    }
    return this.appendSegs(kind, segs);
  }

  private appendSegs(kind: TerminalLine['kind'], segs: Seg[]): number {
    const id = this.nextId();
    this.lines.update((current) => [...current, { id, kind, segs }]);
    return id;
  }

  private replaceLine(id: number, segs: Seg[]): void {
    this.lines.update((current) => current.map((l) => (l.id === id ? { ...l, segs } : l)));
  }

  isExternal(seg: Seg): boolean {
    return !!seg.href && /^https?:\/\//.test(seg.href);
  }

  private later(fn: () => void, ms: number): void {
    const t = setTimeout(() => {
      this.timers.delete(t);
      fn();
    }, ms);
    this.timers.add(t);
  }

  private cancelTimers(): void {
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  }

  private scrollToBottom(): void {
    const el = this.outputArea()?.nativeElement;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }

  private nextId(): number {
    return this.lineSeq++;
  }
}
