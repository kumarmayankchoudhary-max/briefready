// Evaluation harness: runs the real engine from index.html over eval/golden.json.
// Usage: node eval/run.js [--set spot|regression|all] [--json]
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : d; };
const SET = arg('--set', 'all');
const src = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const els = {};
const ctx = vm.createContext({ console, document: { getElementById: (id) => (els[id] ||= { innerHTML: '', value: '' }) } });
vm.runInContext(src, ctx);
const ev = (c) => vm.runInContext(c, ctx);
const N = (s) => s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\s+/g, ' ').trim();
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hasWord = (h, n) => new RegExp('(?:^|\\W)' + escRe(n) + '(?:$|\\W)').test(h);
const same = (a, b) => { a = N(a); b = N(b); return Boolean(a && b && (hasWord(a, b) || hasWord(b, a))); };
const P1 = ['scope', 'features', 'deadline', 'done', 'content'];
const golden = JSON.parse(fs.readFileSync(path.join(__dirname, 'golden.json'), 'utf8')).filter((g) => SET === 'all' || g.set === SET);

const T = { points: 0, verified: 0, stated: 0, falseStated: 0, fsNot: 0, fsSlot: 0, fsUnlabelled: 0, expStated: 0, hitStated: 0, expUnclear: 0, hitUnclear: 0, expP1: 0, hitP1: 0, extraP1: 0, p1Over5: 0, banners: 0, bannerExp: 0, autoAccepted: 0 };
const rows = [], fsDetail = [], missDetail = [];
for (const g of golden) {
  ctx.__t = g.text; ctx.__na = g.expect.na;
  ev('S=fresh(__t); __na.forEach(s=>S.na[s]=true); scan(__t).forEach(mk);');
  const pts = JSON.parse(ev('JSON.stringify(S.pts)'));
  const text = g.text;
  let fs_ = 0, st = 0;
  for (const p of pts) { T.points++; if (text.slice(p.a, p.b) === p.quote) T.verified++; if (p.state !== 'proposed') T.autoAccepted++; }
  const stated = pts.filter((p) => p.label === 'STATED');
  for (const p of stated) {
    st++; T.stated++;
    let why = null;
    if (g.expect.notStated.some((n) => same(p.quote, n.q) && (!n.slot || n.slot === p.slot))) why = 'not-stated';
    else if (p.kind === 'excl') { if (!g.expect.excl.some((e) => same(p.quote, e))) why = 'unlabelled'; }
    else {
      const m = g.expect.stated.filter((e) => same(p.quote, e.q));
      if (!m.length) why = 'unlabelled'; else if (!m.some((e) => e.slot === p.slot)) why = 'wrong-slot';
    }
    if (why) { fs_++; T.falseStated++; if (why === 'not-stated') T.fsNot++; else if (why === 'wrong-slot') T.fsSlot++; else T.fsUnlabelled++; fsDetail.push(`${g.id} [${why}] “${p.quote}” -> ${p.slot}`); }
  }
  const unc = pts.filter((p) => p.label === 'UNCLEAR');
  for (const e of g.expect.stated) { T.expStated++; if (stated.some((p) => same(p.quote, e.q) && p.slot === e.slot)) T.hitStated++; else missDetail.push(`${g.id} stated missed: “${e.q}”`); }
  for (const e of g.expect.unclear) { T.expUnclear++; if (unc.some((p) => same(p.quote, e))) T.hitUnclear++; else missDetail.push(`${g.id} unclear missed: “${e}”`); }
  const engP1 = P1.filter((s) => !g.expect.na.includes(s) && ev(`st('${s}').length`) === 0);
  const hit = g.expect.p1Missing.filter((s) => engP1.includes(s)), extra = engP1.filter((s) => !g.expect.p1Missing.includes(s));
  T.expP1 += g.expect.p1Missing.length; T.hitP1 += hit.length; T.extraP1 += extra.length;
  g.expect.p1Missing.filter((s) => !engP1.includes(s)).forEach((s) => missDetail.push(`${g.id} P1 gap missed: ${s}`));
  const q = JSON.parse(ev('JSON.stringify(qs())')); if (q.filter((x) => x.pri === 1).length > 5) T.p1Over5++;
  els.bn = { innerHTML: '' }; ev('banners()'); const banner = !!els.bn.innerHTML.includes('non-English');
  if (g.expect.banner) { T.bannerExp++; if (banner) T.banners++; }
  rows.push({ id: g.id, set: g.set, stated: st, falseStated: fs_, p1: `${hit.length}/${g.expect.p1Missing.length}`, extraP1: extra.length });
}
// Trust-gate fixtures: authored candidates, some real, some invented. Tests the gate, not a model.
const base = 'We need a Website for the cafe.  We\u2019ll send the photos. Budget is flexible.';
const fixtures = [['five-page site with a blog', false], ['Rs 50,000', false], ['blog and gallery', false], ['website for the CAFE', true], ["we'll   send the photos", true], ['Budget is flexible', true]];
ctx.__b = base; ev('S=fresh(__b)');
let gateOk = 0; fixtures.forEach(([q, keep]) => { ctx.__q = q; const kept = ev('(()=>{const n=S.pts.length;mk({quote:__q,label:"STATED",slot:"scope",kind:"site",src:"ai"});return S.pts.length>n})()'); if (kept === keep) gateOk++; });
const pct = (a, b) => (b ? Math.round((1000 * a) / b) / 10 + '%' : 'n/a');
const out = {
  set: SET, requests: golden.length,
  rulesQuoteVerification: `${T.verified}/${T.points} (${pct(T.verified, T.points)}) (rules points verify by construction)`,
  trustGateFixtures: `${gateOk}/${fixtures.length} correct (authored fixtures, not a model pass rate)`,
  statedPoints: T.stated, falseStated: `${T.falseStated}/${T.stated} (${pct(T.falseStated, T.stated)})`,
  falseStatedBreakdown: { notStated: T.fsNot, wrongSlot: T.fsSlot, unlabelled: T.fsUnlabelled },
  statedRecall: `${T.hitStated}/${T.expStated} (${pct(T.hitStated, T.expStated)})`,
  unclearRecall: `${T.hitUnclear}/${T.expUnclear} (${pct(T.hitUnclear, T.expUnclear)})`,
  p1GapRecall: `${T.hitP1}/${T.expP1} (${pct(T.hitP1, T.expP1)})`, extraP1Missing: T.extraP1,
  requestsOverFiveP1: T.p1Over5, bannerOnMixedLanguage: `${T.banners}/${T.bannerExp}`, autoAcceptedPoints: T.autoAccepted,
  perRequest: rows, falseStatedDetail: fsDetail, missedDetail: missDetail,
};
if (process.argv.includes('--json')) console.log(JSON.stringify(out, null, 1));
else { const { perRequest, falseStatedDetail, missedDetail, ...s } = out; console.log(s); console.table(perRequest); console.log('False-Stated detail:\n' + (fsDetail.join('\n') || '(none)')); console.log('\nMisses:\n' + (missDetail.join('\n') || '(none)')); }
