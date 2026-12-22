const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const { WebSocketServer } = require('ws');
const os = require('os'), path = require('path');
app.commandLine.appendSwitch('force_high_performance_gpu');
if (process.env.DATAHALL_DATA) app.setPath('userData', process.env.DATAHALL_DATA);
if (!app.requestSingleInstanceLock()) app.quit();
let w, server = null, socks = new Map(), n = 1;
const tell = (...a) => { if (w && !w.isDestroyed()) w.webContents.send('dh', ...a); };
const ips = () => Object.values(os.networkInterfaces()).flat().filter(i => i.family === 'IPv4' && !i.internal).map(i => i.address);
function stop() { for (const s of socks.values()) s.terminate(); socks.clear(); server?.close(); server = null; }
ipcMain.handle('host', (e, port) => new Promise(ok => { stop(); let done = false; const s = new WebSocketServer({ port, maxPayload: 65536 }); s.on('error', x => { if (!done) { done = true; ok({ err: x.code || String(x) }); } }); s.on('listening', () => { done = true; server = s; ok({ ok: true, ips: ips() }); });
  s.on('connection', c => { if (socks.size >= 12) return c.close(); const id = 'p' + n++; socks.set(id, c); c.alive = true; let m = 0, t = Date.now(); tell('open', id); c.on('pong', () => { c.alive = true; }); c.on('message', d => { if (Date.now() - t > 1000) { t = Date.now(); m = 0; } if (++m > 120) return c.terminate(); tell('msg', id, d.toString()); }); c.on('close', () => { socks.delete(id); tell('close', id); }); c.on('error', () => {}); }); }));
setInterval(() => { for (const c of socks.values()) { if (!c.alive) c.terminate(); else { c.alive = false; c.ping(); } } }, 8000).unref();
ipcMain.on('send', (e, id, s) => { const c = socks.get(id); if (c?.readyState === 1 && c.bufferedAmount < 4e6) c.send(s); }); ipcMain.on('kick', (e, id) => socks.get(id)?.close()); ipcMain.on('stop', stop); ipcMain.handle('ips', ips);
ipcMain.on('full', (e, v) => w.setFullScreen(!!v)); ipcMain.on('quit', () => app.quit());
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  w = new BrowserWindow({ width: 1600, height: 900, minWidth: 1000, minHeight: 620, backgroundColor: '#050b0a', title: 'Datahall', autoHideMenuBar: true, show: false, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false, backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' } });
  w.once('ready-to-show', () => { w.maximize(); w.show(); });
  w.on('enter-full-screen', () => tell('full', true)); w.on('leave-full-screen', () => tell('full', false));
  w.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') { w.setFullScreen(!w.isFullScreen()); e.preventDefault(); } });
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); w.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('file:')) e.preventDefault(); });
  app.on('second-instance', () => { if (w.isMinimized()) w.restore(); w.focus(); });
  w.loadFile('index.html');
});
app.on('window-all-closed', () => { stop(); app.quit(); });
