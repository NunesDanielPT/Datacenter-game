const fs = require('fs'), es = require('esbuild');
es.buildSync({ entryPoints: ['src/game.js'], bundle: true, minify: true, format: 'iife', charset: 'utf8', outfile: 'out/b.js' });
es.buildSync({ entryPoints: ['src/electron.js'], bundle: true, platform: 'node', external: ['electron', 'bufferutil', 'utf-8-validate'], outfile: 'app/main.js' });
fs.writeFileSync('app/index.html', fs.readFileSync('src/index.src.html', 'utf8').replace('/*BUNDLE*/', () => fs.readFileSync('out/b.js', 'utf8'))); console.log(fs.statSync('app/index.html').size);
