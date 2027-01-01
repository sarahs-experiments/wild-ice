// Remembers a whole skate, so it can be played back, filmed in any shape, and drawn as a picture.
'use strict';
const STS = ['ice', 'step', 'air', 'spin', 'glide', 'fall'], GKS = Object.keys(GLIDES), GLIDE_NAMES = new Set(Object.values(GLIDES).map(g => g[0]).concat(SPIRALS.map(g => g[1])));
class Tape {
  constructor(P) { this.P = P; this.N = 3 + 4 + 4 + 1 + 3 + BT.length * 4 + 9 + 3 + 11 + 6; this.clear(); this.bv = V(); this.q = new T.Quaternion(); this.q2 = new T.Quaternion(); }
  clear() { this.f = []; this.t = []; this.ev = []; this.now = 0; }
  get length() { return this.t.length ? this.t[this.t.length - 1] : 0; }
  mark(k, a, b, p) { this.ev.push({ t: this.now, k, a, b, p }); }
  add(dt) { // at most sixty frames a second
    this.now += dt; if (this.t.length && this.now - this.length < 1 / 62) return; const P = this.P, S = P.sk, a = new Float32Array(this.N); let i = 0; const v3 = v => { a[i++] = v.x; a[i++] = v.y; a[i++] = v.z; }, q4 = q => { a[i++] = q.x; a[i++] = q.y; a[i++] = q.z; a[i++] = q.w; };
    v3(S.root.position); q4(S.root.quaternion); q4(S.spin.quaternion); a[i++] = S.spin.position.y; v3(S.b.hips.position); for (const n of BT) q4(S.b[n].quaternion); for (const k of [0, 1]) { v3(S.sh[k]); a[i++] = S.st2[k]; } a[i++] = S.arch || 0; v3(P.vel);
    for (const x of [P.h, P.spd, P.lean, STS.indexOf(P.st), GKS.indexOf(P.gk), P.shake, S.whirl || 0, P.slip, P.landT, P.stT, P.special]) a[i++] = x;
    for (const n of ['L', 'R']) { P.blade(n, this.bv); const on = P.st !== 'air' && P.st !== 'fall' && this.bv.y < .055; a[i++] = this.bv.x; a[i++] = this.bv.z; a[i++] = on ? 1 + Math.abs(P.lean) * 1.2 + P.slip * 2.5 : 0; } this.f.push(a); this.t.push(this.now);
  }
  find(t) { let lo = 0, hi = this.t.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; this.t[m] <= t ? lo = m : hi = m; } return lo; }
  // Put her exactly where she was at time t
  show(t, dt, snap) {
    const k = this.find(t), A = this.f[k], B = this.f[Math.min(k + 1, this.f.length - 1)], t0 = this.t[k], t1 = this.t[Math.min(k + 1, this.t.length - 1)], u = t1 > t0 ? clamp((t - t0) / (t1 - t0), 0, 1) : 0, P = this.P, S = P.sk; let i = 0;
    const v3 = v => { v.set(lerp(A[i], B[i], u), lerp(A[i + 1], B[i + 1], u), lerp(A[i + 2], B[i + 2], u)); i += 3; }, q4 = q => { q.set(A[i], A[i + 1], A[i + 2], A[i + 3]); this.q2.set(B[i], B[i + 1], B[i + 2], B[i + 3]); q.slerp(this.q2, u); i += 4; };
    v3(S.root.position); q4(S.root.quaternion); q4(S.spin.quaternion); S.spin.position.y = lerp(A[i], B[i], u); i++; v3(S.b.hips.position); for (const n of BT) q4(S.b[n].quaternion); for (const k of [0, 1]) { const n = 'LR'[k], A = S.b['arm' + n], F = S.b['fore' + n], H = S.b['hand' + n]; v3(A.position); const K = lerp(this.f[this.find(t)][i], B[i], u); i++; F.position.copy(F.rest).sub(A.rest).multiplyScalar(K); H.position.copy(H.rest).sub(F.rest).multiplyScalar(K); } S.arch = B[i++]; S.flex(); v3(P.vel); P.pos.copy(S.root.position);
    P.h = A[i++]; P.spd = A[i++]; P.lean = A[i++]; P.st = STS[A[i++]]; P.gk = GKS[A[i++]]; P.shake = A[i++]; S.whirl = A[i++]; P.slip = A[i++]; P.landT = A[i++]; P.stT = A[i++]; P.special = A[i++]; S.root.updateMatrixWorld(true); S.soft(dt, P.vel, snap); return k;
  }
  // Redraw the lines on the ice from frame a to frame b
  cut(ice, a, b) { const o = this.N - 6; for (let k = Math.max(0, a); k <= b && k < this.f.length; k++) { const f = this.f[k]; for (const s of [0, 1]) { const j = o + s * 3; f[j + 2] ? ice.cut(s, f[j], f[j + 1], f[j + 2], this.st(k) === 'spin' ? .02 : .12) : ice.lift(s); } } }
  // ---- The editor: finds what was worth watching and cuts it to length ----
  st(k) { return STS[this.f[clamp(k, 0, this.f.length - 1)][this.N - 17 + 3]]; }
  span(t, want) { // the unbroken stretch of one state around time t
    let k = this.find(t); if (this.st(k) !== want) { if (this.st(k - 2) === want) k -= 2; else if (this.st(k + 3) === want) k += 3; else return null; } let a = k, b = k; while (a > 0 && this.st(a - 1) === want) a--; while (b < this.f.length - 1 && this.st(b + 1) === want) b++; return [this.t[a], this.t[b]]; }
  moments() {
    const M = [], L = this.length, tr = this.ev.filter(e => e.k === 'trick' && e.p), spice = n => (/Quad|Quint/.test(n) ? 1.6 : /Triple/.test(n) ? 1.3 : 1) * (/Rippon|Tano/.test(n) ? 1.25 : 1) * (/Backflip/.test(n) ? 1.7 : /Butterfly|Flying/.test(n) ? 1.4 : /Biellmann|Needle|High spiral|Leg-hold|Basket|overhead|Pancake|Haircutter|switch|Cantilever|Knee|Hydro/i.test(n) ? 1.25 : 1), seen = new Set();
    const falls = []; for (let k = 1; k < this.f.length; k++) if (this.st(k) === 'fall' && this.st(k - 1) !== 'fall') falls.push(this.t[k]); const safe = (a, b) => { for (const f of falls) if (f > a && f < b + .1) b = f - .12; return b; };
    for (const e of tr) {
      const n = e.a; if (/^Combination|^Over the/.test(n)) continue; const kind = /spin$/i.test(n) ? 'spin' : GLIDE_NAMES.has(n) ? 'glide' : n === 'Twizzle' || STEPS.includes(n) ? 'step' : 'jump'; if (kind === 'step') continue;
      if (kind === 'jump') { const s = this.span(e.t, 'air'); if (!s) continue; const over = tr.some(q => /^Over/.test(q.a) && Math.abs(q.t - e.t) < .1); M.push({ kind, name: n, t0: s[0] - .5, t1: safe(s[1], e.t + .7), air: [s[0] + .08, e.t - .06], w: Math.pow(e.p, .6) * spice(n) * (over ? 1.25 : 1), key: n.split(' ').pop() }); continue; }
      const s = this.span(e.t + .06, kind); if (!s || seen.has(kind + s[0])) continue; seen.add(kind + s[0]); const inn = tr.filter(q => q.t >= s[0] - .1 && q.t <= s[1] && !/^Combination/.test(q.a)), worth = (x, y) => inn.reduce((v, q) => v + (q.t >= x - .05 && q.t <= y - .7 ? Math.pow(q.p * 2.2, .6) * spice(q.a) : 0), 0);
      let t0 = s[0] - .35, t1 = safe(s[0], s[1] + .45); const cap = kind === 'spin' ? 3.6 : 2.9; if (t1 - t0 > cap) { let bw = -1, bs = t0; for (const q of [s[0], ...inn.map(i => i.t)]) { const x = Math.min(q - .35, t1 - cap), v = worth(x, x + cap); if (v > bw) { bw = v; bs = x; } } t0 = bs; t1 = bs + cap; } if (t1 - t0 < 1.1) continue; const w = worth(t0, t1) * (kind === 'glide' ? .85 : .9); if (w > 0) M.push({ kind, name: n, t0, t1, w, key: kind + inn.length });
    }
    M.sort((x, y) => x.t0 - y.t0); // jumps in combination belong in one clip
    for (let i = 0; i < M.length - 1; i++) { const x = M[i], y = M[i + 1]; if (x.kind === 'jump' && y.kind === 'jump' && y.t0 - x.t1 < .5 && y.t1 - x.t0 <= 4.6) { const top = y.w > x.w ? y : x; M.splice(i, 2, { kind: 'jump', name: top.name, t0: x.t0, t1: y.t1, air: top.air, w: (x.w + y.w) * 1.1, key: 'combo' }); i--; } } return M.map(m => ({ ...m, t0: Math.max(0, m.t0), t1: Math.min(L, m.t1) }));
  }
  // Clips of two to six seconds that add up to the total
  reel(total = 14.8) {
    const LO = 2, HI = 6, L = this.length; if (L < total + .5) return [{ kind: 'all', t0: 0, t1: L, cam: 'chase', w: 1 }]; const C = this.moments(), pick = [], n = {}, dur = c => c.t1 - c.t0 + (c.slow ? c.slow[1] - c.slow[0] : 0), sum = () => pick.reduce((v, c) => v + dur(c), 0), room = () => total - sum() - Math.max(0, 3 - pick.length) * 2.4, hit = (a, b, me) => pick.some(c => c !== me && a < c.t1 + .05 && b > c.t0 - .05);
    const widen = c => { let need = LO - dur(c); if (need > 0) { const a = Math.min(need * .5, c.t0); c.t0 -= a; c.t1 = Math.min(L, c.t1 + need - a); c.t0 = Math.max(0, Math.min(c.t0, c.t1 - LO)); } };
    while (C.length && total - sum() >= LO) { const left = total - sum(); C.sort((x, y) => y.w * Math.pow(.62, n[y.kind] || 0) * Math.pow(.45, n[y.key] || 0) - x.w * Math.pow(.62, n[x.kind] || 0) * Math.pow(.45, n[x.key] || 0)); const c = { ...C.shift() }; if (c.kind === 'jump' && !pick.length && !/Backflip/.test(c.name) && c.air[1] - c.air[0] > .3) c.slow = c.air; /* the best jump plays at half speed while she is up */ widen(c); if (c.slow && dur(c) > Math.max(3.4, room())) delete c.slow; widen(c); if (dur(c) > Math.min(HI, left)) { if (c.kind === 'jump') { if (left < LO + .4 || dur(c) - left > .7) continue; c.t0 += dur(c) - Math.min(HI, left); } else c.t1 = c.t0 + Math.min(HI, left); } if (hit(c.t0, c.t1)) continue; pick.push(c); n[c.kind] = (n[c.kind] || 0) + 1; n[c.key] = (n[c.key] || 0) + 1; }
    // Not enough moves: fill with her fastest, deepest curves
    const O = this.N - 17; if (pick.length < 4) for (let guard = 0; total - sum() >= LO && guard < 6; guard++) { const len = Math.min(3.4, total - sum() - (total - sum() - 3.4 < LO && total - sum() > 3.4 ? LO : 0), total - sum()), want = Math.max(LO, len); let b = null, bw = -1; for (let t = .4; t + want < L; t += .35) { if (hit(t, t + want)) continue; let v = 0; for (let q = 0; q < 8; q++) { const k = this.find(t + want * q / 8), f = this.f[k]; v += f[O + 1] * (1 + Math.abs(f[O + 2]) * 1.6) * (this.st(k) === 'fall' ? -3 : 1); } if (v > bw) { bw = v; b = t; } } if (b === null) break; pick.push({ kind: 'speed', name: '', t0: b, t1: b + want, w: .1 }); }
    // Spend what is left by letting clips breathe
    for (let pass = 0; pass < 2; pass++) for (const c of [...pick].sort((x, y) => y.w - x.w)) { let r = total - sum(); if (r < .02) break; for (const side of pass ? [0, 1] : [1, 0]) { r = Math.min(total - sum(), HI - dur(c)); if (r < .02) break; let g = r; const falls = t => this.st(this.find(t)) === 'fall'; while (g > .05 && (side ? c.t1 + g > L || hit(c.t1, c.t1 + g, c) || falls(c.t1 + g) : c.t0 - g < 0 || hit(c.t0 - g, c.t0, c) || falls(c.t0 - g))) g -= .1; if (g > .02) side ? c.t1 += g : c.t0 -= g; } }
    // Open on something strong, run the middle in order, finish on the biggest
    pick.sort((x, y) => y.w - x.w); const last = pick.shift(), first = pick.shift(), mid = pick.sort((x, y) => x.t0 - y.t0), out = [first, ...mid, last].filter(Boolean); let j = 0; out.forEach(c => { c.cam = c.kind === 'spin' ? 'orbit' : c.kind === 'glide' ? 'front' : c.kind === 'speed' ? 'low' : ['side', 'front', 'sideB'][j++ % 3]; c.dur = dur(c); }); return out;
  }
}
const VIDEO = { type() { if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return null; return ['video/mp4;codecs=avc1.64002A,mp4a.40.2', 'video/mp4;codecs=avc1.4D002A,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1.64002A,opus', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) || null; } };
