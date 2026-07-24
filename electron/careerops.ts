import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const STATES = ['Evaluated', 'Applied', 'Responded', 'Assessment', 'Interview', 'Offer', 'Rejected', 'Discarded', 'SKIP', 'Hired'];

export interface Job {
  n: number;
  date: string;
  company: string;
  role: string;
  score: string;
  status: string;
  report: string;
  notes: string;
  url: string;
}

// career-ops lives one folder above this app unless overridden
export function codeRoot(appRoot: string): string {
  const root = process.env.CAREER_OPS_CODE_ROOT ?? path.resolve(appRoot, '..');
  if (!fs.existsSync(path.join(root, 'set-status.mjs'))) {
    throw new Error(`career-ops not found at ${root}. Clone this app inside it or set CAREER_OPS_CODE_ROOT.`);
  }
  return root;
}

const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

// header-aware parse of data/applications.md (columns vary by version)
export function parseTracker(md: string): Job[] {
  const lines = md.split(/\r?\n/).filter((l) => l.trim().startsWith('|'));
  if (lines.length < 3) return [];
  const head = cells(lines[0]).map((h) => h.toLowerCase());
  const col = (row: string[], name: string) => row[head.indexOf(name)] ?? '';
  return lines.slice(2).map((l) => {
    const r = cells(l);
    return {
      n: Number(col(r, '#')),
      date: col(r, 'date'),
      company: col(r, 'company'),
      role: col(r, 'role'),
      score: col(r, 'score'),
      status: col(r, 'status').replace(/\*/g, ''),
      report: col(r, 'report'),
      notes: col(r, 'notes'),
      url: col(r, 'url'),
    };
  }).filter((j) => Number.isFinite(j.n));
}

export function readJobs(dataDir: string): Job[] {
  const f = path.join(dataDir, 'data', 'applications.md');
  return fs.existsSync(f) ? parseTracker(fs.readFileSync(f, 'utf8')) : [];
}

export function runNode(code: string, dataDir: string, args: string[], onData?: (s: string) => void): Promise<{ code: number; out: string }> {
  return run(process.execPath, args, code, dataDir, onData, { ELECTRON_RUN_AS_NODE: '1' });
}

export function run(cmd: string, args: string[], cwd: string, dataDir: string, onData?: (s: string) => void, extra: NodeJS.ProcessEnv = {}): Promise<{ code: number; out: string }> {
  return new Promise((resolve) => {
    const p = spawn(cmd, args, {
      cwd,
      env: { ...process.env, CAREER_OPS_DATA_DIR: dataDir, ...extra },
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: false,
    });
    let out = '';
    const grab = (b: Buffer) => {
      const s = b.toString();
      out += s;
      onData?.(s);
    };
    p.stdout.on('data', grab);
    p.stderr.on('data', grab);
    p.on('error', (e) => resolve({ code: -1, out: String(e) }));
    p.on('close', (c) => resolve({ code: c ?? -1, out }));
  });
}
