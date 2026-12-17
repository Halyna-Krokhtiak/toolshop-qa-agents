// Shared parsing helpers for validate.mjs and report.mjs. No dependencies.
import fs from 'node:fs';
import path from 'node:path';

export const MODULES = ['auth', 'catalog', 'product', 'cart', 'checkout', 'contact'];
export const ENVIRONMENTS = ['clean', 'with-bugs'];
export const SEVERITIES = ['Critical', 'Major', 'Minor', 'Trivial'];
export const CASE_STATUSES = ['Pass', 'Fail', 'Flaky', 'Blocked'];
export const CLASSIFICATIONS = ['Defect', 'Version difference', 'Test issue'];
export const RUN_ID = /^\d{8}-\d{4}$/;

export function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) args._.push(argv[i]);
    else if (argv[i + 1] && !argv[i + 1].startsWith('--')) args[argv[i].slice(2)] = argv[++i];
    else args[argv[i].slice(2)] = true;
  }
  return args;
}

export const splitIds = (value) => String(value ?? '').split(',').map((s) => s.trim()).filter(Boolean);
export const normalise = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
export const moduleOf = (id) => (/^(?:REQ|TC)-([A-Z]+)-\d{3}$/.exec(id)?.[1] ?? '').toLowerCase();

export function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, ''));
}

function fields(text) {
  const out = {};
  for (const m of text.matchAll(/^- ([A-Z][A-Za-z ]*):[ \t]*(.*)$/gm)) out[m[1]] ??= m[2].trim();
  return out;
}

// Splits a Markdown file into "### <ID>: <title>" sections.
function sections(file) {
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  return text.split(/^### /m).slice(1).map((chunk) => {
    const newline = chunk.indexOf('\n');
    const heading = (newline < 0 ? chunk : chunk.slice(0, newline)).trim();
    const body = newline < 0 ? '' : chunk.slice(newline + 1);
    const colon = heading.indexOf(':');
    return {
      id: (colon < 0 ? heading : heading.slice(0, colon)).trim(),
      title: colon < 0 ? '' : heading.slice(colon + 1).trim(),
      body,
      fields: fields(body),
      file,
    };
  });
}

function loadDocs(root, folder, onlyModule) {
  const dir = path.join(root, 'docs', folder);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort()
    .map((f) => ({ module: f.slice(0, -3), file: path.join(dir, f) }))
    .filter((f) => !onlyModule || f.module === onlyModule)
    .flatMap((f) => sections(f.file).map((s) => ({ ...s, module: f.module })));
}

export function loadRequirements(root, onlyModule) {
  return loadDocs(root, 'requirements', onlyModule).map((r) => ({
    ...r,
    clauses: [...r.body.matchAll(/^\*\*(Given|When|Then|And)\*\*[ \t]*(.*)$/gm)]
      .map((m) => ({ keyword: m[1], text: m[2].trim() })),
  }));
}

export function loadTestCases(root, onlyModule) {
  return loadDocs(root, 'test-cases', onlyModule).map((t) => ({
    ...t,
    requirements: splitIds(t.fields.Requirement),
    steps: t.body.split('\n').filter((line) => /^\|\s*\d+\s*\|/.test(line)).map((line) => {
      const cells = line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/)
        .map((c) => c.trim().replaceAll('\\|', '|'));
      return { number: Number(cells[0]), action: cells[1] ?? '', expected: cells[2] ?? '', cells: cells.length };
    }),
  }));
}

export function listRuns(root) {
  const dir = path.join(root, 'results');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((d) => RUN_ID.test(d)).sort();
}

export function loadBugs(root, runId) {
  const dir = path.join(root, 'results', runId, 'bugs');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => {
    const text = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n');
    const heading = /^# (BUG-\d{3}): (.+)$/m.exec(text);
    const part = (name) => (new RegExp(`^## ${name}\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'm').exec(text)?.[1] ?? '').trim();
    const f2 = fields(text);
    return {
      file: path.join(dir, f),
      fileId: f.slice(0, -3),
      id: heading?.[1] ?? '',
      title: heading?.[2].trim() ?? '',
      severity: f2.Severity ?? '',
      testCases: splitIds(f2['Test case']),
      requirements: splitIds(f2.Requirement),
      environment: f2.Environment ?? '',
      role: f2.Role ?? '',
      browser: f2.Browser ?? '',
      reproducibility: f2.Reproducibility ?? '',
      evidence: splitIds(f2.Evidence),
      steps: part('Steps to reproduce'),
      expected: part('Expected result'),
      actual: part('Actual result'),
    };
  });
}

export function loadRun(root, runId) {
  const dir = path.join(root, 'results', runId);
  const results = [];
  for (const environment of ENVIRONMENTS) {
    const envDir = path.join(dir, environment);
    if (!fs.existsSync(envDir)) continue;
    for (const f of fs.readdirSync(envDir).filter((n) => n.endsWith('.json')).sort()) {
      const file = path.join(envDir, f);
      const data = readJson(file);
      if (!Array.isArray(data)) throw new Error(`${file}: expected a JSON array`);
      for (const r of data) results.push({ ...r, _module: f.slice(0, -5), _environment: environment, _file: file });
    }
  }
  const triageFile = path.join(dir, 'triage.json');
  return {
    runId,
    plan: readJson(path.join(dir, 'plan.json')),
    triage: fs.existsSync(triageFile) ? readJson(triageFile) : [],
    results,
    bugs: loadBugs(root, runId),
  };
}

export function count(results) {
  const c = { total: results.length, Pass: 0, Fail: 0, Flaky: 0, Blocked: 0 };
  for (const r of results) c[r.status] = (c[r.status] ?? 0) + 1;
  c.executed = c.Pass + c.Fail + c.Flaky;
  c.passRate = c.executed ? Math.round((c.Pass / c.executed) * 100) : null;
  return c;
}
