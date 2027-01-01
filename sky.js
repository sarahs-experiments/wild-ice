// The three places and their light, the sky dome (clouds, sun or moon, stars, aurora), and the lights that match.
'use strict';
const dirOf = (az, el) => vec(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
// Sky colours are linear light. a: away from the sun, b: toward it. Z zenith, M middle, H horizon, L just below it.
const PLACES = [
  { id: 'tarn', name: 'Granite Tarn', note: 'Black ice in a granite bowl, last light on the peaks', sun: dirOf(.35, .15),
    sky: { kZa: [.055, .12, .34], kZb: [.08, .17, .42], kMa: [.42, .34, .62], kMb: [.62, .50, .60], kHa: [.95, .48, .58], kHb: [1.7, .82, .36], kLa: [.40, .34, .60], kLb: [1.3, .62, .34], kG1: [.55, .22, .07], kG2: [1.4, .72, .28], kFa: [.46, .52, .80], kFb: [.72, .62, .62] },
    light: [[1, .58, .30], 5.6], hemi: [[.42, .46, .95], [.42, .38, .58], .55], disc: [70, 40, 17], cloud: [[1.25, .52, .50], [2.4, 1.15, .50], [.46, .36, .58]], cl: 1, stars: 0, aur: 0, fog: .00006, shafts: .28, ex: .78, gl: [.95, .97, 1.10], gh: [1.04, 1, .95],
    ice: { deep: [.0045, .013, .021], glow: [.012, .040, .055], crack: [.60, .68, .86], frost: [.80, .84, .93], amt: .0 }, rock: [[.075, .068, .078], [.40, .345, .315]], tree: .9, bpm: 126 },
  { id: 'lantern', name: 'Lantern Lake', note: 'Moonlight, aurora and a warm cabin on the shore', sun: dirOf(-.55, .52),
    sky: { kZa: [.006, .012, .036], kZb: [.010, .020, .055], kMa: [.014, .030, .070], kMb: [.026, .052, .105], kHa: [.030, .058, .105], kHb: [.050, .085, .140], kLa: [.020, .036, .070], kLb: [.030, .055, .095], kG1: [.020, .032, .052], kG2: [.10, .14, .20], kFa: [.72, .80, .92], kFb: [.92, .98, 1.05] },
    light: [[.62, .76, 1], 2.1], hemi: [[.30, .52, .78], [.16, .20, .34], .7], disc: [7, 7.6, 8.6], cloud: [[.030, .045, .080], [.10, .13, .18], [.012, .020, .040]], cl: .45, stars: 1, aur: 1, fog: .00030, shafts: 0, ex: 1.25, gl: [.90, .98, 1.14], gh: [1.03, 1, .95],
    ice: { deep: [.0014, .0050, .0092], glow: [.003, .014, .022], crack: [.16, .24, .34], frost: [.70, .80, .95], amt: -.02 }, rock: [[.05, .052, .064], [.24, .24, .26]], tree: 1, bpm: 92 },
  { id: 'glacier', name: 'Glacier Lagoon', note: 'Blue ice walls and frozen icebergs at dawn', sun: dirOf(-.42, .20),
    sky: { kZa: [.16, .30, .62], kZb: [.22, .38, .68], kMa: [.50, .60, .90], kMb: [.78, .74, .86], kHa: [.98, .74, .90], kHb: [1.65, 1.08, .86], kLa: [.60, .66, .92], kLb: [1.2, .86, .80], kG1: [.42, .24, .16], kG2: [1.2, .80, .52], kFa: [.62, .74, .96], kFb: [.80, .78, .82] },
    light: [[1, .74, .56], 4.9], hemi: [[.50, .68, 1], [.46, .58, .78], .75], disc: [66, 48, 32], cloud: [[1.15, .72, .80], [2.0, 1.30, 1.0], [.60, .62, .86]], cl: .8, stars: 0, aur: 0, fog: .00008, shafts: .2, ex: .70, gl: [.94, 1, 1.09], gh: [1.03, 1, .97],
    ice: { deep: [.008, .050, .080], glow: [.030, .150, .215], crack: [.82, .92, 1.05], frost: [.84, .91, .98], amt: .06 }, rock: [[.040, .046, .058], [.19, .19, .21]], tree: 0, bpm: 112 },
  { id: 'saltlake', name: 'Salt Lake 2002', note: 'Salt Lake Ice Center, a steep full house under the flags', indoor: 1, sun: dirOf(.5, 1.12),
    sky: { kZa: [1.5, 1.5, 1.5], kZb: [1.5, 1.5, 1.5], kMa: [.26, .28, .34], kMb: [.26, .28, .34], kHa: [.05, .07, .13], kHb: [.05, .07, .13], kLa: [.03, .035, .05], kLb: [.03, .035, .05], kG1: [.10, .10, .10], kG2: [.9, .9, .9], kFa: [.8, .85, .95], kFb: [.9, .92, .95] },
    light: [[1, .97, .93], 3.3], hemi: [[.86, .92, 1], [.70, .78, .90], .95], disc: [6, 6, 6], cloud: [[.1, .1, .1], [.1, .1, .1], [.1, .1, .1]], cl: 0, stars: 0, aur: 0, fog: .00002, shafts: 0, ex: .92, gl: [.96, .98, 1.06], gh: [1.02, 1, .98], line: [1.0, 1.05, 1.12],
    ice: { deep: [.30, .36, .42], glow: [.34, .40, .46], crack: [.2, .25, .3], frost: [.78, .84, .90], amt: 0 }, rock: [[.1, .1, .1], [.2, .2, .2]], tree: 0, bpm: 120 },
  { id: 'milano', name: 'Milano 2026', note: 'Milano Ice Skating Arena, sky blue, yellow and green', indoor: 1, sun: dirOf(-.6, 1.08),
    sky: { kZa: [1.6, 1.65, 1.7], kZb: [1.6, 1.65, 1.7], kMa: [.26, .32, .36], kMb: [.26, .32, .36], kHa: [.06, .12, .17], kHb: [.06, .12, .17], kLa: [.03, .035, .05], kLb: [.03, .035, .05], kG1: [.10, .10, .10], kG2: [.9, .9, .9], kFa: [.8, .85, .95], kFb: [.9, .92, .95] },
    light: [[.97, .99, 1], 3.4], hemi: [[.86, .92, 1], [.70, .78, .90], .95], disc: [6, 6, 6], cloud: [[.1, .1, .1], [.1, .1, .1], [.1, .1, .1]], cl: 0, stars: 0, aur: 0, fog: .00002, shafts: 0, ex: .92, gl: [.96, .98, 1.06], gh: [1.02, 1, .98], line: [1.0, 1.05, 1.12],
    ice: { deep: [.30, .36, .42], glow: [.34, .40, .46], crack: [.2, .25, .3], frost: [.78, .84, .90], amt: 0 }, rock: [[.1, .1, .1], [.2, .2, .2]], tree: 0, bpm: 126 },
  { id: 'placid80', name: 'Lake Placid 1980', note: 'The Olympic Center, small, warm and close', indoor: 1, sun: dirOf(.4, 1.15),
    sky: { kZa: [1.35, 1.2, 1.0], kZb: [1.35, 1.2, 1.0], kMa: [.26, .22, .18], kMb: [.26, .22, .18], kHa: [.08, .05, .05], kHb: [.08, .05, .05], kLa: [.03, .035, .05], kLb: [.03, .035, .05], kG1: [.10, .10, .10], kG2: [.9, .9, .9], kFa: [.8, .85, .95], kFb: [.9, .92, .95] },
    light: [[1, .90, .76], 3.0], hemi: [[.86, .92, 1], [.70, .78, .90], .95], disc: [6, 6, 6], cloud: [[.1, .1, .1], [.1, .1, .1], [.1, .1, .1]], cl: 0, stars: 0, aur: 0, fog: .00002, shafts: 0, ex: .92, gl: [.96, .98, 1.06], gh: [1.02, 1, .98], line: [1.0, 1.05, 1.12],
    ice: { deep: [.30, .36, .42], glow: [.34, .40, .46], crack: [.2, .25, .3], frost: [.78, .84, .90], amt: 0 }, rock: [[.1, .1, .1], [.2, .2, .2]], tree: 0, bpm: 104 },
];
function makeSky(R, scene) {
  const su = { uT: U.time, uSun: { value: 1 }, uD: { value: vec() }, uC1: { value: vec() }, uC2: { value: vec() }, uC3: { value: vec() }, uX: { value: vec() } };
  const mat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: su, vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: 'varying vec3 vD;uniform float uT,uSun;uniform vec3 uD,uC1,uC2,uC3,uX;' + GLSL_NOISE + GLSL_SKY + `
    float ray(vec2 p,float t){float w=fb(vec2(p.x*1.3+t*.05,p.y*.5+2.))*2.2;float r=vn(vec2((p.x+w)*7.,t*.12))*.6+vn(vec2((p.x+w)*21.+t*.2,3.))*.4;return r;}
    vec3 aurora(vec3 d){if(d.y<.03)return vec3(0.);vec3 a=vec3(0.);float n=h21(d.xz*517.)*.5;for(int i=0;i<14;i++){float h=.62+(float(i)+n)*.055;vec2 p=d.xz/(d.y+.12)*h;float band=p.y*.55+.95+.42*sin(p.x*.9+uT*.05)+.5*(fb(p*.45+uT*.012)-.5);float c=exp(-band*band*34.);float b2=p.y*.5+1.65+.4*sin(p.x*.6-uT*.04+2.);c+=.55*exp(-b2*b2*22.);float f=float(i)/14.;vec3 col=mix(vec3(.10,1.,.46),vec3(.42,.16,.85),smoothstep(.25,1.,f));a+=col*c*(.35+ray(p,uT))*exp(-f*2.4);}return a*.085*smoothstep(.04,.22,d.y);}
    void main(){vec3 d=normalize(vD);vec3 c=skyBase(d);float m=max(dot(d,SUND),0.);
      if(uX.y>.5){vec3 q=d*170.;vec3 id=floor(q);float h=h31(id);vec3 o=fract(q)-.5;float tw=.7+.3*sin(uT*(1.+h*4.)+h*60.);c+=smoothstep(.985,1.,h)*smoothstep(.34,.0,length(o))*vec3(.85,.92,1.1)*1.6*tw*smoothstep(.0,.25,d.y);float mw=exp(-pow(dot(d,normalize(vec3(.7,.35,.45)))*3.4,2.));c+=mw*vec3(.020,.024,.040)*fb(d.xz*6.+d.y*4.)*1.8*smoothstep(0.,.3,d.y);}
      if(uX.z>.0)c+=aurora(d)*uX.z;
      if(d.y>.01){vec2 p=d.xz/(d.y+.16);vec2 w=vec2(fb(p*1.1+3.),fb(p*1.1+9.));float a=fb(vec2(p.x*.9+p.y*.5,p.y*2.6-p.x*1.0)*1.25+w*1.7+uT*.002);float b=fb(p*3.6+w*3.+uT*.004);
        float cl=smoothstep(.47,.83,a*.8+b*.3)*smoothstep(.015,.16,d.y)*uX.x;c=mix(c,mix(uC3,mix(uC1,uC2,pow(m,2.5)),.45+.75*b),cl*.72);
        float bank=smoothstep(.50,.72,fb(vec2(d.x*4.1+d.z*2.7,d.y*22.)+4.)+.05)*smoothstep(.02,.06,d.y)*smoothstep(.2,.09,d.y)*uX.x;c=mix(c,mix(uC1*.62,uC2*.8,pow(m,2.)),bank*.55);}
      if(uX.y>.5){float r=acos(clamp(dot(d,SUND),-1.,1.))/.020;if(r<1.){vec3 t=normalize(cross(SUND,vec3(0.,1.,0.))),b=cross(t,SUND);vec2 q=vec2(dot(d,t),dot(d,b))/.020;float mr=fb(q*2.1+5.);c=mix(c,uD*uSun*(.42+.75*smoothstep(.3,.6,mr))*(1.-.25*r*r),smoothstep(1.,.94,r));}c+=uSun*vec3(.30,.38,.50)*pow(m,900.)*.9;}
      else c+=uSun*(uD*smoothstep(.99985,.99994,m)+uD*.075*pow(m,1400.));gl_FragColor=vec4(c,1.);}` });
  const dome = new T.Mesh(new T.SphereGeometry(1, 48, 32), mat); dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);
  const es = new T.Scene(), em = mat.clone(); em.uniforms = { ...su, uSun: { value: 0 } }; const ed = new T.Mesh(dome.geometry, em); es.add(ed); const fl = new T.Mesh(new T.CircleGeometry(30, 32).rotateX(-Math.PI / 2).translate(0, -1.2, 0), new T.MeshBasicMaterial({ color: 0 })); es.add(fl); const pm = new T.PMREMGenerator(R), envs = [];
  const sun = new T.DirectionalLight(0xffffff, 1); sun.castShadow = true; const sc = sun.shadow.camera; sc.near = 1; sc.far = 700; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; scene.add(sun, sun.target);
  const hemi = new T.HemisphereLight(); scene.add(hemi); scene.fog = new T.FogExp2(0xffffff, .0001);
  const rt3 = vec(), up3 = vec(), c = vec();
  return { sun, dome, hemi,
    set(i) { const p = PLACES[i]; SUN.copy(p.sun).normalize(); for (const k in p.sky) SKYU[k].value.set(...p.sky[k]); su.uD.value.set(...p.disc); su.uC1.value.set(...p.cloud[0]); su.uC2.value.set(...p.cloud[1]); su.uC3.value.set(...p.cloud[2]); su.uX.value.set(p.cl, p.stars, p.aur); sun.color.setRGB(...p.light[0]); sun.intensity = p.light[1]; hemi.color.setRGB(...p.hemi[0]); hemi.groundColor.setRGB(...p.hemi[1]); hemi.intensity = p.hemi[2]; scene.fog.density = p.fog; SKYU.kDim.value = i === 1 ? .095 : p.indoor ? .05 : 0; fl.material.color.setRGB(...p.sky.kMa.map((v, k) => v * .55 + p.ice.glow[k])); scene.environment = (envs[i] ||= pm.fromScene(es, .02, .1, 100).texture); rt3.crossVectors(vec(0, 1, 0), SUN).normalize(); up3.crossVectors(SUN, rt3).normalize(); },
    // Keep the shadow window on her and snapped to whole texels, so edges do not crawl
    aim(p, half) { sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half; sc.updateProjectionMatrix(); const px = half * 2 / sun.shadow.mapSize.x, a = Math.round(p.dot(rt3) / px) * px, b = Math.round(p.dot(up3) / px) * px, d = p.dot(SUN); c.set(0, 0, 0).addScaledVector(rt3, a).addScaledVector(up3, b).addScaledVector(SUN, d); sun.target.position.copy(c); sun.position.copy(c).addScaledVector(SUN, 300); sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); } };
}
