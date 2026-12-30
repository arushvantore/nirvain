// The small, fixed list of things the page may ask the Mac side to do.
const { contextBridge, ipcRenderer: ipc, webUtils } = require('electron');
const ask = (n, ...a) => ipc.invoke(n, ...a).catch(e => { throw new Error(String(e.message).replace(/^Error invoking remote method '[^']+': (Error: )?/, '')); });
let n = 0, press = null;
const kids = {};
ipc.on('kid', (_, id, kind, v) => { const k = kids[id]; if (!k) return; (k[kind] || []).forEach(f => f(kind === 'error' ? new Error(v) : v)); if (kind === 'close' || kind === 'error') delete kids[id]; });
ipc.on('shortcut', () => press?.());
function spawn(cmd, args, o) {
  const id = ++n, k = (kids[id] = {}), add = kind => f => { (k[kind] ||= []).push(f); };
  const pid = ask('spawn', id, cmd, args, o);
  pid.catch(e => { (k.error || []).forEach(f => f(e)); delete kids[id]; });
  return {
    pid, stdout: { on: (_, f) => add('stdout')(f) }, stderr: { on: (_, f) => add('stderr')(f) }, on: (kind, f) => add(kind === 'exit' ? 'close' : kind)(f),
    stdin: { write: d => pid.then(() => ask('stdin', id, d)), end: () => pid.then(() => ask('stdin', id, null)) }, kill: () => pid.then(() => ask('kill', id)),
  };
}
const yes = { 'full-access': 'granted', overlay: 'granted', shortcuts: 'granted' };
const desktop = {
  standalone: true,
  fs: { readFile: (p, e) => ask('read', p, e), writeFile: (p, d) => ask('write', p, d), readdir: p => ask('readdir', p), stat: p => ask('stat', p), exists: p => ask('exists', p), mkdir: (p, o) => ask('mkdir', p, o), rm: p => ask('rm', p), rename: (a, b) => ask('rename', a, b) },
  childProcess: { exec: (c, o) => ask('exec', c, o), spawn },
  os: { homedir: () => ask('homedir') },
  shell: { openPath: p => ask('openPath', p), showItemInFolder: p => ask('reveal', p), trashItem: p => ask('trash', p) },
  permissions: { state: async () => yes, request: async () => yes },
  app: { dock: { setIcon: async () => {} } },
  window: { setOptions: async () => ({ applied: 'now', reloading: false }), setBounds: b => ask('bounds', b), setIgnoreMouseEvents: (v, o) => ask('ignore', v, o), show: () => ask('show'), setVisibleOnAllWorkspaces: async () => {} },
  screen: { getAllDisplays: () => ask('displays') },
  globalShortcut: { register: (k, f) => { press = f; return ask('shortcut', k); } },
  platform: process.platform,
  pathOf: f => webUtils.getPathForFile(f),
  onClip: f => { ipc.on('clip', (_, t) => f(t)); return ask('clip', true); },
  ...Object.fromEntries(['runFile', 'find', 'stats', 'front', 'shot', 'apps', 'awake', 'notify', 'pick', 'ports', 'stopPort', 'big', 'check', 'usage'].map(k => [k, (...a) => ask(k, ...a)])),
  server: { set: c => ask('server:set', c), status: () => ask('server:status'), chat: m => ask('server:chat', m) },
};
// Notes, features and settings, kept on your own server
const db = {
  collection: () => ({
    onSnapshot(ok, bad) {
      const go = () => ask('server:list').then(r => ok({ metadata: { fromCache: false }, docs: r.items.map(i => ({ id: i.id, data: () => i.value })) }), bad);
      go(); setInterval(go, 30000);
    },
    doc: id => ({ set: v => ask('server:put', id, v) }),
  }),
};
contextBridge.exposeInMainWorld('claude', {
  use: async name => name === 'desktop' ? desktop : (name === 'db' || name === 'user') && (await ask('server:status').catch(() => null)) ? (name === 'db' ? db : { id: async () => 'me' }) : null,
});
