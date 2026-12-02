import { TestBed } from '@angular/core/testing';
import { GlobalSearchService } from './global-search.service';
import { ConsoleStateService } from './console-state.service';
import { routes } from '../../app.routes';

describe('GlobalSearchService', () => {
  let search: GlobalSearchService;
  let state: ConsoleStateService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    search = TestBed.inject(GlobalSearchService);
    state = TestBed.inject(ConsoleStateService);
  });
  afterEach(() => localStorage.clear());

  it('returns the default list (max 8) for an empty query', () => {
    expect(search.search('').length).toBe(8);
    expect(search.search('   ').length).toBe(8);
  });

  it('requires all terms to match', () => {
    const broad = search.search('lambda');
    const narrow = search.search('lambda zzzzqqq');
    expect(broad.length).toBeGreaterThan(0);
    expect(narrow.length).toBe(0);
  });

  it('is accent-insensitive', () => {
    expect(search.search('experiencia').length).toBeGreaterThan(0);
    expect(search.search('EXPERIÊNCIA').length).toBe(search.search('experiencia').length);
  });

  it('uses provider-aware service titles', () => {
    const aws = search.search('iam').find((r) => r.id === 'svc-iam')!;
    state.setProvider('azure');
    const azure = search.search('iam').find((r) => r.id === 'svc-iam')!;
    state.setProvider('gcp');
    const gcp = search.search('iam').find((r) => r.id === 'svc-iam')!;
    expect(aws.title).toBeTruthy();
    expect(new Set([aws.title, azure.title, gcp.title]).size).toBe(3);
  });

  for (const q of ['lambda', 'cloud run', 'azure functions']) {
    it(`finds experiences via "${q}"`, () => {
      expect(search.search(q).some((r) => r.type === 'experience')).toBeTrue();
    });
  }

  it('returns results whose routes exist in app routes', () => {
    const paths = routes[0].children!.map((c) => '/' + c.path);
    const all = ['', 'lambda', 's3', 'iam', 'nest', 'aws', 'terraform'].flatMap((q) => search.search(q));
    expect(all.length).toBeGreaterThan(0);
    for (const r of all) {
      expect(r.route === '/' || paths.includes(r.route)).withContext(r.route).toBeTrue();
      if (r.type !== 'service') expect(r.queryParams).toBeDefined();
    }
  });
});
