const fs = require('fs'), es = require('esbuild'), { version } = require('./package.json');
// uma só versão para tudo: a do package.json
const ap = JSON.parse(fs.readFileSync('app/package.json', 'utf8')); if (ap.version !== version) { ap.version = version; fs.writeFileSync('app/package.json', JSON.stringify(ap)); }
es.buildSync({ entryPoints: ['src/game.js'], bundle: true, minify: true, format: 'iife', charset: 'utf8', outfile: 'out/b.js', define: { __VERSION__: JSON.stringify(version) } });
es.buildSync({ entryPoints: ['src/electron.js'], bundle: true, platform: 'node', external: ['electron', 'bufferutil', 'utf-8-validate'], outfile: 'app/main.js' });
fs.writeFileSync('app/index.html', fs.readFileSync('src/index.src.html', 'utf8').replace('/*BUNDLE*/', () => fs.readFileSync('out/b.js', 'utf8'))); console.log(fs.statSync('app/index.html').size);
