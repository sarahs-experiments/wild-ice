// Shared maths, noise, and the light and haze that every material uses.
// World space: metres, y up. The ice is the plane y = 0 with the middle of the lake at the origin. Heading 0 faces -z.
'use strict';
const T = window.THREE;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// A value that eases in as well as out: it carries its own speed, kept in o[k], and settles without overshooting
const ease = (o, k, a, b, w, dt) => { const x = a - b, v = o[k] || 0, j = v + w * x, e = Math.exp(-w * dt); o[k] = (v - w * j * dt) * e; return b + (x + j * dt) * e; };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), wrap = a => { a = (a + Math.PI) % (Math.PI * 2); return (a < 0 ? a + Math.PI * 2 : a) - Math.PI; };
let seed = 1; const srnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, rnd = (a = 0, b = 1) => a + Math.random() * (b - a);

// Smooth value noise, plus layered versions
const PERM = new Float32Array(65536); { seed = 77; for (let i = 0; i < 65536; i++) PERM[i] = srnd(); }
function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = (i & 255) + ((j & 255) << 8), b = ((i + 1) & 255) + ((j & 255) << 8), c = (i & 255) + (((j + 1) & 255) << 8), d = ((i + 1) & 255) + (((j + 1) & 255) << 8); return lerp(lerp(PERM[a], PERM[b], u), lerp(PERM[c], PERM[d], u), v); }
function fbm(x, y, n = 4) { let s = 0, a = .5; for (let i = 0; i < n; i++) { s += a * noise(x, y); const t = x * 1.6 - y * 1.2 + 11.3; y = x * 1.2 + y * 1.6 + 5.7; x = t; a *= .5; } return s; }
function ridged(x, y, n = 5) { let s = 0, a = .55, w = 1; for (let i = 0; i < n; i++) { let v = 1 - Math.abs(noise(x, y) * 2 - 1); v *= v * w; w = clamp(v * 1.7, 0, 1); s += v * a; const t = x * 1.6 - y * 1.2 + 3.1; y = x * 1.2 + y * 1.6 + 7.7; x = t; a *= .48; } return s; }

// The light in each place: direction, sky colours toward and away from it, haze. Every material reads these, so changing place is one call.
const SUN = new T.Vector3(0, .2, -1).normalize(), vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const SKYU = { SUND: { value: SUN }, kZa: { value: vec() }, kZb: { value: vec() }, kMa: { value: vec() }, kMb: { value: vec() }, kHa: { value: vec() }, kHb: { value: vec() }, kLa: { value: vec() }, kLb: { value: vec() }, kG1: { value: vec() }, kG2: { value: vec() }, kFa: { value: vec() }, kFb: { value: vec() }, kDim: { value: 1 } };
T.Material.prototype.onBeforeCompile = function (sh) { Object.assign(sh.uniforms, SKYU); };
const U = { time: { value: 0 }, wind: { value: 1 } };
const f3 = v => `vec3(${v.x.toFixed(5)},${v.y.toFixed(5)},${v.z.toFixed(5)})`;
const GLSL_NOISE = `
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
`;
// Sky colour in any direction. The haze samples the same function, so distant ridges melt into the sky behind them.
const GLSL_SKY = `
uniform vec3 SUND,kZa,kZb,kMa,kMb,kHa,kHb,kLa,kLb,kG1,kG2,kFa,kFb;uniform float kDim;
vec3 skyBase(vec3 d){
  float y=max(d.y,0.), s=dot(normalize(vec3(d.x,0.,d.z)+1e-5),normalize(vec3(SUND.x,0.,SUND.z))), k=s*.5+.5;
  vec3 zen=mix(kZa,kZb,k), mid=mix(kMa,kMb,k), hor=mix(kHa,kHb,k*k), low=mix(kLa,kLb,k*k);
  vec3 c=mix(hor,mid,smoothstep(.02,.24,y)); c=mix(c,zen,smoothstep(.12,.72,y)); c=mix(low,c,smoothstep(-.02,.075,d.y));
  float m=max(dot(d,SUND),0.); c+=kG1*pow(m,7.)+kG2*pow(m,60.); return c; }
vec3 hazeCol(vec3 d){ d.y=max(d.y,0.)*.35+.015; vec3 c=skyBase(normalize(d)); float m=max(dot(d,SUND),0.); return c*mix(kFa,kFb,m); }
`;
// Replace three's flat fog with light-aware haze that thickens in the valley
T.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFogW;\n#endif';
T.ShaderChunk.fog_vertex = '#ifdef USE_FOG\nvFogW=(inverse(viewMatrix)*mvPosition).xyz;\n#endif';
T.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\nvarying vec3 vFogW;uniform float fogDensity;uniform vec3 fogColor;\n' + GLSL_SKY + `
vec3 applyHaze(vec3 c,vec3 w){vec3 v=w-cameraPosition;float d=length(v);vec3 r=v/d;float y0=cameraPosition.y,y1=w.y,H=140.,q=abs(y1-y0)<1.?exp(-y0/H):H*(exp(-min(y0,y1)/H)-exp(-max(y0,y1)/H))/abs(y1-y0);
 float t=d*fogDensity*(.32+1.25*min(q,1.6));float f=1.-exp(-t);return mix(c,hazeCol(r),f*.96);}\n#endif`;
T.ShaderChunk.fog_fragment = '#ifdef USE_FOG\ngl_FragColor.rgb=applyHaze(gl_FragColor.rgb,vFogW);\n#endif';

// Patch a standard material: v/vp vertex code, c colour, n normal, r roughness, e emissive, l lighting
function patch(mat, o) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uT = U.time; sh.uniforms.uW = U.wind; Object.assign(sh.uniforms, SKYU, o.uniforms || {});
    sh.vertexShader = 'uniform float uT,uW;\n' + (o.vp || '') + '\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.v || ''));
    const R = (a, b) => { if (b) sh.fragmentShader = sh.fragmentShader.replace(`#include <${a}>`, b.includes('#REPLACE') ? b.replace('#REPLACE', '') : `#include <${a}>\n${b}`); };
    sh.fragmentShader = 'uniform float uT;\n' + GLSL_NOISE + sh.fragmentShader.replace('#include <fog_pars_fragment>', '#include <fog_pars_fragment>\n' + (o.fp || '')); R('color_fragment', o.c); R('normal_fragment_maps', o.n); R('roughnessmap_fragment', o.r); R('emissivemap_fragment', o.e);
    if (o.l) R('lights_fragment_begin', '#REPLACE' + T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n' + o.l));
    if (mat.alphaToCoverage) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', '#undef OPAQUE\n#include <opaque_fragment>');
    if (o.o) R('opaque_fragment', '#REPLACE' + o.o + '\n#include <opaque_fragment>');
  }; mat.customProgramCacheKey = () => o.key || JSON.stringify([o.v, o.vp, o.c, o.n, o.e, o.l, o.o, o.r]); return mat;
}
const canvasTex = (w, h, draw, srgb = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
// Merge [geometry, colour] pairs into one vertex-coloured mesh
function mergeGeos(list) {
  let n = 0, m = 0; list = list.map(q => Array.isArray(q) ? q : [q, 0xffffff]); for (const [g] of list) { n += g.attributes.position.count; m += g.index ? g.index.count : g.attributes.position.count; }
  const p = new Float32Array(n * 3), nn = new Float32Array(n * 3), c = new Float32Array(n * 3), uv = new Float32Array(n * 2), id = new Uint32Array(m), C = new T.Color(); let o = 0, k = 0;
  for (const [g, col] of list) { const a = g.attributes, q = a.position.count; p.set(a.position.array, o * 3); nn.set(a.normal.array, o * 3); if (a.uv) uv.set(a.uv.array, o * 2); if (a.color && col === 0xffffff) c.set(a.color.array, o * 3); else { C.set(col); for (let i = 0; i < q; i++) { c[(o + i) * 3] = C.r; c[(o + i) * 3 + 1] = C.g; c[(o + i) * 3 + 2] = C.b; } } if (g.index) for (let i = 0; i < g.index.count; i++) id[k++] = o + g.index.array[i]; else for (let i = 0; i < q; i++) id[k++] = o + i; o += q; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(nn, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(id, 1)); return g;
}
const box = (w, h, d, x = 0, y = 0, z = 0) => new T.BoxGeometry(w, h, d).translate(x, y, z), cyl = (a, b, h, n, x = 0, y = 0, z = 0) => new T.CylinderGeometry(a, b, h, n).translate(x, y, z);
