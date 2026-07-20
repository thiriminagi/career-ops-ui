import { app, BrowserWindow, net, protocol } from 'electron';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const outDir = path.join(__dirname, '..', 'out');

// privileged scheme so the exported site's absolute /_next/... paths resolve (file:// breaks them)
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true } }]);

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1100,
    height: 760,
    webPreferences: { contextIsolation: true, nodeIntegration: false },
  });

  if (process.env.ELECTRON_DEV) {
    void win.loadURL('http://localhost:3000');
  } else {
    void win.loadURL('app://local/index.html');
  }
}

app.whenReady().then(() => {
  protocol.handle('app', (req) => {
    const { pathname } = new URL(req.url);
    const file = path.join(outDir, pathname === '/' ? 'index.html' : pathname);
    // shortcut: no path-traversal guard beyond this check, fine while content is only our own bundle
    if (!file.startsWith(outDir)) return new Response('forbidden', { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
