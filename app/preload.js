const { contextBridge, ipcRenderer: r } = require('electron');
contextBridge.exposeInMainWorld('dh', { host: p => r.invoke('host', p), ips: () => r.invoke('ips'), stop: () => r.send('stop'), send: (id, s) => r.send('send', id, s), kick: id => r.send('kick', id), full: v => r.send('full', v), quit: () => r.send('quit'), on: f => r.on('dh', (e, ...a) => f(...a)) });
