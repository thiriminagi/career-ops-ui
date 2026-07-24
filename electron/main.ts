import { app, BrowserWindow, ipcMain, net, protocol, shell } from 'electron';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { codeRoot, readJobs, runNode, STATES } from './careerops';
import * as store from './store';

const appRoot = path.join(__dirname, '..');
const outDir = path.join(appRoot, 'out');

// privileged scheme so the exported site's absolute /_next/... paths resolve (file:// breaks them)
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true } }]);

function dataDir(): string {
  const d = store.activeDir();
  if (!d) throw new Error('No profile selected');
  return d;
}

// only plain http(s) links leave the app
const safeUrl = (u: string) => /^https?:\/\//i.test(u);

function registerIpc(): void {
  ipcMain.handle('profiles:list', () => ({ ...store.list(), codeRoot: (() => { try { return codeRoot(appRoot); } catch (e) { return String(e); } })() }));
  ipcMain.handle('profiles:create', (_e, name: string, importExisting: boolean) => store.create(name, importExisting ? codeRoot(appRoot) : undefined));
  ipcMain.handle('profiles:set', (_e, id: string) => store.setActive(id));
  ipcMain.handle('profiles:delete', (_e, id: string) => store.remove(id));

  // master resume is saved verbatim as the profile's cv.md
  ipcMain.handle('cv:read', () => {
    const f = path.join(dataDir(), 'cv.md');
    return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  });
  ipcMain.handle('cv:write', (_e, text: string) => fs.writeFileSync(path.join(dataDir(), 'cv.md'), text));

  ipcMain.handle('jobs:list', () => ({ jobs: readJobs(dataDir()), states: STATES }));
  ipcMain.handle('jobs:status', async (_e, n: number, state: string) => {
    if (!STATES.includes(state) || !Number.isInteger(n)) throw new Error('bad status change');
    return runNode(codeRoot(appRoot), dataDir(), ['set-status.mjs', '--row', String(n), state]);
  });

  ipcMain.handle('inbox:add', (_e, url: string) => {
    if (!safeUrl(url)) throw new Error('Not a valid link');
    const f = path.join(dataDir(), 'data', 'pipeline.md');
    const cur = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '## Pending\n\n## Processed\n';
    fs.writeFileSync(f, cur.replace('## Pending', `## Pending\n- [ ] ${url}`));
  });
  ipcMain.handle('inbox:read', () => {
    const f = path.join(dataDir(), 'data', 'pipeline.md');
    if (!fs.existsSync(f)) return [];
    const pending = fs.readFileSync(f, 'utf8').split('## Processed')[0];
    return [...pending.matchAll(/- \[ \] (\S+)/g)].map((m) => m[1]);
  });
  ipcMain.handle('scan:run', () => runNode(codeRoot(appRoot), dataDir(), ['scan.mjs']));

  ipcMain.handle('followups:read', () => {
    const f = path.join(dataDir(), 'data', 'follow-ups.md');
    return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  });
  ipcMain.handle('report:read', (_e, file: string) => {
    // reports only: resolve inside the profile's reports folder
    const dir = path.join(dataDir(), 'reports');
    const f = path.resolve(dir, path.basename(file));
    return f.startsWith(dir) && fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  });
  ipcMain.handle('open:external', (_e, url: string) => (safeUrl(url) ? shell.openExternal(url) : undefined));
}

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    backgroundColor: '#050507',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, preload: path.join(__dirname, 'preload.js') },
  });
  void win.loadURL(process.env.ELECTRON_DEV ? 'http://localhost:3000' : 'app://local/index.html');
}

app.whenReady().then(() => {
  protocol.handle('app', (req) => {
    const { pathname } = new URL(req.url);
    const file = path.join(outDir, pathname === '/' ? 'index.html' : pathname);
    if (!file.startsWith(outDir)) return new Response('forbidden', { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });
  registerIpc();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
