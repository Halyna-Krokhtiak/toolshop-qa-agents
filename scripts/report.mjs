// Usage: node scripts/report.mjs [--run <run-id>]   builds reports/<run-id>.html (latest run by default)
//        node scripts/report.mjs --new-run-id       prints a run ID for the current local time
// Every figure comes from the files in results/<run-id>/. Titles come from docs/.
import fs from 'node:fs';
import path from 'node:path';
import {
  MODULES, ENVIRONMENTS, SEVERITIES, RUN_ID,
  parseArgs, splitIds, moduleOf, loadRequirements, loadTestCases, loadRun, listRuns, count, exitCriteria, detectionOf, triageReviewOf, FULL_MODES,
} from './lib.mjs';

const args = parseArgs(process.argv.slice(2));
const root = path.resolve(args.root ?? '.');

if (args['new-run-id']) {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  const id = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
  if (listRuns(root).includes(id)) {
    console.error(`Run ${id} already exists; try again in a minute`);
    process.exit(1);
  }
  console.log(id);
  process.exit(0);
}

const runId = args.run ?? listRuns(root).at(-1);
if (!runId || !RUN_ID.test(runId)) {
  console.error('No valid run found. Use --run <run-id>.');
  process.exit(1);
}

const run = loadRun(root, runId);
const { plan, triage, results, bugs } = run;
const requirements = loadRequirements(root);
const titles = new Map([...requirements, ...loadTestCases(root)].map((x) => [x.id, x.title]));
const criteria = FULL_MODES.includes(plan.mode) ? exitCriteria(run, new Map(requirements.map((r) => [r.id, r.fields.Priority]))) : null;
const detection = detectionOf(run);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const find = (environment, id) => results.find((r) => r._environment === environment && r.testCaseId === id);
const triageOf = (r) => triage.find((t) => t.environment === r._environment && t.testCaseId === r.testCaseId);
const envs = ENVIRONMENTS.filter((e) => results.some((r) => r._environment === e));
const counts = Object.fromEntries(envs.map((e) => [e, count(results.filter((r) => r._environment === e))]));
const severityRank = (b) => (SEVERITIES.indexOf(b.severity) + 1) || 99;
bugs.sort((a, b) => severityRank(a) - severityRank(b) || a.id.localeCompare(b.id));

const requirementIds = [...new Set(results.flatMap((r) => splitIds(r.requirementId)))]
  .sort((a, b) => MODULES.indexOf(moduleOf(a)) - MODULES.indexOf(moduleOf(b)) || a.localeCompare(b));
const isExecuted = (r) => ['Pass', 'Fail', 'Flaky'].includes(r.status);
const verified = requirementIds.filter((id) => results.some((r) => isExecuted(r) && splitIds(r.requirementId).includes(id)));

const verdict = `${envs.map((e) => {
  const c = counts[e];
  return c.executed ? `on ${e}, ${c.Pass} of ${plural(c.executed, 'executed case')} passed` : `on ${e}, no case could be executed`;
}).join('; ')}; ${plural(bugs.length, 'defect')} reported${criteria ? `; exit criteria ${criteria.every((c) => c.met) ? 'met' : 'not met'}` : ''}.`.replace(/^./, (c) => c.toUpperCase());

const badge = (status) => `<span class="badge ${esc(status.toLowerCase().replace(/\s+/g, '-'))}">${esc(status)}</span>`;
const bugLink = (id) => `<a href="#${esc(id)}">${esc(id)}</a>`;

// Plain text from a bug report: numbered lines, "- " lines and paragraphs.
function richText(text) {
  const lines = text.split('\n').filter((l) => l.trim());
  const numbered = /^\s*\d+[.)]\s+/;
  const bullet = /^\s*[-*]\s+/;
  const item = (marker, isChild) => {
    let html = '';
    while (lines.length && marker.test(lines[0])) {
      html += `<li>${esc(lines.shift().replace(marker, ''))}${isChild ? '' : block(bullet, 'ul', true)}</li>`;
    }
    return html;
  };
  const block = (marker, tag, isChild) => (lines.length && marker.test(lines[0]) ? `<${tag}>${item(marker, isChild)}</${tag}>` : '');
  let html = '';
  while (lines.length) {
    if (numbered.test(lines[0])) html += block(numbered, 'ol', false);
    else if (bullet.test(lines[0])) html += block(bullet, 'ul', true);
    else html += `<p>${esc(lines.shift().trim())}</p>`;
  }
  return html;
}

function image(file) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) return `<p class="muted">Screenshot not found: ${esc(file)}</p>`;
  const src = `data:image/png;base64,${fs.readFileSync(full).toString('base64')}`;
  return `<figure><img loading="lazy" src="${src}" alt="Screenshot ${esc(path.basename(file))}"><figcaption>${esc(path.basename(file))}</figcaption></figure>`;
}

function cards() {
  const env = envs.map((e) => {
    const c = counts[e];
    return `<div class="card"><h3>${esc(e)}</h3><p class="big">${c.passRate === null ? 'n/a' : `${c.passRate}%`}</p>
      <p class="muted">pass rate, ${c.Pass} of ${c.executed} executed</p>
      <p>${c.Fail} Fail · ${c.Flaky} Flaky · ${c.Blocked} Blocked</p></div>`;
  }).join('');
  const severities = SEVERITIES.map((s) => [s, bugs.filter((b) => b.severity === s).length]).filter(([, n]) => n).map(([s, n]) => `${n} ${s}`).join(' · ');
  return `${env}<div class="card"><h3>Defects</h3><p class="big">${bugs.length}</p><p class="muted">${severities || 'none reported'}</p></div>
    <div class="card"><h3>Requirements</h3><p class="big">${verified.length} / ${requirementIds.length}</p><p class="muted">in this run, verified by at least one executed case</p></div>`;
}

function exitTable() {
  if (!criteria) return '<p>Thresholds apply only to full runs. This run covers part of the suite.</p>';
  const rows = criteria.map((c) => `<tr><th scope="row">${esc(c.name)}</th><td>${c.value === null ? 'not measured' : `${c.value.toFixed(1).replace(/\.0$/, '')}% (${c.part} of ${c.whole})`}</td><td>${c.atLeast ? '≥' : '≤'} ${c.limit}%</td><td><span class="badge ${c.met ? 'pass' : 'fail'}">${c.met ? 'Met' : 'Not met'}</span></td></tr>`);
  return `<div class="scroll"><table><thead><tr><th>Measure</th><th>Result</th><th>Threshold</th><th></th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

function detectionSection() {
  if (!detection) return '<p>Not measured: no list of expected defects was matched to this run.</p>';
  const missed = detection.missed.map((x) => `${esc(x.id)} (${esc(x.module)})`).join(', ') || 'none';
  return `<p>${detection.found} of ${plural(detection.inScope, 'expected in-scope defect')} found. The list was fixed before the run and was not shown to the agents or the QA Lead.</p>
    <ul><li>Missed: ${missed}</li><li>Reported but not on the list: ${detection.additional.map((b) => bugLink(b.id)).join(', ') || 'none'}</li></ul>`;
}

function moduleTable() {
  const cell = (c) => (c.total
    ? `${c.Pass ? `<span class="t-pass">${c.Pass} Pass</span>` : ''} ${c.Fail ? `<span class="t-fail">${c.Fail} Fail</span>` : ''} ${c.Flaky ? `<span class="t-flaky">${c.Flaky} Flaky</span>` : ''} ${c.Blocked ? `<span class="muted">${c.Blocked} Blocked</span>` : ''}`
    : '<span class="muted">not run</span>');
  const rows = MODULES.filter((m) => results.some((r) => r._module === m)).map((m) => `<tr><th scope="row">${m}</th>${envs
    .map((e) => `<td class="counts">${cell(count(results.filter((r) => r._module === m && r._environment === e)))}</td>`).join('')}</tr>`);
  return `<div class="scroll"><table><thead><tr><th>Module</th>${envs.map((e) => `<th>${esc(e)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

function matrix() {
  const rows = requirementIds.flatMap((req) => {
    const ids = [...new Set(results.filter((r) => splitIds(r.requirementId).includes(req)).map((r) => r.testCaseId))].sort();
    return ids.map((tc, i) => {
      const bugIds = new Set();
      const cells = envs.map((e) => {
        const r = find(e, tc);
        if (!r) return '<td class="muted">not run</td>';
        const t = triageOf(r);
        for (const id of t?.bugIds ?? []) bugIds.add(id);
        const note = t && t.classification !== 'Defect' ? `<br><small>${esc(t.classification)}</small>` : '';
        return `<td>${badge(r.status)}${note}</td>`;
      }).join('');
      const first = i === 0 ? `<th scope="rowgroup" rowspan="${ids.length}">${esc(req)}<br><small>${esc(titles.get(req))}</small></th>` : '';
      return `<tr>${first}<td>${esc(tc)}<br><small>${esc(titles.get(tc))}</small></td>${cells}<td>${[...bugIds].map(bugLink).join(', ') || '<span class="muted">none</span>'}</td></tr>`;
    });
  });
  return `<div class="scroll"><table class="matrix"><thead><tr><th>Requirement</th><th>Test case</th>${envs.map((e) => `<th>${esc(e)}</th>`).join('')}<th>Bug</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

function defects() {
  if (!bugs.length) return '<p>No defects were reported in this run.</p>';
  return bugs.map((b) => {
    return `<article id="${esc(b.id)}"><h3>${esc(b.id)}: ${esc(b.title)}</h3>
      <p><span class="badge sev-${esc(b.severity.toLowerCase())}">${esc(b.severity)}</span>
      <span class="muted">${esc([...b.testCases, ...b.requirements].join(' · '))} · ${esc(b.environment)} · ${esc(b.role)} · ${esc(b.browser)} · reproduced ${esc(b.reproducibility)}</span></p>
      <h4>Steps to reproduce</h4>${richText(b.steps)}
      <div class="pair"><div><h4>Expected</h4>${richText(b.expected)}</div><div><h4>Actual</h4>${richText(b.actual)}</div></div>
      <details><summary>${plural(b.evidence.length, 'screenshot')}</summary>${b.evidence.map(image).join('')}</details></article>`;
  }).join('');
}

function reviewNote() {
  const { reviewed, agreed, pending } = triageReviewOf(run);
  if (!criteria && !reviewed.length) return '';
  return `<p class="muted">Triage check by the project owner: ${plural(reviewed.length, 'item')} reviewed, ${agreed} agreed with the QA Lead, ${pending.length} pending.</p>`;
}

function otherFindings() {
  const items = results.flatMap((r) => {
    const t = triageOf(r);
    if (t && t.classification !== 'Defect') return [`${badge(r.status)} ${esc(r.testCaseId)} on ${esc(r._environment)}, ${esc(t.classification)}: ${esc(t.rationale)}`];
    if (r.status === 'Flaky') return [`${badge(r.status)} ${esc(r.testCaseId)} on ${esc(r._environment)}: ${esc(r.notes)}`];
    return [];
  });
  return items.length ? `<section><h2>Other findings, not counted as defects</h2><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul></section>` : '';
}

function limits() {
  const blocked = new Map();
  for (const r of results.filter((x) => x.status === 'Blocked')) {
    if (!blocked.has(r.testCaseId)) blocked.set(r.testCaseId, { environments: [], notes: r.notes });
    blocked.get(r.testCaseId).environments.push(r._environment);
  }
  const items = [
    ...(plan.limitations ?? []).map(esc),
    ...[...blocked].map(([id, b]) => `${badge('Blocked')} ${esc(id)} (${esc(b.environments.join(', '))}): ${esc(b.notes)}`),
  ];
  return items.length ? `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>` : '<p>No limitations were recorded.</p>';
}

const css = `
:root{color-scheme:light dark;--bg:#f6f7f9;--panel:#fff;--text:#1c2430;--muted:#5b6675;--line:#dde2e8;--link:#1f5f99;--pass:#17693a;--pass-bg:#dff3e6;--fail:#a3221b;--fail-bg:#fbe3e1;--flaky:#7a4d00;--flaky-bg:#fdeecb;--none-bg:#e7eaee}
@media(prefers-color-scheme:dark){:root{--bg:#13171c;--panel:#1c2229;--text:#e6eaf0;--muted:#a0abb9;--line:#333c47;--link:#8cc0f0;--pass:#8fdcab;--pass-bg:#193b27;--fail:#ffaba5;--fail-bg:#4a1f1c;--flaky:#f5cf82;--flaky-bg:#44330f;--none-bg:#2e363f}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:16px/1.5 system-ui,"Segoe UI",sans-serif}
main{max-width:1080px;margin:auto;padding:24px 16px 64px}h1{font-size:1.7rem;line-height:1.25;margin:0 0 4px}h2{font-size:1.25rem;margin:40px 0 12px}h3{font-size:1rem;margin:0}h4{font-size:.9rem;margin:16px 0 4px}
.verdict{font-size:1.15rem;margin:16px 0}.muted,small{color:var(--muted)}a{color:var(--link)}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}.card,article,.scroll{background:var(--panel);border:1px solid var(--line);border-radius:8px}.card{padding:16px}.card p{margin:4px 0}.big{font-size:2rem;font-weight:650;line-height:1.2}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;padding:10px 12px;border-bottom:1px solid var(--line)}tbody tr:last-child>*{border-bottom:0}.matrix{min-width:720px}.matrix th{font-weight:600}.matrix small{font-weight:400}.counts span{margin-right:10px;white-space:nowrap}
.t-pass{color:var(--pass)}.t-fail{color:var(--fail);font-weight:600}.t-flaky{color:var(--flaky)}
.badge{display:inline-block;padding:1px 8px;border-radius:4px;font-size:.85rem;font-weight:600;background:var(--none-bg)}.pass{color:var(--pass);background:var(--pass-bg)}.fail,.sev-critical,.sev-major{color:var(--fail);background:var(--fail-bg)}.flaky,.sev-minor{color:var(--flaky);background:var(--flaky-bg)}
article{padding:20px;margin-bottom:16px;overflow-wrap:anywhere}.pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:0 24px}.pair p{margin:0;white-space:pre-line}
details{margin-top:16px}summary{cursor:pointer;color:var(--link)}figure{margin:12px 0 0}img{max-width:100%;height:auto;border:1px solid var(--line)}figcaption{font-size:.8rem;color:var(--muted)}li{margin:4px 0;overflow-wrap:anywhere}`;

const date = runId.replace(/^(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)$/, '$1-$2-$3 $4:$5');
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Toolshop QA report ${esc(runId)}</title><style>${css}</style></head>
<body><main>
<h1>Toolshop QA report</h1>
<p class="muted">Run ${esc(runId)} · started ${esc(date)} · mode: ${esc(plan.mode)} · ${esc(plan.browser)}, ${esc(plan.viewport)}</p>
<p class="verdict">${esc(verdict)}</p>
<div class="cards">${cards()}</div>
<p class="muted"><code>clean</code> is the reference version of the shop. <code>with-bugs</code> is a training version with intentional defects, published by the same author (testsmith-io). Blocked cases are not part of the pass rate.</p>
<section><h2>Exit criteria</h2>${exitTable()}${reviewNote()}</section>
<section><h2>Results by module</h2>${moduleTable()}</section>
<section><h2>Defects</h2>${defects()}</section>
<section><h2>Defect detection</h2>${detectionSection()}</section>
${otherFindings()}
<section><h2>Traceability</h2>${matrix()}</section>
<section><h2>What was not verified</h2>${limits()}</section>
</main></body></html>
`;

const out = path.join(root, 'reports', `${runId}.html`);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(`${path.relative(root, out)}\n${verdict}`);
