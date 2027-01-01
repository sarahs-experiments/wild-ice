// Snow-laden Sierra firs and pines: real boughs up close, lit pictures of the same trees further off.
'use strict';
const TREES = {};
function boughTex(kind) { // One bough seen from above-front: dark needles with snow lying along it
  return canvasTex(512, 256, (x, w, h) => {
    x.clearRect(0, 0, w, h); x.lineCap = 'round'; const tw = (x0, y0, a, len, depth) => {
      const n = Math.floor(len / 5), x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; x.strokeStyle = '#3a2a1e'; x.lineWidth = depth ? 2 : 5; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
      for (let i = 0; i < n * 5; i++) { const t = i / n / 5, px = lerp(x0, x1, t), py = lerp(y0, y1, t), nl = (kind ? 21 : 15) * (1 - t * .4) * (.7 + srnd() * .6), sd = i & 1 ? 1 : -1, b = a + sd * (.55 + srnd() * .5), g = srnd(); x.strokeStyle = `rgb(${18 + g * 34},${42 + g * 48},${26 + g * 24})`; x.lineWidth = 2.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(b) * nl, py + Math.sin(b) * nl); x.stroke(); }
    };
    const twigs = []; for (let i = 0; i < 30; i++) { const t = .03 + i / 30 * .93, sd = i & 1 ? 1 : -1; twigs.push([w * t, h / 2, sd * (.72 - t * .22), (1 - Math.abs(t - .28) * .95) * 126 * (.8 + srnd() * .35), 1]); } twigs.push([4, h / 2, 0, w - 26, 0]); twigs.forEach(q => tw(...q));
    // Snow clumps, thicker toward the middle of each twig
    for (const [x0, y0, a, len] of twigs) for (let i = 0; i < len / 4.2; i++) { const t = srnd() * .92, px = x0 + Math.cos(a) * len * t, py = y0 + Math.sin(a) * len * t, r = (4 + srnd() * 9) * (1 - t * .45), g = 214 + srnd() * 38; if (srnd() < .2) continue; const gr = x.createRadialGradient(px - r * .2, py - r * .3, 0, px, py, r); gr.addColorStop(0, `rgba(${g + 6},${g + 8},255,1)`); gr.addColorStop(.7, `rgba(${g - 14},${g - 6},${g + 6},.96)`); gr.addColorStop(1, `rgba(${g - 40},${g - 22},${g},0)`); x.fillStyle = gr; x.beginPath(); x.ellipse(px, py, r * 1.25, r * .8, a, 0, 7); x.fill(); }
  });
}
const KINDS = [{ h: 17, r: 3.1, c0: .07, n: 24, b: 8, p: .86, dr: .34 }, { h: 24, r: 3.0, c0: .3, n: 17, b: 8, p: .5, dr: .2, pine: 1 }, { h: 7.5, r: 1.9, c0: .03, n: 15, b: 7, p: .9, dr: .3 }, { h: 21, r: 2.4, c0: .1, n: 27, b: 7, p: .78, dr: .42 }];
function treeGeo(k) {
  const p = [], n = [], u = [], c = [], id = [], R = (a, b) => a + srnd() * (b - a);
  for (let i = 0; i < k.n; i++) { const t = i / (k.n - 1), y = k.h * lerp(k.c0, .97, Math.pow(t, .92)), L = k.r * (Math.pow(1 - t, k.p) * .95 + .1), B = Math.max(4, Math.round(k.b * (1 - t * .35))), ph = R(0, 6.28);
    for (let j = 0; j < B; j++) { const a = ph + j / B * 6.283 + R(-.25, .25), l = L * R(.78, 1.14), w = l * R(.78, 1.0) + .25, up = lerp(-.02, .5, t * t) + R(-.06, .1), roll = R(-.5, .5), ca = Math.cos(a), sa = Math.sin(a), o = p.length / 3, seg = 3; for (let q = 0; q <= seg; q++) { const f = q / seg, r = l * f, yy = y + l * (up * f - k.dr * f * f * (1.1 - t * .4)); for (const sd of [-1, 0, 1]) { const ww = w * .5 * sd, fold = Math.abs(sd) * -w * .17; p.push(ca * r - sa * ww, yy + fold + ww * roll, sa * r + ca * ww); const out = .55 + f * .3; n.push(ca * out - sa * sd * .3, .75, sa * out + ca * sd * .3); u.push(f, sd * .5 + .5); const ao = lerp(.3, 1.08, Math.pow(f, .7)) * lerp(.78, 1, t); c.push(ao, ao, ao); } }
      for (let q = 0; q < seg; q++) for (let s = 0; s < 2; s++) { const e = o + q * 3 + s; id.push(e, e + 3, e + 1, e + 1, e + 3, e + 4); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(id);
  const tr = k.h * .0095 + .05, trunk = cyl(tr * .2, tr, k.h * .96, 9, 0, k.h * .48 - .3, 0); return [g, trunk];
}
// plan: [x, z, y, kind, scale] for every tree in one place
function treeKit(R) {
  if (TREES.kit) return TREES.kit; seed = 1849; const tex = [boughTex(0), boughTex(1)];
  const sway = 'float ph=0.;\n#ifdef USE_INSTANCING\nph=instanceMatrix[3].x*.13+instanceMatrix[3].z*.17;\n#endif\nfloat am=.0011*position.y*position.y*.35*uW;transformed.x+=sin(uT*1.3+ph)*am;transformed.z+=cos(uT*1.05+ph)*am*.6;';
  const leaf = tex.map(t => patch(new T.MeshStandardMaterial({ map: t, alphaTest: .3, alphaToCoverage: true, side: T.DoubleSide, vertexColors: true, roughness: .85, envMapIntensity: .9 }), { key: 'leaf', v: sway, c: 'diffuseColor.a=clamp((diffuseColor.a-.42)/max(fwidth(diffuseColor.a),.02)+.5,0.,1.);', n: 'normal=normalize(vNormal);', e: 'totalEmissiveRadiance+=diffuseColor.rgb*(kG1*2.+kG2*.12)*pow(max(dot(normalize(vFogW-cameraPosition),SUND),0.),3.)*.55*vColor.r;' }));
  const bark = [0x4b3a30, 0x7a4a33].map(c => patch(new T.MeshStandardMaterial({ color: c, roughness: 1 }), { key: 'bark', v: sway, c: 'float bk=fb(vec2(atan(vFogW.x,vFogW.z)*40.+vFogW.x*9.,vFogW.y*1.1));diffuseColor.rgb*=.45+bk;' }));
  const kinds = KINDS.map(k => { const [g, b] = treeGeo(k); return { ...k, g, b }; });
  // Bake each tree to a flat picture, evenly lit; the sun is added live
  const cw = 256, ch = 512, rt = new T.WebGLRenderTarget(cw * 4, ch, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, type: T.HalfFloatType }), sc = new T.Scene(); sc.add(new T.AmbientLight(0xffffff, Math.PI * .92)); R.setRenderTarget(rt); R.setClearColor(0x556070, 0); R.clear(); R.autoClear = false;
  kinds.forEach((k, i) => { const w = k.r * 1.25, cam = new T.OrthographicCamera(-w, w, k.h * 1.03, 0, -40, 40), a = new T.Mesh(k.g, new T.MeshLambertMaterial({ map: tex[k.pine ? 1 : 0], alphaTest: .4, side: T.DoubleSide, vertexColors: true, fog: false })), b = new T.Mesh(k.b, new T.MeshLambertMaterial({ color: k.pine ? 0x7a4a33 : 0x4b3a30, fog: false })); sc.add(a, b); rt.viewport.set(i * cw, 0, cw, ch); rt.scissor.set(i * cw, 0, cw, ch); rt.scissorTest = true; R.setRenderTarget(rt); R.render(sc, cam); sc.remove(a, b); }); R.autoClear = true; rt.scissorTest = false; rt.viewport.set(0, 0, cw * 4, ch); R.setRenderTarget(null);
  return TREES.kit = { kinds, leaf, bark, rt };
}
function makeForest(R, scene, plan, lit) {
  const { kinds, leaf, bark, rt } = treeKit(R), all = plan.map(([x, z, y, k, sc], i) => ({ x, z, y: y - .3, k, sc, sy: sc * (.9 + srnd() * .25), a: srnd() * 6.28, id: i }));
  // Far pictures: one quad each, turned to the camera in the shader and rounded so the sun wraps around
  const eye = { value: new T.Vector3() }, near = { value: 120 }, q = new T.InstancedBufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); q.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); q.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); q.setIndex([0, 1, 2, 0, 2, 3]);
  const A = new Float32Array(all.length * 4), B = new Float32Array(all.length * 3); all.forEach((t, i) => { A.set([t.x, t.y, t.z, t.k], i * 4); B.set([kinds[t.k].r * 1.25 * t.sc, kinds[t.k].h * 1.03 * t.sy, t.id % 7 / 7], i * 3); }); q.setAttribute('iA', new T.InstancedBufferAttribute(A, 4)); q.setAttribute('iB', new T.InstancedBufferAttribute(B, 3)); q.instanceCount = all.length;
  const fm = patch(new T.MeshStandardMaterial({ map: rt.texture, alphaTest: .3, alphaToCoverage: true, roughness: 1, envMapIntensity: .9 }), { key: 'imp', uniforms: { uE: eye, uN: near }, vp: 'attribute vec4 iA;attribute vec3 iB;uniform vec3 uE;uniform float uN;varying vec3 vRt;varying float vUx,vHt;',
    v: 'vec3 tc=cameraPosition-iA.xyz;tc.y=0.;float dl=length(tc);tc/=dl;vec3 rr=vec3(tc.z,0.,-tc.x);float hide=step(uN,distance(uE.xz,iA.xz));transformed=iA.xyz+(rr*position.x*iB.x+vec3(0.,position.y*iB.y,0.))*hide;vUx=position.x;vRt=rr;vHt=position.y;vMapUv=vec2((iA.w+.004+uv.x*.992)*.25,uv.y);',
    fp: 'varying vec3 vRt;varying float vUx,vHt;', c: 'diffuseColor.a=clamp((diffuseColor.a-.38)/max(fwidth(diffuseColor.a),.02)+.5,0.,1.);', n: '{vec3 tc=cross(vRt,vec3(0.,1.,0.));normal=normalize((viewMatrix*vec4(vRt*vUx*1.25+tc*.55+vec3(0.,.55,0.),0.)).xyz);}', e: 'totalEmissiveRadiance+=diffuseColor.rgb*(kG1*2.+kG2*.12)*pow(max(dot(normalize(vFogW-cameraPosition),SUND),0.),3.)*.4;' });
  const far = new T.Mesh(q, fm); far.frustumCulled = false; scene.add(far);
  const MAX = 420, ims = kinds.map(k => [[k.g, leaf[k.pine ? 1 : 0]], [k.b, bark[k.pine ? 1 : 0]]].map(([g, m]) => { const im = new T.InstancedMesh(g, m, MAX); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.count = 0; if (g === k.g) im.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: m.map, alphaTest: .42, side: T.DoubleSide }); scene.add(im); return im; }));
  const m4 = new T.Matrix4(), qq = new T.Quaternion(), v = new T.Vector3(), sv = new T.Vector3(), ax = new T.Vector3(0, 1, 0); let lx = 1e9, lz = 1e9;
  return (p, r, force) => { eye.value.copy(p); near.value = r - 5; if (!force && Math.hypot(p.x - lx, p.z - lz) < 5) return; lx = p.x; lz = p.z; const n = [0, 0, 0, 0], r2 = (r + 6) ** 2; for (const t of all) { const dx = t.x - p.x, dz = t.z - p.z; if (dx * dx + dz * dz > r2 || n[t.k] >= MAX) continue; m4.compose(v.set(t.x, t.y, t.z), qq.setFromAxisAngle(ax, t.a), sv.set(t.sc, t.sy, t.sc)); ims[t.k][0].setMatrixAt(n[t.k], m4); ims[t.k][1].setMatrixAt(n[t.k]++, m4); } ims.forEach((a, k) => a.forEach(im => { im.count = n[k]; im.instanceMatrix.needsUpdate = true; })); };
}
