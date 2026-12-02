import { CLOUD_SERVICES, EXPERIENCES, PROJECTS, SKILL_GROUPS } from './portfolio.data';
import { routes } from '../../app.routes';

describe('portfolio data integrity', () => {
  it('every cloud service has aws/azure/gcp meta with names', () => {
    for (const svc of CLOUD_SERVICES) {
      for (const p of ['aws', 'azure', 'gcp'] as const) {
        const m = svc[p];
        expect(m).withContext(`${svc.key}.${p}`).toBeTruthy();
        expect(m.name?.trim()).withContext(`${svc.key}.${p}.name`).toBeTruthy();
        expect(m.shortName?.trim()).withContext(`${svc.key}.${p}.shortName`).toBeTruthy();
        expect(m.description.pt && m.description.en).withContext(`${svc.key}.${p}.desc`).toBeTruthy();
      }
    }
  });

  it('has unique ids', () => {
    for (const [label, list] of [
      ['experiences', EXPERIENCES],
      ['projects', PROJECTS],
      ['skills', SKILL_GROUPS],
    ] as const) {
      const ids = list.map((x) => x.id);
      expect(new Set(ids).size).withContext(label).toBe(ids.length);
    }
    const keys = CLOUD_SERVICES.map((s) => s.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('all service routes exist in app routes', () => {
    const childPaths = routes[0].children!.map((c) => c.path);
    for (const svc of CLOUD_SERVICES) {
      const p = svc.route.replace(/^\//, '');
      expect(childPaths).withContext(svc.route).toContain(p);
    }
  });

  it('repo URLs are github https URLs', () => {
    for (const p of PROJECTS) {
      expect(p.repoUrl).withContext(p.id).toMatch(/^https:\/\/github\.com\//);
    }
  });
});
