// Jobs that differ between Mac, Windows and Linux
const { execFile } = require('node:child_process');
const { BrowserWindow, desktopCapturer, screen, clipboard, powerSaveBlocker, Notification, dialog, session } = require('electron');
const fs = require('node:fs/promises'), path = require('node:path'), os = require('node:os');
const win32 = process.platform === 'win32';
const runFile = (cmd, args, o = {}) => new Promise(ok => execFile(cmd, args, { timeout: 30000, maxBuffer: 32e6, windowsHide: true, ...o }, (e, stdout, stderr) => ok({ stdout: stdout || '', stderr: stderr || (e ? e.message : ''), code: e ? (typeof e.code === 'number' ? e.code : 1) : 0 })));
const ps = s => runFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', s]).then(r => r.stdout.trim());

async function find(names) {
  if (!win32) return null;
  const hit = await Promise.all(names.map(async n => ((await runFile('where.exe', [n])).code === 0 ? n : null)));
  return hit.filter(Boolean);
}
const cpu = () => os.cpus().reduce((a, c) => { const t = Object.values(c.times).reduce((x, y) => x + y, 0); return [a[0] + t - c.times.idle, a[1] + t]; }, [0, 0]);
async function stats() {
  const a = cpu(); await new Promise(r => setTimeout(r, 500)); const b = cpu(), d = await fs.statfs(os.homedir());
  let top = [];
  if (win32) { try { top = JSON.parse(await ps('Get-Process | Group-Object ProcessName | ForEach-Object { [pscustomobject]@{ n=$_.Name; m=[math]::Round(($_.Group | Measure-Object WorkingSet64 -Sum).Sum/1MB) } } | Sort-Object m -Descending | Select-Object -First 5 | ConvertTo-Json')).map(x => [x.n, x.m]); } catch {} }
  return { cpu: Math.round((b[0] - a[0]) / (b[1] - a[1] || 1) * 100), mem: Math.round((1 - os.freemem() / os.totalmem()) * 100), disk: Math.round((1 - d.bavail / d.blocks) * 100), free: Math.round(d.bavail * d.bsize / 1e9), top, unit: ' MB' };
}
async function front() {
  if (!win32) return '';
  return ps('Add-Type -Name W -Namespace N -MemberDefinition \'[DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow(); [DllImport("user32.dll")] public static extern int GetWindowThreadProcessId(IntPtr h, out int p);\'; $p=0; [void][N.W]::GetWindowThreadProcessId([N.W]::GetForegroundWindow(),[ref]$p); $x=Get-Process -Id $p; if($x.Description){$x.Description}else{$x.ProcessName}');
}
async function shot() {
  const d = screen.getPrimaryDisplay(), s = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 1600, height: Math.round(1600 * d.size.height / d.size.width) } });
  const i = (s.find(x => x.display_id === String(d.id)) || s[0])?.thumbnail;
  if (!i || i.isEmpty()) throw new Error('No picture');
  return i.toJPEG(80).toString('base64');
}
async function apps() {
  const out = {}, walk = async (d, n = 0) => { for (const e of await fs.readdir(d, { withFileTypes: true }).catch(() => [])) { const p = path.join(d, e.name); if (e.isDirectory() && n < 4) await walk(p, n + 1); else if (e.name.endsWith('.lnk') && !/uninstall/i.test(e.name)) out[e.name.slice(0, -4)] = p; } };
  if (win32) for (const d of [process.env.ProgramData, process.env.APPDATA]) if (d) await walk(path.join(d, 'Microsoft', 'Windows', 'Start Menu', 'Programs'));
  return out;
}
let clipTimer;
function clip(on, say) {
  clearInterval(clipTimer); if (!on) return; let last = clipboard.readText();
  clipTimer = setInterval(() => { const t = clipboard.readText(); if (!t || t === last) return; last = t; if (clipboard.readBuffer('ExcludeClipboardContentFromMonitorProcessing').length || clipboard.readBuffer('Clipboard Viewer Ignore').length) return; say(t.slice(0, 8000)); }, 1000);
}
let block = null;
const awake = on => { if (block !== null) powerSaveBlocker.stop(block); block = on ? powerSaveBlocker.start('prevent-display-sleep') : null; return block !== null; };
const notify = (title, body) => { if (Notification.isSupported()) new Notification({ title, body: String(body).slice(0, 200) }).show(); };
const pick = async kind => (await dialog.showOpenDialog({ properties: [kind === 'folder' ? 'openDirectory' : 'openFile'] })).filePaths[0] || null;

async function ports() {
  const out = [];
  if (win32) {
    const names = Object.fromEntries((await runFile('tasklist.exe', ['/fo', 'csv', '/nh'])).stdout.split('\n').map(l => l.match(/^"([^"]+)","(\d+)"/)).filter(Boolean).map(m => [m[2], m[1].replace(/\.exe$/i, '')]));
    for (const l of (await runFile('netstat.exe', ['-ano', '-p', 'tcp'])).stdout.split('\n')) { const m = l.match(/TCP\s+\S+:(\d+)\s+\S+\s+LISTENING\s+(\d+)/); if (m) out.push({ port: +m[1], pid: +m[2], name: names[m[2]] || '' }); }
  } else {
    let pid = 0, name = '';
    for (const l of (await runFile('lsof', ['-nP', '-iTCP', '-sTCP:LISTEN', '-Fpcn'], { env: { ...process.env, PATH: (process.env.PATH || '') + ':/usr/sbin:/usr/bin' } })).stdout.split('\n')) { if (l[0] === 'p') pid = +l.slice(1); if (l[0] === 'c') name = l.slice(1); if (l[0] === 'n') { const p = +l.split(':').pop(); if (p) out.push({ port: p, pid, name }); } }
  }
  return Object.values(Object.fromEntries(out.map(x => [x.port + '/' + x.pid, x]))).sort((a, b) => a.port - b.port);
}
async function stopPort(pid, port) {
  if (!(await ports()).some(p => p.pid === pid && p.port === port)) throw new Error('It already stopped');
  if (pid === process.pid || pid < 5) throw new Error('That one belongs to the system');
  process.kill(pid);
}
// Largest files in your own folders
async function big(min = 2e8) {
  const out = [], end = Date.now() + 25000, skip = /^(Library|AppData|node_modules|\.|Applications)/;
  const walk = async (d, n) => { if (Date.now() > end || n > 9) return; for (const e of await fs.readdir(d, { withFileTypes: true }).catch(() => [])) { if (skip.test(e.name) || e.name.endsWith('.app') || e.name.endsWith('.photoslibrary')) continue; const p = path.join(d, e.name); if (e.isDirectory()) await walk(p, n + 1); else if (e.isFile()) { const s = await fs.stat(p).catch(() => null); if (s && s.size > min) out.push({ path: p, size: s.size, t: Math.max(s.mtimeMs, s.atimeMs) }); } } };
  await walk(os.homedir(), 0);
  return out.sort((a, b) => b.size - a.size).slice(0, 60);
}
// Opens a page in a hidden, separate browser and looks for real problems at phone and laptop size
async function check(url, press) {
  const u = new URL(url); if (!/^https?:$/.test(u.protocol)) throw new Error('Use an address that starts with http');
  const here = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname), ses = session.fromPartition('check-' + Date.now()), bad = [], out = { shots: [] }, add = (kind, text) => { if (bad.length < 60 && !bad.some(b => b.text === text)) bad.push({ kind, text: String(text).slice(0, 220) }); };
  ses.setPermissionRequestHandler((_, __, ok) => ok(false)); ses.on('will-download', e => e.preventDefault());
  ses.webRequest.onCompleted(d => { if (d.statusCode >= 400) add('Missing', `${d.statusCode} ${d.url}`); });
  ses.webRequest.onErrorOccurred(d => { if (!/ABORTED/.test(d.error)) add('Missing', `${d.error.replace('net::', '')} ${d.url}`); });
  const w = new BrowserWindow({ show: false, width: 1280, height: 800, webPreferences: { session: ses, sandbox: true, contextIsolation: true, offscreen: true } }), c = w.webContents, wait = t => new Promise(r => setTimeout(r, t));
  c.setWindowOpenHandler(() => ({ action: 'deny' })); c.on('console-message', e => { if (e.level === 'error') add('Error', e.message); }); c.on('render-process-gone', () => add('Error', 'The page crashed'));
  const js = f => Promise.race([c.executeJavaScript(`(${f})()`, true), wait(8000).then(() => { throw new Error('slow'); })]).catch(() => null);
  try {
    const t = Date.now(); await Promise.race([c.loadURL(url), wait(30000).then(() => { throw new Error('It took more than 30 seconds to open'); })]); out.ms = Date.now() - t; await wait(900);
    out.title = c.getTitle(); out.shots.push(['Laptop', (await c.capturePage()).resize({ width: 900 }).toJPEG(75).toString('base64')]);
    const a = await js(`() => { const v = e => e.offsetParent !== null, name = e => (e.getAttribute('aria-label') || e.labels?.[0]?.textContent || e.title || e.alt || e.textContent || e.placeholder || '').trim(); const o = []; document.querySelectorAll('button,a[href],[role=button]').forEach(e => { if (v(e) && !name(e) && !e.querySelector('img[alt]:not([alt=""]),svg title')) o.push('A button or link has no name: ' + e.outerHTML.slice(0, 90)); }); document.querySelectorAll('input:not([type=hidden]),select,textarea').forEach(e => { if (v(e) && !name(e)) o.push('A field has no label: ' + e.outerHTML.slice(0, 90)); }); document.querySelectorAll('img:not([alt])').forEach(e => o.push('A picture has no description: ' + e.src.slice(-70))); document.querySelectorAll('img').forEach(e => { if (e.complete && !e.naturalWidth) o.push('A picture did not load: ' + e.src.slice(-70)); }); if (!document.title) o.push('The page has no title'); if (!document.documentElement.lang) o.push('The page does not say its language'); if (!document.querySelector('h1')) o.push('There is no main heading'); if (document.body.innerText.trim().length < 5) o.push('The page looks empty'); return o; }`);
    a?.forEach(x => add('Fix', x));
    w.setContentSize(390, 800); await wait(900);
    if (await js('() => document.documentElement.scrollWidth > innerWidth + 2')) add('Fix', 'On a phone, the page is wider than the screen');
    const tiny = await js(`() => [...document.querySelectorAll('button,a[href],input')].filter(e => { const r = e.getBoundingClientRect(); return r.width && e.offsetParent && getComputedStyle(e).display !== 'inline' && (r.width < 24 || r.height < 24); }).length`); if (tiny) add('Fix', tiny + ' buttons are too small for a finger');
    out.shots.push(['Phone', (await c.capturePage()).toJPEG(75).toString('base64')]);
    if (press && here) { out.pressed = await js(`async () => { let n = 0; for (const b of [...document.querySelectorAll('button')].slice(0, 25)) { if (b.offsetParent && !b.disabled) { b.click(); n++; await new Promise(r => setTimeout(r, 120)); } } return n; }`); await wait(500); }
  } finally { w.destroy(); ses.clearStorageData().catch(() => {}); }
  return { ...out, bad };
}
module.exports = { runFile, find, stats, front, shot, apps, clip, awake, notify, pick, ports, stopPort, big, check };
