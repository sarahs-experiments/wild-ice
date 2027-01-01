// Picture finishing: HDR frame, wide soft bloom, sun shafts, film curve and grade.
'use strict';
function makePost(R) {
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new T.Mesh(new T.PlaneGeometry(2, 2)), sc = new T.Scene(); sc.add(q); q.frustumCulled = false;
  const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', M = (f, u) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 v;' + f, uniforms: u, depthTest: false, depthWrite: false, fog: false });
  const down = M('uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c0=texture2D(t,v).rgb;vec3 c=c0*4.;c+=texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+vec2(p.x,-p.y)).rgb+texture2D(t,v+vec2(-p.x,p.y)).rgb;c/=8.;if(!(c.r+c.g+c.b<1e5))c=vec3(0.);c=clamp(c,vec3(0.),vec3(30.));if(k>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(k,k*2.2,l);}gl_FragColor=vec4(c,1.);}', { t: { value: null }, p: { value: new T.Vector2() }, k: { value: 0 } });
  const up = M('uniform sampler2D t,b;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=texture2D(t,v+p*vec2(i,j)).rgb*(i==0?2.:1.)*(j==0?2.:1.);gl_FragColor=vec4(c/16.*.9+texture2D(b,v).rgb,1.);}', { t: { value: null }, b: { value: null }, p: { value: new T.Vector2() } });
  const fin = M(`uniform sampler2D t,b;uniform vec2 sun,px;uniform float sk,tm,sp,asp,fade,sh,ex;uniform vec3 shc,gl,gh;
    vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(o*x,0.,1.);}
    void main(){vec2 c=v-.5;vec3 col=texture2D(t,v).rgb;if(!(col.r+col.g+col.b<1e5))col=(texture2D(t,v+vec2(px.x*2.,0.)).rgb);if(!(col.r+col.g+col.b<1e5))col=vec3(0.);col=max(col,vec3(0.));
      if(sp>.01){vec3 s=col;for(int i=1;i<7;i++)s+=texture2D(t,v-c*float(i)*.0042*sp*smoothstep(.12,.6,length(c))).rgb;col=s/7.;}
      if(sh>0.){vec3 n=texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb;col=max(col+clamp((col-n*.25)*sh,-.12,.12),0.);}
      if(!(col.r+col.g+col.b<1e5))col=vec3(0.);vec3 bl=texture2D(b,v).rgb;col+=bl*.052;
      if(sk>.01){vec2 d=(sun-v)/18.;vec2 u=v;vec3 g=vec3(0.);float w=1.;for(int i=0;i<18;i++){u+=d;vec3 q=texture2D(b,u).rgb;g+=max(q-1.2,0.)*w;w*=.93;}col+=min(g*.0050,vec3(.5))*sk*shc;}
      float r=dot(c*vec2(1.,.82),c*vec2(1.,.82));col*=1.-r*.62;col=aces(col*ex);
      col=pow(col,vec3(1./2.2));float l=dot(col,vec3(.3,.59,.11));col=mix(vec3(l),col,1.06);col=mix(col,col*gl,(1.-l)*.6);col=mix(col,col*gh,l);
      float n=fract(sin(dot(gl_FragCoord.xy+tm,vec2(12.9898,78.233)))*43758.5453);col+=(n-.5)*.017;gl_FragColor=vec4(col*fade,1.);}`,
    { t: { value: null }, b: { value: null }, sun: { value: new T.Vector2() }, px: { value: new T.Vector2() }, sk: { value: 0 }, tm: { value: 0 }, sp: { value: 0 }, asp: { value: 1 }, fade: { value: 1 }, sh: { value: .35 }, ex: { value: .74 }, shc: { value: vec(1, .72, .45) }, gl: { value: vec(.95, .98, 1.09) }, gh: { value: vec(1.035, 1, .955) } });
  let A, D = [], Up = [], N = 6; const opt = { type: T.HalfFloatType, depthBuffer: false }, sv = new T.Vector3(), cd = new T.Vector3();
  const pass = (m, dst) => { q.material = m; R.setRenderTarget(dst); R.render(sc, cam); };
  return {
    fin, size(w, h, samples) { [A, ...D, ...Up].forEach(t => t && t.dispose()); A = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples }); D = []; Up = []; let x = w, y = h; for (let i = 0; i < N; i++) { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); D.push(new T.WebGLRenderTarget(x, y, opt)); if (i < N - 1) Up.push(new T.WebGLRenderTarget(x, y, opt)); } fin.uniforms.px.value.set(1 / w, 1 / h); },
    render(scene, camera, speed, shafts = 1) {
      R.setRenderTarget(A); R.render(scene, camera); let src = A; for (let i = 0; i < N; i++) { down.uniforms.t.value = src.texture; down.uniforms.p.value.set(1 / src.width, 1 / src.height); down.uniforms.k.value = i ? 0 : .9; pass(down, D[i]); src = D[i]; }
      for (let i = N - 2; i >= 0; i--) { up.uniforms.t.value = src.texture; up.uniforms.b.value = D[i].texture; up.uniforms.p.value.set(1 / src.width, 1 / src.height); pass(up, Up[i]); src = Up[i]; }
      sv.copy(camera.position).addScaledVector(SUN, 1000).project(camera); camera.getWorldDirection(cd); const f = cd.dot(SUN), u = fin.uniforms; u.sun.value.set(sv.x * .5 + .5, sv.y * .5 + .5); const off = Math.max(Math.abs(sv.x), Math.abs(sv.y)); u.sk.value = f > 0 ? clamp(1.7 - off, 0, 1) * shafts : 0; u.t.value = A.texture; u.b.value = Up[0].texture; u.tm.value = (performance.now() * .06) % 97; u.sp.value = speed; pass(fin, null);
    }
  };
}
