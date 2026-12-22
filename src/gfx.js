// Imagem realista: texturas em camadas, céu fotografado, luz ambiente, oclusão, brilho e tons
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { N8AOPass } from 'n8ao';

// camadas: nome, metros que a imagem cobre, força do relevo. A posição 0 quer dizer "sem textura".
const LAYERS = [['plaster', 2, .7], ['stucco', 2.5, .8], ['brick', 1.5, 1], ['oldbrick', 1.7, 1], ['concrete', 3, .8], ['cfloor', 4, .5], ['oak', 1.3, .4], ['deck', 1.7, .8], ['floor', 2.2, .5], ['asphalt', 3.2, 1], ['calcada', 1.6, 1], ['slabs', 2.2, 1], ['roof', 2, 1], ['tiles', .9, .6], ['grass', 2.6, .9], ['forest', 3.2, 1], ['rock', 6, 1], ['gravel', 1.6, 1], ['linen', .4, .8], ['leather', .6, .7], ['metal', 1.2, .5], ['shutter', 1.6, 1], ['stone', 2.4, 1], ['terrazzo', 1.4, .2], ['sandstone', 2.6, .7], ['carpet', .9, 1]];
export const T = {}; LAYERS.forEach(([k], i) => { T[k] = i + 1; });
const NL = LAYERS.length + 1, one = v => { const t = new THREE.DataArrayTexture(new Uint8Array(v), 1, 1, 1); t.needsUpdate = true; return t; };
export const U = { uTc: { value: one([137, 137, 137, 255]) }, uTn: { value: one([128, 128, 200, 255]) }, uTs: { value: [0, ...LAYERS.map(l => 1 / l[1])] }, uTr: { value: [0, ...LAYERS.map(l => l[2])] }, uTon: { value: 0 }, uTime: { value: 0 } };
// cores do jogo que são sempre o mesmo material
export const HEX = { 0xc79a63: T.oak, 0xa87f4d: T.oak, 0x6b4a2c: T.oak, 0x4a2f1c: T.oak, 0x33231a: T.oak, 0x9a6b3a: T.oak, 0x6b5136: T.oak, 0x5b7f7a: T.linen, 0x6a918b: T.linen, 0x4d6e69: T.linen, 0xd98a52: T.linen, 0xd9cdb8: T.carpet };

// ---------- textura por posição, sem coordenadas UV ----------
const V0 = `#ifndef DH_L\nattribute float aM;\n#endif\nvarying vec3 vDp;varying vec3 vDn;flat varying int vDm;\n`, V1 = `\nvDp=position;vDn=normal;\n#ifdef DH_L\nvDm=DH_L;\n#else\nvDm=int(aM+.5);\n#endif\n`;
const F0 = `precision highp sampler2DArray;uniform sampler2DArray uTc,uTn;uniform float uTs[${NL}],uTr[${NL}],uTon;varying vec3 vDp;varying vec3 vDn;flat varying int vDm;vec4 dhN;vec2 dhU;vec2 dhX,dhY;\n`;
const F1 = `\n{vec3 a=abs(vDn);dhU=(a.y>max(a.x,a.z)?vDp.xz:a.x>a.z?vec2(vDp.z,-vDp.y):vec2(vDp.x,-vDp.y))*uTs[vDm];dhX=dFdx(dhU);dhY=dFdy(dhU);dhN=vec4(.5,.5,-1.,0.);
if(vDm>0&&uTon>.5){float L=float(vDm-1);vec3 d=textureGrad(uTc,vec3(dhU,L),dhX,dhY).rgb*4.;float m=dot(textureGrad(uTc,vec3(dhU*.173+.37,L),dhX*.173,dhY*.173).rgb,vec3(1.333));diffuseColor.rgb*=d*mix(1.,m,.35);dhN=textureGrad(uTn,vec3(dhU,L),dhX,dhY);}}\n`;
const F2 = `\nif(dhN.b>=0.)roughnessFactor=clamp(dhN.b*DH_R,.06,1.);\n`;
const F3 = `\nif(dhN.b>=0.){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec3 N=normal,q1p=cross(q1,N),q0p=cross(N,q0);vec3 t=q1p*dhX.x+q0p*dhY.x,b=q1p*dhX.y+q0p*dhY.y;float dt=max(dot(t,t),dot(b,b));float sc=dt==0.?0.:inversesqrt(dt)*faceDirection;vec2 m=(dhN.rg*2.-1.)*uTr[vDm];normal=normalize(t*(m.x*sc)+b*(m.y*sc)+N*sqrt(max(.05,1.-dot(m,m))));}\n`;
const patched = new WeakSet();
export function tx(m, layer = 0, rough = 1) { if (patched.has(m)) return m; patched.add(m); m.defines = { ...m.defines, DH_R: rough.toFixed(3) }; if (layer) m.defines.DH_L = layer; const old = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { old?.call(m, s, r); Object.assign(s.uniforms, U); s.vertexShader = V0 + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + V1); s.fragmentShader = F0 + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>' + F1).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>' + F2).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + F3); };
  const pr = Object.getPrototypeOf(m); m.clone = function () { const c = new this.constructor().copy(this); delete c.defines.DH_L; return tx(c, layer, rough); }; void pr; return m; }
export const tm = (k, o = {}, rough = 1) => tx(new THREE.MeshStandardMaterial({ roughness: 1, ...o }), T[k], rough);

// ---------- dentro de casa entra menos luz do céu ----------
const INS = `uniform vec4 dhS;float dhEnv(){vec3 w=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;float k=1.;if(w.y>-.2){if(dhS.x<dhS.z){if(w.x>dhS.x&&w.x<dhS.z&&w.z>dhS.y&&w.z<dhS.w&&w.y<4.3)k=.22;else if(w.x>500.&&w.y<3.38){vec2 q=w.xz-vec2(1000.,0.);if(min(min(abs(q.y+15.),abs(q.y-15.)),min(abs(q.y+48.),abs(q.y-48.)))<6.38)k=.4;}}else if(w.x>-7.2&&w.x<12.1&&w.z>-5.5&&w.z<5.7&&w.y<3.15)k=.3;else if(w.x>-7.1&&w.x<6.1&&w.z<15.4&&w.z>5.&&w.y<3.15)k=.26;else if(w.x>-13.5&&w.x<-7.&&w.z>-1.1&&w.z<5.5&&w.y<3.15)k=.26;else if(w.x>6.&&w.x<19.1&&w.z>5.6&&w.z<16.8&&w.y<6.6)k=.42;else if(w.x>500.&&w.y<3.38){vec2 q=w.xz-vec2(1000.,0.);vec4 a=abs(vec4(q.y+15.,q.y-15.,q.y+48.,q.y-48.)),b=abs(vec4(q.y+77.,q.y-77.,a.zw));b.zw=vec2(9.);if(min(min(min(a.x,a.y),min(a.z,a.w)),min(b.x,b.y))<6.38)k=.4;}}return k;}\n`;
export const DHS = { value: { x: 0, y: 0, z: 0, w: 0 } }; for (const k of ['standard', 'physical']) THREE.ShaderLib[k].uniforms.dhS = DHS;
{ const C = THREE.ShaderChunk; C.envmap_physical_pars_fragment = C.envmap_physical_pars_fragment.replace('#ifdef USE_ENVMAP', '#ifdef USE_ENVMAP\n' + INS).replaceAll('* envMapIntensity', '* envMapIntensity * dhEnv()');
  C.lights_fragment_begin = C.lights_fragment_begin.replace(/irradiance \+= getHemisphereLightIrradiance\( hemisphereLights\[ i \], geometryNormal \);/, `irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal )\n#ifdef USE_ENVMAP\n*(dhEnv()<.9?1.:.12)\n#endif\n;`);
  // nevoeiro que ganha a cor do sol quando se olha para ele
  C.fog_pars_fragment = `#ifdef USE_FOG\nuniform vec3 fogColor;varying float vFogDepth;uniform float fogDensity;uniform float fogNear;uniform float fogFar;\n#endif`;
  C.fog_fragment = `#ifdef USE_FOG\n{\n#ifdef FOG_EXP2\nfloat ff=1.-exp(-pow(vFogDepth*fogDensity,1.35));\n#else\nfloat ff=smoothstep(fogNear,fogFar,vFogDepth);\n#endif\ngl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,ff);}\n#endif`; }

// ---------- céu ----------
const px = (() => { const t = new THREE.DataTexture(new Uint8Array([90, 110, 140, 255]), 1, 1); t.needsUpdate = true; return t; })();
export const SK = { a: { value: px }, b: { value: px }, c: { value: px }, w: { value: new THREE.Vector4(1, 0, 0, 0) }, sd: { value: new THREE.Vector3(0, 1, 0) }, az: { value: 0 }, sc: { value: new THREE.Color(1, 1, 1) }, gr: { value: new THREE.Color(.2, .22, .16) }, hz: { value: new THREE.Color(.6, .7, .8) }, envm: { value: 0 } };
const skyMat = env => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...SK, envm: { value: env } }, vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.999999;}',
  fragmentShader: `varying vec3 vP;uniform sampler2D a,b,c;uniform vec4 w;uniform vec3 sd,sc,gr,hz;uniform float az,envm;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
vec3 sm(sampler2D t,vec2 u,vec2 dx,vec2 dy){vec3 q=textureGrad(t,u,dx,dy).rgb;return q*q*6.;}
void main(){vec3 d=normalize(vP);float el=asin(clamp(d.y,-1.,1.)),an=atan(d.z,d.x)-az;vec2 u=vec2(fract(an/6.2831853+.5),1.-(1.5707963-max(el,.004))/(3.1415927*.53));vec2 dx=vec2(dFdx(d.x*d.z)*.0,0.),dy=dx;float lod=envm>.5?.01:.0006;dx=vec2(lod,0.);dy=vec2(0.,lod*1.8);
vec3 q=vec3(0.);if(w.x>.001)q+=sm(a,u,dx,dy)*w.x;if(w.y>.001)q+=sm(b,u,dx,dy)*w.y;if(w.z>.001)q+=sm(c,u,dx,dy)*w.z;
if(w.w>.001){vec3 n=mix(vec3(.030,.038,.062),vec3(.0045,.0075,.02),pow(max(d.y,0.),.5));if(envm<.5&&d.y>0.){vec2 g=vec2(an,el*1.4)*150.;vec2 i=floor(g),f=fract(g)-.5;float h=h2(i);vec2 o=vec2(h2(i+7.),h2(i+13.))-.5;float s=smoothstep(.16,.0,length(f-o*.6));n+=s*step(.965,h)*pow(fract(h*91.7),4.)*vec3(1.4,1.5,1.7)*smoothstep(0.,.25,d.y);float mb=exp(-pow(dot(d,normalize(vec3(.6,.35,.7)))*3.2,2.));n+=mb*vec3(.012,.013,.02)*smoothstep(0.,.3,d.y);}q+=n*w.w*(envm>.5?2.6:1.);}
float s=max(dot(d,sd),0.);if(envm<.5&&d.y>-.01)q+=sc*(smoothstep(.99985,.99994,s)*26.+pow(s,900.)*1.2+pow(s,60.)*.10);
q=mix(q,mix(hz,gr,envm),smoothstep(.0,-.05,d.y));if(envm>.5){q=min(q,vec3(5.));q=mix(q,vec3(dot(q,vec3(.25,.6,.15))),.42);}gl_FragColor=vec4(q,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
export function makeSky() { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), skyMat(0)); m.frustumCulled = false; m.renderOrder = -10; m.onBeforeRender = (r, s, c) => { m.position.copy(c.position); m.updateMatrixWorld(); m.modelViewMatrix.multiplyMatrices(c.matrixWorldInverse, m.matrixWorld); }; m.scale.setScalar(900); return m; }
let pm, envS, envRT, envKey = ''; export function envFrom(ren, scene, key) { if (key === envKey) return; envKey = key; pm ||= new THREE.PMREMGenerator(ren); if (!envS) { envS = new THREE.Scene(); envS.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), skyMat(1))); } const tm0 = ren.toneMapping; ren.toneMapping = THREE.NoToneMapping; const n = pm.fromScene(envS, 0, .1, 100); ren.toneMapping = tm0; envRT?.dispose(); envRT = n; scene.environment = n.texture; }

// ---------- ficheiros ----------
const PACKS = ['tex', 'sky', 'tree', 'glb', 'snd'], bin = {}, waits = []; export let loaded = false; export const onReady = f => loaded ? f() : waits.push(f);
window.DHA = (k, s) => { bin[k] = s; };
export const bytes = k => { const s = bin[k]; if (!s) return null; if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const MIME = { jpg: 'image/jpeg', webp: 'image/webp', png: 'image/png' }, bitmap = (k, o = {}) => createImageBitmap(new Blob([bytes(k)], { type: MIME[k.split('.').pop()] }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...o });
export async function texture(k, srgb = true, wrap = true) { const t = new THREE.Texture(await bitmap(k, { imageOrientation: 'flipY' })); t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; }
const pack = n => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `assets/${n}.js`; s.onload = ok; s.onerror = () => no(new Error('falta ' + n)); document.head.append(s); });
const G = {}; export const glb = k => G[k];
async function arrays(N) { const data = s => { const u = new Uint8Array(N * N * 4 * (NL - 1)); return { u, s }; }, A = data('c'), B = data('n'), cv = new OffscreenCanvas(N, N), q = cv.getContext('2d', { willReadFrequently: true }); for (let i = 0; i < NL - 1; i++) for (const o of [A, B]) { const b = await bitmap(`tex/${LAYERS[i][0]}_${o.s}.jpg`); q.drawImage(b, 0, 0, N, N); o.u.set(q.getImageData(0, 0, N, N).data, N * N * 4 * i); b.close(); }
  for (const [o, u] of [[A, 'uTc'], [B, 'uTn']]) { const t = new THREE.DataArrayTexture(o.u, N, N, NL - 1); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (u === 'uTc') t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; U[u].value.dispose(); U[u].value = t; } U.uTon.value = 1; }
export async function load(q, prog = () => { }) { let n = 0; const step = s => prog(Math.min(1, ++n / (PACKS.length + 3)), s); for (const p of PACKS) { await pack(p); step(p); }
  await arrays(q > 1 ? 1024 : 512); step('arrays'); for (const [k, u] of [['day', 'a'], ['gold', 'b'], ['dusk', 'c']]) { const t = await texture(`sky/${k}.jpg`, false); t.wrapT = THREE.ClampToEdgeWrapping; SK[u].value = t; } envKey = ''; step('sky');
  const L = new GLTFLoader(), one = async k => { const a = bytes(k); const g = await L.parseAsync(a.buffer.slice(a.byteOffset, a.byteOffset + a.byteLength), ''); const s = g.scene; s.updateMatrixWorld(true); s.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; const m = o.material; if (m.map) m.map.anisotropy = 4; if (m.transparent || m.alphaTest) { m.transparent = false; m.alphaTest = .5; m.side = THREE.DoubleSide; m.alphaToCoverage = true; } } }); G[k.split('/').pop().replace('.glb', '')] = s; }; const K = Object.keys(bin).filter(k => k.endsWith('.glb')); for (let i = 0; i < K.length; i += 6) await Promise.all(K.slice(i, i + 6).map(one)); step('glb');
  loaded = true; for (const f of waits) try { await f(); } catch (e) { console.error(e); } for (const k in bin) if (!k.startsWith('snd')) delete bin[k]; }
// um modelo pronto a pousar: base no chão, centrado, com a altura (ou largura) pedida
export function prop(k, o = {}) { const s = G[k]; if (!s) return null; const g = new THREE.Group(), c = s.clone(true); if (o.keep) for (const q of [...c.children]) if (!o.keep.test(q.name)) c.remove(q); if (o.color) c.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.set(o.color); } }); c.position.set(0, 0, 0); c.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(c), z = b.getSize(new THREE.Vector3()), m = b.getCenter(new THREE.Vector3()), k2 = o.h ? o.h / z.y : o.w ? o.w / z.x : o.d ? o.d / z.z : 1; c.position.set(-m.x * k2, -b.min.y * k2, -m.z * k2); c.scale.multiplyScalar(k2); g.add(c); g.userData.size = z.multiplyScalar(k2); return g; }
// muitos iguais de uma vez
export function many(k, list, parent, o = {}) { const p = prop(k, o); if (!p || !list.length) return []; p.updateMatrixWorld(true); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), out = []; p.traverse(m => { if (!m.isMesh) return; const I = new THREE.InstancedMesh(m.geometry, m.material, list.length); I.castShadow = o.cast ?? true; I.receiveShadow = true; list.forEach(([x, y, z, r = 0, s = 1], i) => { M.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(Y, r), new THREE.Vector3(s, s, s)).multiply(m.matrixWorld); I.setMatrixAt(i, M); }); I.computeBoundingSphere(); I.userData.gfx = 1; parent.add(I); out.push(I); }); return out; }

// ---------- pós-processamento ----------
const GRADE = { uniforms: { tDiffuse: { value: null }, ex: { value: .9 }, tm: { value: 0 }, px: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 vUv;uniform sampler2D tDiffuse;uniform float ex,tm;uniform vec2 px;
vec3 agx(vec3 v){const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);v=A*v;v=clamp((log2(max(v,1e-10))+12.47393)/16.5,0.,1.);vec3 x2=v*v,x4=x2*x2;return 15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232;}
vec3 agxE(vec3 v){const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return B*v;}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture2D(tDiffuse,vUv).rgb*ex;vec3 v=agx(c);float l=dot(v,vec3(.2126,.7152,.0722));v=pow(max(v,0.),vec3(1.28));l=dot(v,vec3(.2126,.7152,.0722));v=l+(v-l)*1.32;v=agxE(v);vec2 q=vUv-.5;v*=1.-dot(q,q)*.28;v+=(h(gl_FragCoord.xy+fract(tm)*61.)-.5)/200.;gl_FragColor=vec4(clamp(v,0.,1.),1.);}` };
let comp, ao, bloom, grade, pq = -1; const sz = new THREE.Vector2();
export function setup(ren, scene, cam, q) { if (q === pq) return; pq = q; comp?.dispose(); comp = null; if (q < 1) return; ren.getSize(sz); const pr = ren.getPixelRatio(), rt = new THREE.WebGLRenderTarget(sz.x * pr, sz.y * pr, { type: THREE.HalfFloatType }); comp = new EffectComposer(ren, rt); comp.setPixelRatio(pr); ao = new N8AOPass(scene, cam, sz.x * pr, sz.y * pr); ao.beautyRenderTarget.samples = q > 1 ? 4 : 2; Object.assign(ao.configuration, { aoRadius: 1.1, distanceFalloff: .8, intensity: 2.6, gammaCorrection: false, halfRes: q < 3, transparencyAware: false, aoSamples: q > 2 ? 16 : 8, denoiseSamples: q > 1 ? 8 : 4, denoiseRadius: 10 }); comp.addPass(ao); bloom = new UnrealBloomPass(new THREE.Vector2(sz.x / 2, sz.y / 2), .16, .5, 2.4); comp.addPass(bloom); grade = new ShaderPass(GRADE); comp.addPass(grade); }
export const mode = () => comp ? 1 : 0;
// compila todos os materiais em segundo plano, com o mesmo destino que o jogo usa
export async function compile(ren, scene, cam, prog) { const t0 = ren.toneMapping, rt = ren.getRenderTarget(); if (comp) { ren.toneMapping = THREE.NoToneMapping; ren.setRenderTarget(ao.beautyRenderTarget); } ren.compile(scene, cam); ren.setRenderTarget(rt); ren.toneMapping = t0; const P = [...ren.info.programs], t = performance.now(); for (;;) { let n = 0; for (const p of P) if (p.isReady()) n++; prog(n / P.length); if (n === P.length || performance.now() - t > 90000) break; await new Promise(r => setTimeout(r, 40)); } }
// o que já está pronto nunca se deita fora
export const keep = ren => { for (const p of ren.info.programs) if (!p.dhk) { p.dhk = 1; p.usedTimes++; } };
export function resize(w, h, pr) { if (comp) { comp.setPixelRatio(pr); comp.setSize(w, h); } }
export function render(ren, scene, cam, t) { U.uTime.value = t % 3600; if (!comp) return ren.render(scene, cam); const tm0 = ren.toneMapping; ren.toneMapping = THREE.NoToneMapping; grade.uniforms.tm.value = t % 97; comp.render(); ren.toneMapping = tm0; ren.setRenderTarget(null); }
