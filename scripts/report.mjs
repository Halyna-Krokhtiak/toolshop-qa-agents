// Usage: node scripts/report.mjs [--run <run-id>]   builds reports/<run-id>.html (latest run by default)
//        node scripts/report.mjs --new-run-id       prints a run ID for the current local time
// Every figure comes from the files in results/<run-id>/. Titles come from docs/.
// Links to Jira and Qase come from docs/sync-map.json; a run that was not synced has none.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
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

// Links to the synced copies. Only for runs that are in the map.
const mapFile = path.join(root, 'docs', 'sync-map.json');
const fullMap = fs.existsSync(mapFile) ? JSON.parse(fs.readFileSync(mapFile, 'utf8')) : null;
const map = fullMap && envs.some((e) => fullMap.runs?.[`${runId}/${e}`]) ? fullMap : null;
const external = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
const jiraLink = (entry) => (map && entry?.jiraKey ? external(`https://${map.jira.site}/browse/${entry.jiraKey}`, entry.jiraKey) : '');
const qaseCaseLink = (id) => {
  const n = map?.testCases?.[id]?.qaseId;
  return n ? external(`https://app.qase.io/case/${map.qase.project}-${n}`, `${map.qase.project}-${n}`) : '';
};
const bugLink = (id) => `<a href="#${esc(id)}">${esc(id)}</a>`;

// Text from a bug report: numbered lines, "- " lines, Markdown tables and paragraphs.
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
  // A table is a line with "|" followed by a separator line such as |---|:---:|.
  const separator = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;
  const isTable = () => lines.length > 1 && lines[0].includes('|') && lines[1].includes('|') && separator.test(lines[1]);
  const cells = (line) => line.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '').split(/(?<!\\)\|/).map((c) => esc(c.trim().replace(/\\\|/g, '|')));
  const table = () => {
    const head = cells(lines.shift());
    lines.shift();
    let rows = '';
    while (lines.length && lines[0].includes('|')) {
      const row = cells(lines.shift());
      rows += `<tr>${head.map((_, i) => `<td>${row[i] ?? ''}</td>`).join('')}</tr>`;
    }
    return `<div class="scroll"><table><thead><tr>${head.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  };
  let html = '';
  while (lines.length) {
    if (isTable()) html += table();
    else if (numbered.test(lines[0])) html += block(numbered, 'ol', false);
    else if (bullet.test(lines[0])) html += block(bullet, 'ul', true);
    else html += `<p>${esc(lines.shift().trim())}</p>`;
  }
  return html;
}

// On Windows screenshots are embedded as JPEG to keep the file small; one process converts
// them all. Anywhere else, or if a conversion fails, the original PNG is embedded.
// The files in evidence/ never change.
const jpegs = new Map();
function convertToJpeg(files) {
  if (process.platform !== 'win32' || !files.length) return;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'toolshop-report-'));
  const list = path.join(dir, 'list.txt');
  fs.writeFileSync(list, files.map((f, i) => `${path.join(root, f)}|${path.join(dir, `${i}.jpg`)}`).join('\n'));
  const command = `Add-Type -AssemblyName System.Drawing
    $c = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
    $p = New-Object Drawing.Imaging.EncoderParameters 1
    $p.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), ([long]80)
    foreach ($line in Get-Content -Encoding UTF8 $env:REPORT_LIST) {
      $in, $out = $line.Split('|')
      $i = [Drawing.Image]::FromFile($in); $i.Save($out, $c, $p); $i.Dispose()
    }`;
  spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', command], { env: { ...process.env, REPORT_LIST: list } });
  files.forEach((f, i) => {
    const jpg = path.join(dir, `${i}.jpg`);
    if (!fs.existsSync(jpg)) return;
    const data = fs.readFileSync(jpg);
    if (data.length && data.length < fs.statSync(path.join(root, f)).size) jpegs.set(f, data);
  });
  fs.rmSync(dir, { recursive: true });
}

function image(file) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) return `<p class="muted">Screenshot not found: ${esc(file)}</p>`;
  const jpeg = jpegs.get(file);
  const src = `data:image/${jpeg ? 'jpeg' : 'png'};base64,${(jpeg ?? fs.readFileSync(full)).toString('base64')}`;
  return `<figure><img loading="lazy" src="${src}" alt="Screenshot ${esc(path.basename(file))}"><figcaption>${esc(path.basename(file))}</figcaption></figure>`;
}

// The report stays small enough for a phone: each defect shows up to MAX_IMAGES different
// screenshots, first attempts before repeated ones. The other files are listed by name.
const MAX_IMAGES = 2;
function selectImages(files) {
  const seen = new Set();
  return [...files].sort((a, b) => /_attempt\d/.test(a) - /_attempt\d/.test(b)).filter((f) => {
    const full = path.join(root, f);
    const hash = fs.existsSync(full) ? createHash('sha256').update(fs.readFileSync(full)).digest('hex') : f;
    return !seen.has(hash) && seen.add(hash);
  }).slice(0, MAX_IMAGES);
}

function screenshots(files) {
  const shown = selectImages(files);
  const rest = files.filter((f) => !shown.includes(f));
  const list = rest.length ? `<p class="muted">${plural(rest.length, 'more file')} in <code>evidence/</code>, including repeated attempts:</p><ul class="files">${rest.map((f) => `<li>${esc(path.basename(f))}</li>`).join('')}</ul>` : '';
  return `<details><summary>${plural(files.length, 'screenshot')}${rest.length ? `, ${shown.length} shown here` : ''}</summary>${shown.map(image).join('')}${list}</details>`;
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
      const first = i === 0 ? `<th scope="rowgroup" rowspan="${ids.length}">${esc(req)}<br><small>${esc(titles.get(req))}</small>${jiraLink(map?.requirements?.[req]) && `<br><small>Jira ${jiraLink(map.requirements[req])}</small>`}</th>` : '';
      return `<tr>${first}<td>${esc(tc)}<br><small>${esc(titles.get(tc))}</small>${qaseCaseLink(tc) && `<br><small>Qase ${qaseCaseLink(tc)}</small>`}</td>${cells}<td>${[...bugIds].map(bugLink).join(', ') || '<span class="muted">none</span>'}</td></tr>`;
    });
  });
  return `<div class="scroll"><table class="matrix"><thead><tr><th>Requirement</th><th>Test case</th>${envs.map((e) => `<th>${esc(e)}</th>`).join('')}<th>Bug</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

convertToJpeg([...new Set(bugs.flatMap((b) => selectImages(b.evidence)))].filter((f) => fs.existsSync(path.join(root, f))));

function defects() {
  if (!bugs.length) return '<p>No defects were reported in this run.</p>';
  return bugs.map((b) => {
    return `<article id="${esc(b.id)}"><h3>${esc(b.id)}: ${esc(b.title)}</h3>
      <p><span class="badge sev-${esc(b.severity.toLowerCase())}">${esc(b.severity)}</span>
      <span class="muted">${esc([...b.testCases, ...b.requirements].join(' · '))} · ${esc(b.environment)} · ${esc(b.role)} · ${esc(b.browser)} · reproduced ${esc(b.reproducibility)}${jiraLink(map?.bugs?.[b.id]) && ` · Jira ${jiraLink(map.bugs[b.id])}`}</span></p>
      <h4>Steps to reproduce</h4>${richText(b.steps)}
      <div class="pair"><div><h4>Expected</h4>${richText(b.expected)}</div><div><h4>Actual</h4>${richText(b.actual)}</div></div>
      ${screenshots(b.evidence)}</article>`;
  }).join('');
}

function reviewNote() {
  const { reviewed, agreed, pending } = triageReviewOf(run);
  if (!criteria && !reviewed.length) return '';
  return `<p class="muted">Triage check by the project owner: ${plural(reviewed.length, 'item')} reviewed, ${agreed} agreed with the QA Lead, ${pending.length} pending.</p>`;
}

// Failed results that triage did not class as defects, and how that explains the two totals.
function otherFindings() {
  const failed = results.filter((r) => r.status === 'Fail' && triageOf(r));
  const other = failed.filter((r) => triageOf(r).classification !== 'Defect');
  const flaky = results.filter((r) => r.status === 'Flaky');
  if (!other.length && !flaky.length) return '';
  const totals = envs.filter((e) => other.some((r) => r._environment === e)).map((e) => {
    const all = failed.filter((r) => r._environment === e);
    const defects = all.filter((r) => triageOf(r).classification === 'Defect');
    const ids = new Set(defects.flatMap((r) => triageOf(r).bugIds ?? []));
    const kinds = [...new Set(other.filter((r) => r._environment === e).map((r) => triageOf(r).classification))]
      .map((k) => `${all.filter((r) => triageOf(r).classification === k).length} ${k}`).join(', ');
    return `<p>On <code>${esc(e)}</code> the executor recorded ${plural(all.length, 'failed result')}. ${map && other.some((r) => r._environment === e && !map.results?.[`${runId}/${e}/${r.testCaseId}`]?.qaseStatus) ? 'Qase shows the same number, because its results hold the statuses as the executor recorded them, before triage. ' : ''}Triage classed ${defects.length} of them as Defect and ${esc(kinds)}. The ${defects.length} Defect results come from ${plural(ids.size, 'different bug')}, because one bug can fail several cases.</p>`;
  }).join('');
  const table = other.length ? `<div class="scroll"><table><thead><tr><th>Test case</th><th>Environment</th><th>Classification</th><th>Reason</th></tr></thead><tbody>${other.map((r) => {
    const t = triageOf(r);
    return `<tr><th scope="row">${esc(r.testCaseId)}<br><small>${esc(titles.get(r.testCaseId))}</small>${qaseCaseLink(r.testCaseId) && `<br><small>Qase ${qaseCaseLink(r.testCaseId)}</small>`}</th><td>${esc(r._environment)}</td><td>${esc(t.classification)}</td><td>${esc(t.rationale)}</td></tr>`;
  }).join('')}</tbody></table></div>` : '';
  const list = flaky.length ? `<ul>${flaky.map((r) => `<li>${badge(r.status)} ${esc(r.testCaseId)} on ${esc(r._environment)}: ${esc(r.notes)}</li>`).join('')}</ul>` : '';
  return `<section><h2>Failed results that are not defects</h2>${totals}${table}${list}</section>`;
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
  const planned = results.filter((r) => r.status === 'Blocked' && r.blockedBy === 'Planned limit');
  const unique = (list) => [...new Set(list)].sort().map(esc).join(', ');
  const plannedRequirements = unique(planned.flatMap((r) => splitIds(r.requirementId)).filter((id) => !verified.includes(id)));
  const why = planned.length ? `<p>Toolshop is a public demo site of another author with a shared database. The safety rules of the agents do not let them create or store passwords, or enter card or bank account numbers, on such a site, not even invented or test ones. This is a limit of the agents, not of the site. Cases blocked for this reason: ${unique(planned.map((r) => r.testCaseId))}.${plannedRequirements ? ` Requirements not verified because of it: ${plannedRequirements}.` : ''} A local copy of Toolshop run with Docker could remove this limit in the future.</p>` : '';
  return why + (items.length ? `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>` : '<p>No limitations were recorded.</p>');
}

function syncSection() {
  if (!map) return '';
  const runs = envs.filter((e) => map.runs?.[`${runId}/${e}`]).map((e) => {
    const n = map.runs[`${runId}/${e}`].qaseRunId;
    return external(`https://app.qase.io/run/${map.qase.project}/dashboard/${n}`, `${e} (run ${n})`);
  }).join(', ');
  return `<section><h2>Jira and Qase</h2><p>A separate agent, <code>sync-agent</code>, copied this run from the project files to Jira and Qase. The files are the source of truth, and nothing is copied back.</p>
    <ul><li>Jira, project ${esc(map.jira.project)}: requirements as Stories, confirmed defects as Bugs linked to their requirements.</li>
    <li>Qase, project ${esc(map.qase.project)}: test cases linked to their Jira requirement, and the results with screenshots in the runs ${runs}.</li></ul>
    <p class="muted">These links open only for people with access to both workspaces. This report is complete without them.</p></section>`;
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
article{padding:20px;margin-bottom:16px;overflow-wrap:anywhere}.pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:0 24px}.pair p{margin:0;white-space:pre-line}.pair:has(table){grid-template-columns:minmax(0,1fr)}.pair .scroll{margin:12px 0}.pair table{min-width:520px;overflow-wrap:normal}
details{margin-top:16px}summary{cursor:pointer;color:var(--link)}figure{margin:12px 0 0}img{max-width:100%;height:auto;border:1px solid var(--line)}figcaption,.files{font-size:.8rem;color:var(--muted)}li{margin:4px 0;overflow-wrap:anywhere}`;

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
${syncSection()}
<section><h2>What was not verified</h2>${limits()}</section>
</main></body></html>
`;

const out = path.join(root, 'reports', `${runId}.html`);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(`${path.relative(root, out)}\n${verdict}`);
