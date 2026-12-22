// Draws the results chart for the README from the JSON files of a run.
// Usage: node scripts/chart.mjs --run <run-id>   ->  docs/images/results.svg
import fs from 'node:fs';
import path from 'node:path';
import { ENVIRONMENTS, count, loadRun, parseArgs, splitIds } from './lib.mjs';

const root = process.cwd();
const { run: runId } = parseArgs(process.argv.slice(2));
if (!runId) {
  console.error('Usage: node scripts/chart.mjs --run <run-id>');
  process.exit(1);
}

const run = loadRun(root, runId);
const total = count(run.results);
const requirements = run.plan.requirementIds;
const share = (part, whole) => `${+((part / whole) * 100).toFixed(1)}%`;
const covered = (test) => requirements.filter((id) => run.results.some((r) => test(r) && splitIds(r.requirementId).includes(id))).length;

const tiles = [
  ['Requirements', requirements.length],
  ['Assigned executions', total.total],
  ['Confirmed defects', run.bugs.length],
  ['Execution rate', share(total.executed, total.total)],
  ['Design coverage', share(covered(() => true), requirements.length)],
  ['Verified requirements', share(covered((r) => r.status !== 'Blocked'), requirements.length)],
];
const statuses = [
  ['Pass', 'Passed', '#0aac23', '#ffffff'],
  ['Fail', 'Failed', '#dc3c3d', '#ffffff'],
  ['Flaky', 'Flaky', '#f18a59', '#0b0b0b'],
  ['Blocked', 'Blocked', '#fbb315', '#0b0b0b'],
].filter(([key]) => total[key]);
const severities = [['Critical', '#dc3c3d'], ['Major', '#f18a59'], ['Minor', '#fbb315'], ['Trivial', '#c2c2c2']]
  .map(([name, color]) => [name, color, run.bugs.filter((b) => (b.severity ?? b.fields?.Severity) === name).length])
  .filter(([, , n]) => n);

const W = 920, L = 32, R = W - 32, INK = '#0b0b0b', MUTED = '#5c5c5c';
const out = [];
const text = (x, y, s, size, { fill = INK, weight = 400, anchor = 'start' } = {}) =>
  out.push(`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${s}</text>`);
const rule = (y) => out.push(`<line x1="${L}" x2="${R}" y1="${y}" y2="${y}" stroke="#e7e7e7"/>`);

tiles.forEach(([label, value], i) => {
  const x = L + (i % 3) * 290, y = 44 + Math.floor(i / 3) * 86;
  text(x, y, label, 16, { fill: MUTED });
  text(x, y + 36, value, 32, { weight: 600 });
});
rule(194);
text(L, 230, 'Test execution results', 18, { weight: 600 });

let y = 262;
for (const environment of ENVIRONMENTS) {
  const c = count(run.results.filter((r) => r._environment === environment));
  text(L, y, environment, 15);
  text(R, y, `${c.total} assigned`, 15, { fill: MUTED, anchor: 'end' });
  const parts = statuses.filter(([key]) => c[key]);
  const usable = R - L - 2 * (parts.length - 1);
  let x = L;
  out.push(`<clipPath id="${environment}"><rect x="${L}" y="${y + 10}" width="${R - L}" height="28" rx="4"/></clipPath><g clip-path="url(#${environment})">`);
  for (const [key, , color, ink] of parts) {
    const w = (usable * c[key]) / c.total;
    out.push(`<rect x="${x.toFixed(1)}" y="${y + 10}" width="${w.toFixed(1)}" height="28" fill="${color}"/>`);
    text((x + w / 2).toFixed(1), y + 29, c[key], 15, { fill: ink, weight: 600, anchor: 'middle' });
    x += w + 2;
  }
  out.push('</g>');
  y += 72;
}
statuses.forEach(([, label, color], i) => {
  out.push(`<rect x="${L + i * 110}" y="${y - 11}" width="12" height="12" rx="3" fill="${color}"/>`);
  text(L + i * 110 + 19, y, label, 15, { fill: MUTED });
});
y += 26;
rule(y);
y += 36;
text(L, y, 'Defect severity', 18, { weight: 600 });
const most = Math.max(...severities.map(([, , n]) => n));
for (const [name, color, n] of severities) {
  y += 36;
  text(L, y, name, 15);
  const w = (650 * n) / most;
  out.push(`<path d="M130 ${y - 15}h${(w - 4).toFixed(1)}a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h-${(w - 4).toFixed(1)}z" fill="${color}"/>`);
  text((130 + w + 10).toFixed(1), y, n, 16, { weight: 600 });
}
const H = y + 32;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Results of run ${runId}" font-family="-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif">
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="#ffffff" stroke="#e7e7e7"/>
${out.join('\n')}
</svg>
`;
const file = path.join(root, 'docs', 'images', 'results.svg');
fs.writeFileSync(file, svg);
const reviewed = run.review.length;
const agreed = run.review.filter((r) => r.ownerClassification === r.leadClassification).length;
console.log(tiles.map((t) => t.join(': ')).join('\n'));
console.log(`Severity: ${severities.map(([s, , n]) => `${s} ${n}`).join(', ')}`);
console.log(`Triage: ${reviewed} reviewed, ${agreed} accepted (${share(agreed, reviewed)}), ${reviewed - agreed} corrected (${share(reviewed - agreed, reviewed)})`);
