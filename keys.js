// Keyframed moves. Each is a list of whole-body drawings at set times; she passes through every one in a single smooth curve.
// world.r / world.l pin a hand to a spot on the ice, measured from the middle of her skates.
const KEYS = (() => {
  const V = (base, o) => ({ ...base, ...o }), knee = mk({ arch: .020, hip: [.02, .345, -.02], tor: [-1.06, -.50, -.10], twist: -.25, hk: .50, head: [.50, -.12, -.05], sl: [-.03, 0, -.455, 0, .06, 0], fr: [1, 16, 4, .30, 84, 4], hl: [-.290, .640, -.100], hr: [.420, -.300, .200], el: [.6, .1, .5], er: [.3, .2, -1], wr: -.05, rw: 1 });
  const lay = mk({ arch: .034, hip: [.0, .945, -.150], tor: [-1.24, .10, 0], hk: .17, head: [.72, -.06, 0], ...STL, fr: FL(50, 12, .965, 4, 70), hl: [-.170, .440, -.500], hr: [.085, .170, -.235], el: [.7, .05, .4], er: [1, -.55, -.60], wr: .10 });
  // The check-out: rotation is stopped by opening the arms, the free leg sweeps through and back, and she holds the edge, tall and still
  const out = mk({ arch: .016, hip: [.03, .900, .05], tor: [.20, -.12, .02], head: [-.02, -.30, -.04], hl: [-.630, .175, -.060], hr: [.610, .150, -.190], ...STR, fl: FL(64, 14, .995, 46, 30), el: [.1, .1, 1], er: [.1, .1, 1], wr: -.10 });
  return {
    // The first half of an Axel: off the left foot as if climbing a stair, free knee up and through, the other leg long beneath her, arms lifted. Times run from leaving the ice to pulling in
    stepup: { at: [
      [0, mk({ hip: [0, .930, .02], tor: [.12, 0, 0], head: [.02, 0, 0], hl: [-.330, -.060, -.300], hr: [.330, -.060, -.300], fl: FL(6, 2, .97, 40, 8), fr: [1, -22, 4, .78, 38, 10], wr: .2 })],
      [.34, mk({ hip: [0, .965, -.01], tor: [.05, .04, 0], head: [-.04, 0, 0], hl: [-.270, .160, -.440], hr: [.290, .140, -.420], fl: FL(16, 4, .985, 52, 10), fr: [1, -62, 5, .66, 34, 10], wr: .3 })],
      [.74, mk({ arch: .012, hip: [0, .975, -.02], tor: [-.02, .08, 0], head: [-.08, .06, 0], hl: [-.290, .330, -.400], hr: [.310, .310, -.390], fl: FL(25, 6, .995, 60, 14), fr: [1, -74, 5, .62, 30, 10], wr: .34 })],
      [1, mk({ arch: .008, hip: [0, .972, -.01], tor: [-.02, .10, 0], head: [-.03, .14, 0], hl: [-.240, .240, -.400], hr: [.250, .220, -.390], fl: FL(14, 2, .99, 62, 8), fr: [1, -48, 0, .80, 44, 8], wr: .36 })]] },
    checkJ: { at: [
      [0, V(out, { arch: .006, hip: [.02, .850, .05], tor: [.30, .02, 0], head: [.12, -.04, 0], hl: [-.240, .020, -.440], hr: [.220, .030, -.440], fl: FL(6, 10, .90, 40, 20), wr: .25 })],
      [.24, V(out, { arch: .008, hip: [.03, .800, .07], tor: [.34, -.04, 0], head: [.14, -.10, 0], hl: [-.500, .050, -.330], hr: [.470, .050, -.350], fl: FL(28, 16, .93, 42, 26), wr: .16 })],
      [.58, V(out, { hip: [.03, .848, .06], tor: [.26, -.10, .01], head: [.06, -.22, -.02], hl: [-.625, .120, -.140], hr: [.595, .110, -.240], fl: FL(54, 16, .985, 46, 30), wr: .02 })],
      [1.00, out],
      [1.35, V(out, { hip: [.03, .908, .05], tor: [.17, -.13, .03], head: [-.05, -.34, -.05], hl: [-.620, .215, -.040], hr: [.615, .165, -.170], fl: FL(67, 13, .995, 48, 30), wr: -.20 })],
      [1.70, V(out, { hip: [.02, .900, .05], tor: [.18, -.02, .01], head: [.02, -.10, 0], hl: [-.600, .080, -.170], hr: [.600, .070, -.210], fl: FL(40, 12, .97, 44, 24), wr: .08 })]] },
    checkS: { at: [
      [0, V(out, { arch: .004, hip: [.0, .945, .0], tor: [.04, .04, 0], head: [.06, .06, 0], hl: [-.170, .050, -.400], hr: [.170, .050, -.400], fl: FL(-14, 8, .95, 46, 14), el: [1, .2, .3], er: [1, .2, .3], wr: .34 })],
      [.32, V(out, { arch: .008, hip: [.02, .870, .03], tor: [.16, .0, 0], head: [.10, -.04, 0], hl: [-.420, .060, -.380], hr: [.400, .060, -.390], fl: FL(10, 14, .93, 44, 22), el: [.6, .15, .7], er: [.6, .15, .7], wr: .20 })],
      [.70, V(out, { hip: [.03, .860, .05], tor: [.22, -.08, .01], head: [.05, -.20, -.02], hl: [-.620, .110, -.160], hr: [.590, .100, -.260], fl: FL(46, 16, .98, 46, 28), wr: .03 })],
      [1.12, out],
      [1.48, V(out, { hip: [.03, .908, .05], tor: [.17, -.13, .03], head: [-.05, -.34, -.05], hl: [-.600, .260, -.030], hr: [.615, .160, -.170], fl: FL(68, 13, .995, 48, 30), wr: -.22 })],
      [1.85, V(out, { hip: [.02, .900, .05], tor: [.18, -.02, .01], head: [.02, -.10, 0], hl: [-.600, .080, -.170], hr: [.600, .070, -.210], fl: FL(40, 12, .97, 44, 24), wr: .08 })]] },
    // Down onto one knee, a hand to the ice behind, and the other arm swept up to the roof
    knee: { loop: 4, at: [
      [0, mk({ hip: [0, .80, .02], tor: [.20, 0, 0], sl: [0, 0, -.20, 0, .08, 0], fr: [1, 18, 4, .90, 40, 8], hl: [-.540, .060, -.240], hr: [.540, .060, -.240], rw: 0 })],
      [.34, mk({ hip: [.01, .52, -.02], tor: [.12, -.05, 0], sl: [-.01, 0, -.40, 0, .07, 0], fr: [1, 40, 4, .62, 70, 6], hl: [-.280, -.060, -.420], hr: [.420, -.050, -.260], rw: 0 })],
      [.68, mk({ hip: [.02, .38, .0], tor: [-.36, -.22, -.04], twist: -.10, hk: .5, head: [.12, -.25, 0], sl: [-.03, 0, -.45, 0, .06, 0], fr: [1, 20, 4, .36, 82, 4], hl: [-.160, .060, -.480], hr: [.520, -.160, .060], rw: .45 })],
      [1.05, V(knee, { tor: [-.94, -.42, -.08], hl: [-.240, .430, -.430], head: [.36, -.12, 0] })],
      [1.50, knee],
      [2.60, V(knee, { tor: [-1.11, -.56, -.12], hl: [-.400, .590, -.060], head: [.58, -.04, -.08], hip: [.02, .352, -.03] })],
      [3.70, V(knee, { tor: [-1.03, -.46, -.08], hl: [-.220, .620, -.250], head: [.44, -.20, 0] })],
      [4.70, knee]] },
    up: { at: [[0, V(knee, { tor: [-.60, -.30, 0], hl: [-.420, .300, -.300], hr: [.540, -.080, .0], hip: [.02, .40, -.02], rw: .2 })],
      [.24, mk({ hip: [.01, .58, -.04], tor: [.16, -.05, 0], sl: [-.01, 0, -.34, 0, .07, 0], fr: [1, 40, 4, .70, 60, 8], hl: [-.500, -.020, -.300], hr: [.500, -.020, -.300], rw: 0 })],
      [.52, mk({ hip: [0, .86, 0], tor: [.20, 0, 0], sl: [0, 0, -.08, 0, .09, 0], fr: [1, 30, 6, .95, 46, 14], hl: [-.600, .090, -.150], hr: [.600, .090, -.150], rw: 0 })]] },
    // Arms open, gather through the centre, then one rises as the back melts away and the other folds to the collarbone
    layback: { loop: 3, at: [
      [0, V(lay, { arch: .012, hip: [0, .945, -.03], tor: [-.10, 0, 0], head: [.10, 0, 0], fr: FL(32, 16, .93, 24, 50), hl: [-.600, .100, -.160], hr: [.600, .100, -.160], el: [.1, .1, 1], er: [.1, .1, 1] })],
      [.42, V(lay, { arch: .022, hip: [0, .945, -.09], tor: [-.55, .04, 0], head: [.30, 0, 0], fr: FL(42, 14, .95, 12, 62), hl: [-.170, .060, -.440], hr: [.190, .050, -.430] })],
      [.84, V(lay, { tor: [-.98, .08, 0], head: [.52, 0, 0], hl: [-.130, .260, -.540], hr: [.140, .110, -.320] })],
      [1.25, lay],
      [2.35, V(lay, { tor: [-1.29, .13, .03], hl: [-.220, .480, -.450], hr: [.110, .175, -.245], head: [.78, -.10, -.03] })],
      [3.45, V(lay, { tor: [-1.21, .07, -.02], hl: [-.130, .420, -.520], hr: [.080, .150, -.250], head: [.68, -.02, .02] })],
      [4.45, lay]] },
  };
})();
// One pose out of a move at time t, along a curve through its keys
function keyed(name, t) {
  const C = KEYS[name], A = C.at, n = A.length, L = C.loop; if (L !== undefined && t > A[L][0]) t = A[L][0] + (t - A[L][0]) % (A[n - 1][0] - A[L][0]); t = clamp(t, 0, A[n - 1][0]);
  let i = 0; while (i < n - 2 && t >= A[i + 1][0]) i++; const prev = L !== undefined && i === L && C.seen ? n - 2 : i - 1, next = i + 2 < n ? i + 2 : L !== undefined ? L + 1 : n - 1, a = A[i], b = A[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, p = A[Math.max(0, prev)], q = A[next], hp = i ? a[0] - p[0] : h, hq = i + 2 < n ? q[0] - b[0] : L !== undefined ? A[L + 1][0] - A[L][0] : h, u2 = u * u, u3 = u2 * u, w0 = 2 * u3 - 3 * u2 + 1, w1 = u3 - 2 * u2 + u, w2 = 1 - w0, w3 = u3 - u2;
  /* speed through a key: nought where a value turns round, otherwise the gentler of the two sides, so nothing overshoots */
  const m = (d0, h0, d1, h1) => { const s0 = d0 / h0, s1 = d1 / h1; return s0 * s1 <= 0 ? 0 : 2 * s0 * s1 / (s0 + s1); }, f = (w, x, y, z) => { const ma = i ? m(x - w, hp, y - x, h) : 0, mb = (i + 2 < n || L !== undefined) ? m(y - x, h, z - y, hq) : 0; return x * w0 + ma * h * w1 + y * w2 + mb * h * w3; };
  const o = {}; for (const k in a[1]) { const w = p[1][k], x = a[1][k], y = b[1][k], z = q[1][k]; o[k] = Array.isArray(x) ? x.map((v, j) => f(w[j], v, y[j], z[j])) : f(w, x, y, z); } return o;
}
