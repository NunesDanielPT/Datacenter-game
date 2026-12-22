const fs=require('fs');require('esbuild').buildSync({entryPoints:['src/game.js'],bundle:true,minify:true,format:'iife',charset:'utf8',outfile:'out/b.js'});
fs.mkdirSync('app',{recursive:true});fs.writeFileSync('app/index.html',fs.readFileSync('src/index.src.html','utf8').replace('/*BUNDLE*/',()=>fs.readFileSync('out/b.js','utf8')));console.log(fs.statSync('app/index.html').size);
