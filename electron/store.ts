import { app } from 'electron';
import fs from 'node:fs';
import path from 'node:path';

export interface Profile {
  id: string;
  name: string;
}

interface State {
  active: string | null;
  profiles: Profile[];
}

const root = () => path.join(app.getPath('userData'), 'profiles');
const stateFile = () => path.join(app.getPath('userData'), 'profiles.json');

function load(): State {
  try {
    return JSON.parse(fs.readFileSync(stateFile(), 'utf8')) as State;
  } catch {
    return { active: null, profiles: [] };
  }
}

function save(s: State): void {
  fs.mkdirSync(path.dirname(stateFile()), { recursive: true });
  fs.writeFileSync(stateFile(), JSON.stringify(s, null, 2));
}

export const profileDir = (id: string) => path.join(root(), id);

export function list(): State {
  return load();
}

export function create(name: string, seedFrom?: string): Profile {
  const s = load();
  const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'profile'}-${Date.now().toString(36)}`;
  const dir = profileDir(id);
  for (const d of ['data', 'reports', 'output', 'config']) fs.mkdirSync(path.join(dir, d), { recursive: true });
  // copy (never move) existing career-ops user data so the original stays untouched
  if (seedFrom) {
    for (const f of ['cv.md', 'config', 'data', 'reports', 'output', 'portals.yml']) {
      const src = path.join(seedFrom, f);
      if (fs.existsSync(src)) fs.cpSync(src, path.join(dir, f), { recursive: true });
    }
  }
  const p = { id, name };
  s.profiles.push(p);
  s.active = s.active ?? id;
  save(s);
  return p;
}

export function setActive(id: string): void {
  const s = load();
  if (s.profiles.some((p) => p.id === id)) {
    s.active = id;
    save(s);
  }
}

export function remove(id: string): void {
  const s = load();
  s.profiles = s.profiles.filter((p) => p.id !== id);
  if (s.active === id) s.active = s.profiles[0]?.id ?? null;
  save(s);
  fs.rmSync(profileDir(id), { recursive: true, force: true });
}

export function activeDir(): string | null {
  const { active } = load();
  return active ? profileDir(active) : null;
}
