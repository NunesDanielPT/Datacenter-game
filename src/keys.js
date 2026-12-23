// Teclas: cada ação tem uma tecla de origem e pode passar para outra. O resto do jogo só conhece as de origem.
export const ACTS = [
  ['Movimento', [['KeyW', 'Andar para a frente'], ['KeyS', 'Andar para trás'], ['KeyA', 'Andar para a esquerda'], ['KeyD', 'Andar para a direita'], ['Space', 'Saltar (a pé e de bicicleta), travão de mão'], ['ShiftLeft', 'Correr'], ['KeyC', 'Agachar']]],
  ['Ações', [['KeyE', 'Usar, pegar, sentar'], ['KeyX', 'Desmontar, mover móveis, largar'], ['KeyR', 'Abrir servidor, rodar móvel'], ['KeyN', 'Dar nome'], ['KeyM', 'Vender o que tens na mão'], ['KeyL', 'Atirar o que tens na mão (ou botão direito)'], ['KeyQ', 'Peças e barra de quadrados'], ['KeyO', 'Modo de construção'], ['KeyF', 'Assinalar aos amigos'], ['KeyY', 'Vestir a roupa']]],
  ['Ecrãs', [['KeyT', 'Tablet'], ['KeyG', 'Página seguinte do tablet'], ['KeyB', 'Mochila, ligar máquina, buzina'], ['KeyK', 'Trabalhos e GPS'], ['KeyJ', 'Notas e listas'], ['KeyH', 'Ajuda'], ['Enter', 'Falar com amigos']]],
  ['Outras', [['KeyV', 'Velocidade do tempo'], ['KeyP', 'Ver o teu boneco, mudar vista'], ['KeyZ', 'Dançar'], ['KeyU', 'Pum'], ['KeyI', 'Arroto']]]];
export const ALL = ACTS.flatMap(a => a[1].map(q => q[0])); let B = {}; try { B = JSON.parse(localStorage.getItem('dh-keys') || '{}'); } catch { }
for (const k in B) if (!ALL.includes(k) || typeof B[k] !== 'string') delete B[k];
const keep = () => { try { localStorage.setItem('dh-keys', JSON.stringify(B)); } catch { } }, names = {};
export const of = a => B[a] || a, changed = () => Object.keys(B).length > 0, reset = () => { B = {}; keep(); };
const N = { Space: 'Espaço', ShiftLeft: 'Shift', ShiftRight: 'Shift direito', ControlLeft: 'Ctrl', ControlRight: 'Ctrl direito', AltLeft: 'Alt', AltRight: 'AltGr', Enter: 'Enter', NumpadEnter: 'Enter (num.)', Tab: 'Tab', CapsLock: 'Caps Lock', Backspace: 'Apagar', ArrowUp: 'Seta cima', ArrowDown: 'Seta baixo', ArrowLeft: 'Seta esquerda', ArrowRight: 'Seta direita', Delete: 'Delete', Insert: 'Insert', Home: 'Home', End: 'End', PageUp: 'Page Up', PageDown: 'Page Down' };
// nome da tecla como está no teclado de quem joga
navigator.keyboard?.getLayoutMap?.().then(m => { for (const [c, k] of m) names[c] = k.toUpperCase(); }).catch(() => { });
export const name = c => N[c] || names[c] || c.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ');
export const lab = k => { const c = k.length === 1 && /[A-Z]/.test(k) ? 'Key' + k : k === 'Espaço' ? 'Space' : k === 'Shift' ? 'ShiftLeft' : k; return ALL.includes(c) ? name(of(c)) : k; };
const NO = /^(Escape|F\d+|Digit[1-9]|Meta|ContextMenu|PrintScreen)/;
// dá a tecla nova a uma ação; se já era de outra, trocam
export function bind(a, c) { if (NO.test(c)) return 'Essa tecla já tem um uso fixo. Escolhe outra.'; const old = of(a), o = ALL.find(q => q !== a && of(q) === c); const put = (q, v) => { if (v === q) delete B[q]; else B[q] = v; }; put(a, c); if (o) put(o, old); keep(); return o ? { o } : ''; }
// traduz a tecla carregada para a de origem
export function tr(e) { if (!changed()) return e; const a = ALL.find(q => of(q) === e.code); if (a === e.code) return e; if (!a && !ALL.includes(e.code)) return e; const code = a || 'None'; return { code, key: a ? a === 'Space' ? ' ' : a.startsWith('Key') ? a.slice(3).toLowerCase() : a : '', repeat: e.repeat, target: e.target, ctrlKey: e.ctrlKey, preventDefault: () => e.preventDefault() }; }
// textos do jogo que falam em teclas
export const txt = s => changed() ? String(s).replace(/(carrega em |tecla |com |e |\()([A-Z])(?=[\s.,)]|$)|\b([BGCK])(?= (?:abre|muda|=))/g, (m, p, k, q) => (p || '') + lab(k || q)) : s;
