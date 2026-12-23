// Builds app/ from src/ and assets/
const fs = require('fs'), path = require('path'), es = require('esbuild'), { version } = require('./package.json');
// uma só versão para tudo: a do package.json
const ap = JSON.parse(fs.readFileSync('app/package.json', 'utf8')); if (ap.version !== version) { ap.version = version; fs.writeFileSync('app/package.json', JSON.stringify(ap)); }
// todos os botões do computador têm de ter uma ação
{ const u = fs.readFileSync('src/ui.js', 'utf8'), u2 = fs.readFileSync('src/ui2.js', 'utf8'), A = u.slice(u.indexOf('\nconst A = {')) + u2.slice(u2.indexOf('export const acts')), used = new Set([...(u + u2).matchAll(/data-a=\\?"([a-z0-9]+)/g)].map(m => m[1]).concat(['buy', 'up'])), miss = [...used].filter(k => !new RegExp('[ ,{]' + k + '\\(').test(A)); if (miss.length) throw new Error('botões sem ação: ' + miss.join(', ')); }
es.buildSync({ entryPoints: ['src/game.js'], bundle: true, minify: true, loader: { '.json': 'json' }, format: 'iife', charset: 'utf8', outfile: 'out/b.js', alias: { postprocessing: './src/stub/postprocessing.js' }, define: { __VERSION__: JSON.stringify(version) } });
es.buildSync({ entryPoints: ['src/electron.js'], bundle: true, platform: 'node', external: ['electron', 'bufferutil', 'utf-8-validate'], outfile: 'app/main.js' });
fs.writeFileSync('app/index.html', fs.readFileSync('src/index.src.html', 'utf8').replace('/*BUNDLE*/', () => fs.readFileSync('out/b.js', 'utf8')));
// texturas, modelos e sons: ficheiros .js com base64, para abrirem também sem servidor
fs.mkdirSync('app/assets', { recursive: true }); let total = 0; for (const d of ['tex', 'sky', 'tree', 'glb', 'snd']) { const fl = fs.readdirSync('assets/' + d).filter(f => !f.endsWith('.txt')).sort(), out = `app/assets/${d}.js`, newest = Math.max(...fl.map(f => fs.statSync(path.join('assets', d, f)).mtimeMs), fs.statSync('assets/' + d).mtimeMs); if (!fs.existsSync(out) || fs.statSync(out).mtimeMs < newest) fs.writeFileSync(out, fl.map(f => `DHA(${JSON.stringify(d + '/' + f)},"${fs.readFileSync(path.join('assets', d, f)).toString('base64')}");`).join('\n')); total += fs.statSync(out).size; } console.log(fs.statSync('app/index.html').size, 'assets', total);
