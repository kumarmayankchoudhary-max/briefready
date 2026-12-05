// Summarises real tester sessions from eval/tester-log.csv (copy tester-log-template.csv and fill it in).
// No sessions recorded yet, so by default this reports "no data" and never invents numbers.
const fs = require('node:fs'), path = require('node:path');
const f = path.join(__dirname, 'tester-log.csv');
if (!fs.existsSync(f)) { console.log('No eval/tester-log.csv: no tester sessions recorded, so no usability numbers are claimed.'); process.exit(0); }
const [h, ...r] = fs.readFileSync(f, 'utf8').trim().split(/\r?\n/).map((l) => l.split(','));
const rows = r.map((c) => Object.fromEntries(h.map((k, i) => [k, (c[i] || '').trim()]))).filter((x) => x.minutes_to_usable);
const med = (a) => { a = a.slice().sort((x, y) => x - y); const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
const br = rows.filter((x) => x.mode === 'briefready'), hand = rows.filter((x) => x.mode === 'hand');
const t = (xs) => { const v = xs.map((x) => +x.minutes_to_usable); return v.length ? `median ${med(v)} min, range ${Math.min(...v)} to ${Math.max(...v)} (n=${v.length})` : 'no data'; };
console.log('Time to usable brief, BriefReady:', t(br)); console.log('Time to usable brief, by hand:', t(hand));
const send = {}; br.forEach((x) => (send[x.would_send] = (send[x.would_send] || 0) + 1)); console.log('Would send:', send);
const L = br.reduce((a, x) => a + (+x.brief_lines || 0), 0), E = br.reduce((a, x) => a + (+x.brief_lines_edited || 0), 0);
console.log('Edit rate per brief line:', L ? `${E}/${L}` : 'no data');
