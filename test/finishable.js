// Finishability check for generated levels (a bot, not a person).
// From the Biblioteca measurement of 2026-11-30 (index sections 60-61):
// a lookahead bot finished 7/7 documented seeds, proving these levels are
// beatable by some input sequence. This test keeps that as a regression:
// if the generator or the physics change, re-run and expect 7/7 done.
// Run: node test/finishable.js   (no dependencies)
const vm = require('vm'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const src = html.split('<script>')[1].split('</script>')[0];
function mk() { const f = function () {}; const p = new Proxy(f, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : (k === 'length' ? 0 : (k === 'matches' ? false : p)), apply: () => p, construct: () => p, set: () => true }); return p }
function setup(seed) {
  const sb = { location: { search: '?seed=' + seed + '&manual=1' }, document: mk(), matchMedia: () => ({ matches: false }), setInterval: () => 0, setTimeout: () => 0, addEventListener: () => {}, requestAnimationFrame: () => 0, console, Math, URLSearchParams, Uint8Array, Float32Array, OfflineAudioContext: function () {}, AudioContext: function () {}, Image: function () {}, navigator: {}, performance: { now: () => 0 }, devicePixelRatio: 1 };
  sb.window = sb; sb.top = sb; sb.cancelAnimationFrame = () => {}; sb.innerWidth = 800; sb.innerHeight = 600;
  vm.createContext(sb); vm.runInContext(src, sb); return sb;
}
const ACT = [[0,0,0],[0,1,0],[1,0,0],[0,1,1],[0,0,1],[1,0,1]];
function snap(sb) { const G = sb.G; return { g: structuredClone(Object.fromEntries(Object.entries(G).filter(([k, v]) => typeof v !== 'function'))), seed: vm.runInContext('seed', sb) } }
function rest(sb, s) { const G = sb.G; for (const k of Object.keys(G)) if (typeof G[k] !== 'function') delete G[k]; Object.assign(G, structuredClone(s.g)); vm.runInContext('seed=' + s.seed, sb) }
function step(sb, a) { const G = sb.G; G.input.l = a[0]; G.input.r = a[1]; G.input.j = a[2]; sb.tick() }
function score(sb, s0) { const G = sb.G; return (G.lives - s0.g.lives) * 1000 + (G.mode === 'over' ? -5000 : 0) - (G.dead > 0 ? 300 : 0) + G.px * 0.05 }
function play(seed) {
  const sb = setup(seed), G = sb.G; G.mode = 'title'; G.start = 1; sb.tick();
  let steps = 0, hold = null, hl = 0, falls = 0;
  while (G.mode === 'play' && steps < 20000) {
    if (hl <= 0) {
      const s = snap(sb); let best = -1e9, ba = null;
      for (const a of ACT) for (const b of ACT) for (const c of ACT) {
        rest(sb, s);
        for (const [act, n] of [[a, 18], [b, 18], [c, 18]]) { for (let i = 0; i < n && G.mode === 'play'; i++) step(sb, act) }
        const sc = score(sb, s); if (sc > best) { best = sc; ba = a }
      }
      rest(sb, s); hold = ba; hl = 10;
    }
    const lv = G.lives; step(sb, hold); hl--; steps++;
    if (G.lives < lv) falls++;
  }
  return { mode: G.mode, pct: +G.pct.toFixed(1), lives: G.lives, falls };
}
const ALL = [7919, 15838, 23757, 31676, 63352, 95028, 126704];
const SEEDS = ALL.slice(+process.argv[2] || 0, process.argv[3] ? +process.argv[2] + +process.argv[3] : undefined);
let ok = 0;
for (const s of SEEDS) { const t = Date.now(); const r = play(s); const pass = r.mode === 'done'; if (pass) ok++;
  console.log((pass ? 'PASS' : 'FAIL'), 'seed', s, JSON.stringify(r), ((Date.now() - t) / 1000).toFixed(1) + 's'); }
console.log('finishable:', ok + '/' + SEEDS.length);
process.exit(ok === SEEDS.length ? 0 : 1);
