// Nirvain's Mac side. The page (index.html) asks; this file does the work.
const { app, BrowserWindow, ipcMain, screen, shell, globalShortcut, Tray, Menu, nativeImage, safeStorage, session, nativeTheme } = require('electron');
const { exec, spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const sys = require('./system.js');
const usage = require('./usage.js');

let win, tray;
const kids = new Map();
const mac = process.platform === 'darwin';
const full = p => (p === '~' || p.startsWith('~/') ? path.join(os.homedir(), p.slice(1)) : path.resolve(os.homedir(), p));
const stat = s => ({ size: s.size, mtimeMs: s.mtimeMs, isFile: s.isFile(), isDirectory: s.isDirectory() });

// Only Nirvain's own page may ask. Features run in a locked frame and are refused here.
function on(name, fn) {
  ipcMain.handle(name, async (e, ...a) => {
    if (!win || e.senderFrame !== win.webContents.mainFrame) throw new Error('EPERM: not allowed');
    return fn(...a);
  });
}

on('exec', (cmd, o = {}) => new Promise(done => {
  const c = exec(cmd, { cwd: o.cwd ? full(o.cwd) : os.homedir(), timeout: o.timeout || 0, maxBuffer: 64e6 }, (e, stdout, stderr) =>
    done({ stdout, stderr, code: e ? (typeof e.code === 'number' ? e.code : 1) : 0, signal: e?.signal || null }));
  c.stdin.on('error', () => {});
  c.stdin.end(o.input || '');
}));
on('spawn', (id, cmd, args = [], o = {}) => {
  const c = spawn(cmd, args, { cwd: o.cwd ? full(o.cwd) : os.homedir(), detached: process.platform !== 'win32', shell: !!o.shell && !mac, windowsHide: true });
  const say = (kind, v) => { if (win && !win.isDestroyed()) win.webContents.send('kid', id, kind, v); };
  kids.set(id, c);
  c.stdout.setEncoding('utf8').on('data', d => say('stdout', d));
  c.stderr.setEncoding('utf8').on('data', d => say('stderr', d));
  c.stdin.on('error', () => {});
  c.on('error', e => { kids.delete(id); say('error', e.message); });
  c.on('close', code => { kids.delete(id); say('close', code); });
  return c.pid || null;
});
on('stdin', (id, d) => new Promise(ok => { const c = kids.get(id); if (!c) return ok(); d === null ? (c.stdin.end(), ok()) : c.stdin.write(d, ok); }));
const kill = c => { if (process.platform === 'win32') return sys.runFile('taskkill.exe', ['/pid', String(c.pid), '/t', '/f']); try { process.kill(-c.pid, 'SIGTERM'); } catch { c.kill(); } };
on('kill', id => { const c = kids.get(id); if (c) kill(c); });

on('read', async (p, enc) => (enc ? fs.readFile(full(p), enc) : new Uint8Array(await fs.readFile(full(p)))));
on('write', (p, d) => fs.writeFile(full(p), d));
on('readdir', async p => (await fs.readdir(full(p), { withFileTypes: true })).map(e => ({ name: e.name, isFile: e.isFile(), isDirectory: e.isDirectory() })));
on('stat', async p => stat(await fs.stat(full(p))));
on('exists', p => fs.access(full(p)).then(() => true, () => false));
on('mkdir', (p, o) => fs.mkdir(full(p), o).then(() => {}));
on('rm', p => fs.rm(full(p)));
on('rename', (a, b) => fs.rename(full(a), full(b)));
on('trash', p => shell.trashItem(full(p)));
on('openPath', async p => { const e = await shell.openPath(full(p)); if (e) throw new Error(e); });
on('reveal', p => shell.showItemInFolder(full(p)));
on('homedir', () => os.homedir());
on('displays', () => screen.getAllDisplays().map(d => ({ bounds: d.bounds, workArea: d.workArea, internal: d.internal })));
on('bounds', b => win.setBounds(b));
on('ignore', (v, o) => win.setIgnoreMouseEvents(!!v, { forward: !!(o && o.forward) }));
on('show', () => { win.show(); win.focus(); });
on('shortcut', k => globalShortcut.register(k, () => win.webContents.send('shortcut')));

on('runFile', (cmd, args, o = {}) => sys.runFile(cmd, args, { cwd: o.cwd ? full(o.cwd) : os.homedir(), timeout: o.timeout || 30000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } }));
for (const k of ['find', 'stats', 'front', 'shot', 'apps', 'awake', 'notify', 'pick', 'ports', 'stopPort', 'big', 'check']) on(k, sys[k]);
on('clip', on1 => sys.clip(on1, t => win?.webContents.send('clip', t)));
on('usage', async () => usage.price(await usage.count(), app.getPath('userData')));

// Your own server. Its token is encrypted with the Mac keychain and never reaches the page.
const conf = () => path.join(app.getPath('userData'), 'server.json');
async function server() {
  try { const c = JSON.parse(await fs.readFile(conf(), 'utf8')); return { url: c.url, token: safeStorage.decryptString(Buffer.from(c.token, 'base64')) }; } catch { return null; }
}
async function call(method, route, body) {
  const s = await server();
  if (!s) throw new Error('No server yet');
  const r = await fetch(s.url + route, { method, headers: { authorization: 'Bearer ' + s.token, 'content-type': 'application/json' }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(120000), redirect: 'error' });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'The server answered ' + r.status);
  return j;
}
on('server:set', async ({ url, token }) => {
  if (!url) { await fs.rm(conf(), { force: true }); return null; }
  const u = new URL(url);
  if (u.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(u.hostname)) throw new Error('Use an https address, so nobody can read your token on the way');
  if (!safeStorage.isEncryptionAvailable()) throw new Error('This computer cannot store the token safely');
  await fs.writeFile(conf(), JSON.stringify({ url: u.origin, token: safeStorage.encryptString(token).toString('base64') }), { mode: 0o600 });
  return call('GET', '/v1/status');
});
on('server:status', async () => { const s = await server(); return s ? { url: s.url, ...(await call('GET', '/v1/status')) } : null; });
on('server:list', () => call('GET', '/v1/items'));
on('server:put', (id, v) => call('PUT', '/v1/items/' + encodeURIComponent(id), v));
on('server:chat', messages => call('POST', '/v1/chat', { messages }));

if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => win?.show());
app.whenReady().then(() => {
  app.setAppUserModelId('app.nirvain.mac');
  if (mac) app.dock.hide();
  nativeTheme.themeSource = 'dark';
  session.defaultSession.setPermissionRequestHandler((_, __, ok) => ok(false));
  const d = screen.getPrimaryDisplay().bounds;
  win = new BrowserWindow({
    x: d.x + Math.round((d.width - 1000) / 2), y: d.y, width: 1000, height: 680, frame: false, transparent: true, hasShadow: false, resizable: false,
    fullscreenable: false, skipTaskbar: true, enableLargerThanScreen: true, ...(mac ? { type: 'panel' } : {}),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false },
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  const stay = e => { if (!(e.isMainFrame !== false && e.url === win.webContents.getURL())) e.preventDefault(); };
  win.webContents.on('will-navigate', stay);
  win.webContents.on('will-frame-navigate', stay);
  win.loadFile('index.html');
  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, mac ? 'trayTemplate.png' : 'icon.png')).resize({ width: 18, height: 18 }));
  tray.setToolTip('Nirvain');
  tray.on('click', () => { if (!mac) { win.show(); win.webContents.send('shortcut'); } });
  const menu = () => tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open Nirvain', click: () => { win.show(); win.webContents.send('shortcut'); } },
    { label: 'Start when I log in', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin, click: i => app.setLoginItemSettings({ openAtLogin: i.checked }) },
    { type: 'separator' }, { label: 'Quit Nirvain', click: () => app.quit() },
  ]));
  menu();
  if (process.env.NIRVAIN_TEST) require(process.env.NIRVAIN_TEST)(win, app);
});
app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => { globalShortcut.unregisterAll(); kids.forEach(kill); });
