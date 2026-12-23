// Runs on Windows in CI: installs an old build, checks that the game starts and can host,
// lets it update itself from a local server, and checks the new version.
const { spawn, spawnSync } = require('child_process'), fs = require('fs'), http = require('http'), net = require('net'), path = require('path'), WebSocket = require('ws');
const want = process.argv[2], wait = ms => new Promise(r => setTimeout(r, ms)), die = m => { console.error('FAILED: ' + m); process.exit(1); };
const dir = path.join(process.env.LOCALAPPDATA, 'Programs', 'datahall'), PORT = 9444;
const find = () => { for (const d of [dir, path.join(process.env.LOCALAPPDATA, 'Programs', 'Datahall')]) if (fs.existsSync(path.join(d, 'Datahall.exe'))) return path.join(d, 'Datahall.exe'); return null; };
async function until(what, f, s = 90) { for (let i = 0; i < s; i++) { try { const v = await f(); if (v) return v; } catch { } await wait(1000); } die('timed out waiting for ' + what); }
async function page() { const t = await until('the game window', async () => (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t => t.type === 'page')); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.on('open', ok); ws.on('error', no); }); let n = 0; const w = {}; ws.on('message', d => { const m = JSON.parse(d); w[m.id]?.(m); }); return { ws, ev: x => new Promise(ok => { const id = ++n; w[id] = m => ok(m.result?.exceptionDetails ? 'ERR ' + JSON.stringify(m.result.exceptionDetails).slice(0, 400) : m.result?.result?.value); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: x, awaitPromise: true, returnByValue: true } })); }) }; }
const run = exe => spawn(exe, [`--remote-debugging-port=${PORT}`, '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], { detached: true, stdio: 'ignore' }).unref();
(async () => {
  const r = spawnSync(path.resolve('dist-old/Datahall-Setup.exe'), ['/S'], { stdio: 'inherit' }); if (r.status) die('installer exit code ' + r.status);
  const exe = await until('the installed game', find, 60); console.log('installed at', exe);
  const res = path.join(path.dirname(exe), 'resources'); if (!fs.readFileSync(path.join(res, 'app-update.yml'), 'utf8').includes('Datacenter-game')) die('the installed game does not point at the GitHub releases');
  // the update is served locally, because this version is not published yet
  fs.writeFileSync(path.join(res, 'app-update.yml'), 'provider: generic\nurl: http://127.0.0.1:8123\nupdaterCacheDirName: datahall-updater\n');
  http.createServer((q, s) => { const f = path.join('dist', path.basename(decodeURIComponent(q.url.split('?')[0]))); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } const z = fs.statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''); if (m) { const a = +m[1], b = m[2] ? +m[2] : z - 1; s.writeHead(206, { 'Content-Range': `bytes ${a}-${b}/${z}`, 'Content-Length': b - a + 1 }); return fs.createReadStream(f, { start: a, end: b }).pipe(s); } s.writeHead(200, { 'Content-Length': z, 'Accept-Ranges': 'bytes' }); fs.createReadStream(f).pipe(s); }).listen(8123, '127.0.0.1');
  run(exe); let p = await page(); await until('the game to load', () => p.ev('!!window.G && !!window.dh')); console.log('game loaded');
  const h = await p.ev(`window.dh.host(5123).then(r => JSON.stringify(r))`); console.log('host', h); if (!/"ok":true/.test(h)) die('cannot host on 5123');
  await new Promise((ok, no) => { const c = net.connect(5123, '127.0.0.1', () => { c.destroy(); ok(); }); c.on('error', no); }); await p.ev('window.dh.stop()');
  await p.ev(`localStorage.setItem('dh-ci', 'kept')`);
  const u = await until('the update to download', async () => { const v = await p.ev('window.dh.upd().then(o => JSON.stringify(o))'); console.log('update', v); return v && v.includes('ready') && v; }, 180); if (!u.includes(want)) die('wrong update ' + u);
  const btn = await p.ev(`document.querySelector('#upd').innerText`); console.log('menu says:', btn.replace(/\n/g, ' | ')); if (!btn.includes('Reiniciar')) die('no update button');
  await wait(2500); await p.ev('window.dh.update()'); p.ws.on('error', () => { });
  const pkg = () => { const s = fs.readFileSync(path.join(res, 'app.asar')).toString('latin1'); return s.includes(`"version":"${want}"`); };
  await until('the new version to be installed', pkg, 180); console.log('updated to', want); if (!fs.readFileSync(path.join(res, 'app-update.yml'), 'utf8').includes('Datacenter-game')) die('the updated game lost its update address');
  // the updater reopens the game by itself, at its own pace and without the debug port: close that one before opening ours
  const list = () => spawnSync('tasklist', ['/FI', 'IMAGENAME eq Datahall.exe', '/FO', 'CSV', '/NH']).stdout.toString().split('\n').filter(l => /Datahall/.test(l)).length, up = async () => { try { return (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).some(t => t.type === 'page'); } catch { return false; } };
  for (let i = 0; i < 40 && !list(); i++) await wait(1000); console.log('reopened by the updater:', list() > 0); await wait(5000);
  for (let k = 1; k <= 4 && !await up(); k++) { spawnSync('taskkill', ['/F', '/IM', 'Datahall.exe']); await wait(4000); run(exe); for (let i = 0; i < 40 && !await up(); i++) await wait(1000); console.log('open attempt', k, await up(), 'processes', list()); }
  p = await page(); await until('the updated game to load', () => p.ev('!!window.G'));
  const v = await p.ev(`document.querySelector('#mver').textContent`), k = await p.ev(`localStorage.getItem('dh-ci')`); console.log(v, '| saves', k); if (!v.includes(want)) die('menu shows ' + v); if (k !== 'kept') die('saves were lost');
  // a new game must be startable: the button on the character page has to be on screen
  const st = await p.ev(`(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), q = s => document.querySelector(s); q('[data-m="page:new"]').click(); await w(300); q('#mbody form .pri').click(); await w(800); const r = q('[data-m=avgo]').getBoundingClientRect(); return JSON.stringify([r.x, r.y, r.right, r.bottom, innerWidth, innerHeight].map(Math.round)); })()`), b = JSON.parse(st); console.log('start button', st); if (!(b[0] >= 0 && b[1] >= 0 && b[2] <= b[4] && b[3] <= b[5] && b[2] > b[0])) die('the start button is off screen');
  spawnSync('taskkill', ['/F', '/IM', 'Datahall.exe']); console.log('ALL GOOD'); process.exit(0);
})().catch(e => die(e.stack));
