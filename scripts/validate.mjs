// Usage: node scripts/validate.mjs [requirements|test-cases|results] [--module <name>] [--run <run-id>]
// Without a stage: requirements, test cases and the latest run. Exit code 1 when there are errors.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  MODULES, ENVIRONMENTS, SEVERITIES, CASE_STATUSES, CLASSIFICATIONS, BLOCKED_BY, FULL_MODES, RUN_ID,
  parseArgs, splitIds, normalise, moduleOf, loadRequirements, loadTestCases, loadBugs, loadRun, listRuns, count, exitCriteria, triageReviewOf,
} from './lib.mjs';

const args = parseArgs(process.argv.slice(2));
const root = path.resolve(args.root ?? '.');
const stage = args._[0] ?? 'all';
const onlyModule = args.module;
if (!['all', 'requirements', 'test-cases', 'results'].includes(stage)) fatal(`Unknown stage "${stage}"`);
if (onlyModule && !MODULES.includes(onlyModule)) fatal(`Unknown module "${onlyModule}"`);

const PRIORITIES = ['P1', 'P2', 'P3'];
const SOURCES = ['Observed', 'Expected standard', 'Assumption'];
const TYPES = ['Positive', 'Negative', 'Boundary'];
const TECHNIQUES = ['Equivalence partitioning', 'Boundary value', 'Decision table', 'State transition', 'Error guessing'];
const ROLES = ['Guest', 'Customer'];
const STEP_STATUSES = ['Pass', 'Fail', 'Blocked', 'Not run'];
const VAGUE = /\b(correct(ly)?|proper(ly)?|fast|quick(ly)?|appropriate(ly)?|user-friendly|intuitive(ly)?|seamless(ly)?|smooth(ly)?|as expected)\b/i;

const errors = [];
const warnings = [];
const error = (where, message) => errors.push(`${where}: ${message}`);
const warn = (where, message) => warnings.push(`${where}: ${message}`);

function fatal(message) {
  console.error(message);
  process.exit(2);
}
function oneOf(where, name, value, allowed) {
  if (!allowed.includes(value)) error(where, `${name} is "${value ?? ''}", expected one of: ${allowed.join(', ')}`);
}
function checkIds(items, prefix) {
  const seen = new Map();
  for (const item of items) {
    const file = path.relative(root, item.file);
    if (!MODULES.includes(item.module)) error(file, 'unknown module name');
    if (!new RegExp(`^${prefix}-${item.module.toUpperCase()}-\\d{3}$`).test(item.id)) error(file, `invalid ID "${item.id}"`);
    if (seen.has(item.id)) error(item.id, `duplicate ID in ${file} and ${seen.get(item.id)}`);
    seen.set(item.id, file);
    if (!item.title) error(item.id, 'title is missing');
  }
}

const requirements = loadRequirements(root, onlyModule);
const testCases = loadTestCases(root, onlyModule);

function checkRequirements() {
  if (!requirements.length) error('requirements', 'no requirements found');
  checkIds(requirements, 'REQ');
  for (const r of requirements) {
    oneOf(r.id, 'Priority', r.fields.Priority, PRIORITIES);
    oneOf(r.id, 'Source', r.fields.Source, SOURCES);
    if (!r.fields.Rationale) error(r.id, 'Rationale is missing');
    const order = r.clauses.map((c) => c.keyword).join(' ');
    if (!/^Given When Then( And)*$/.test(order)) error(r.id, `clauses are "${order}", expected Given, When, Then and optional And after Then`);
    for (const c of r.clauses) {
      if (!c.text) error(r.id, `${c.keyword} is empty`);
      if (c.keyword === 'Given') continue;
      // Quoted text is the site's own wording, so it is not checked.
      const vague = VAGUE.exec(c.text.replace(/"[^"]*"|“[^”]*”/g, ''));
      if (vague) error(r.id, `vague word "${vague[0]}" in ${c.keyword}`);
    }
  }
}

function checkTestCases() {
  if (!testCases.length) error('test-cases', 'no test cases found');
  checkIds(testCases, 'TC');
  const known = new Set(requirements.map((r) => r.id));
  for (const t of testCases) {
    oneOf(t.id, 'Priority', t.fields.Priority, PRIORITIES);
    oneOf(t.id, 'Type', t.fields.Type, TYPES);
    oneOf(t.id, 'Technique', t.fields.Technique, TECHNIQUES);
    oneOf(t.id, 'Role', t.fields.Role, ROLES);
    for (const name of ['Preconditions', 'Test data']) if (!t.fields[name]) error(t.id, `${name} is missing`);
    if (!t.requirements.length) error(t.id, 'Requirement is missing');
    for (const id of t.requirements) {
      if (!known.has(id) && (!onlyModule || moduleOf(id) === onlyModule)) error(t.id, `refers to unknown requirement ${id}`);
    }
    if (!t.steps.length) error(t.id, 'has no steps');
    t.steps.forEach((s, i) => {
      if (s.number !== i + 1) error(t.id, `step ${s.number} is out of order`);
      if (s.cells !== 3) error(t.id, `step ${s.number} has ${s.cells} cells, expected 3`);
      if (!s.action) error(t.id, `step ${s.number} has no action`);
      if (!s.expected) error(t.id, `step ${s.number} has no expected result`);
    });
  }
  for (const r of requirements) {
    const cases = testCases.filter((t) => t.requirements.includes(r.id));
    if (!cases.length) error(r.id, 'is not covered by any test case');
    else if (r.fields.Priority === 'P1' && !cases.some((t) => t.fields.Type !== 'Positive')) warn(r.id, 'P1 without a negative or boundary case');
  }
}

// Differences between a recorded result and a version of its case.
function caseDifferences(r, steps, test) {
  const list = [];
  if (splitIds(r.requirementId).join() !== test.requirements.join()) list.push(`requirementId is "${r.requirementId}"`);
  if (r.role !== test.fields.Role) list.push(`role is "${r.role}", the case says "${test.fields.Role}"`);
  if (r.status !== 'Blocked' && steps.length !== test.steps.length) list.push(`has ${steps.length} steps, the case has ${test.steps.length}`);
  for (const s of steps) {
    const original = test.steps.find((x) => x.number === s.number);
    if (!original) list.push(`step ${s.number} is not in the case`);
    else if (normalise(s.expected) !== normalise(original.expected)) list.push(`step ${s.number}: expected result differs from the case`);
  }
  return list;
}

// The case as it was when the results of this module were first committed. Results are never
// edited, so a case that was changed after the run is compared with the version that was run.
const versions = new Map();
function executedVersion(runId, environment, module, id) {
  const resultFile = `results/${runId}/${environment}/${module}.json`;
  if (!versions.has(resultFile)) {
    const git = (...a) => spawnSync('git', ['-C', root, ...a], { encoding: 'utf8' });
    const commit = (git('log', '--diff-filter=A', '--format=%h', '--', resultFile).stdout ?? '').trim().split('\n').at(-1);
    const old = commit ? git('show', `${commit}:./docs/test-cases/${module}.md`) : null;
    let cases = [];
    if (old?.status === 0) {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'toolshop-validate-'));
      fs.mkdirSync(path.join(dir, 'docs', 'test-cases'), { recursive: true });
      fs.writeFileSync(path.join(dir, 'docs', 'test-cases', `${module}.md`), old.stdout);
      cases = loadTestCases(dir);
      fs.rmSync(dir, { recursive: true });
    }
    versions.set(resultFile, { commit, cases });
  }
  const { commit, cases } = versions.get(resultFile);
  return { commit, test: cases.find((t) => t.id === id) };
}

function checkResults(runId) {
  let run;
  try {
    run = loadRun(root, runId);
  } catch (e) {
    return error(`results/${runId}`, e.message);
  }
  const { plan, triage, bugs } = run;
  if (plan.runId !== runId) error('plan.json', `runId is "${plan.runId}", expected "${runId}"`);
  const results = run.results.filter((r) => !onlyModule || r._module === onlyModule);
  const exists = (file) => typeof file === 'string' && fs.existsSync(path.join(root, file));
  const caseById = new Map(testCases.map((t) => [t.id, t]));
  const key = (environment, id) => `${environment}/${id}`;
  const byKey = new Map();

  for (const r of results) {
    const where = key(r._environment, r.testCaseId);
    if (byKey.has(where)) error(where, 'has more than one result');
    byKey.set(where, r);
    if (!plan.assignments?.[r._environment]?.includes(r.testCaseId)) error(where, 'has a result but was not assigned');
    if (r.environment !== r._environment) error(where, `environment is "${r.environment}"`);
    if (moduleOf(r.testCaseId) !== r._module) error(where, `is stored in ${r._module}.json`);
    oneOf(where, 'status', r.status, CASE_STATUSES);

    const steps = Array.isArray(r.steps) ? r.steps : [];
    const evidence = Array.isArray(r.evidence) ? r.evidence : [];
    const test = caseById.get(r.testCaseId);
    if (!test) error(where, 'test case does not exist');
    else {
      const differences = caseDifferences(r, steps, test);
      const old = differences.length ? executedVersion(runId, r._environment, r._module, r.testCaseId) : null;
      if (old?.test && !caseDifferences(r, steps, old.test).length) warn(where, `the case was changed after this run; checked against its version in commit ${old.commit}`);
      else for (const d of differences) error(where, d);
    }
    for (const s of steps) {
      oneOf(where, `step ${s.number} status`, s.status, STEP_STATUSES);
      if (['Pass', 'Fail'].includes(s.status) && !normalise(s.actual)) error(where, `step ${s.number} has no actual result`);
    }

    for (const file of evidence) {
      if (!exists(file)) error(where, `screenshot not found: ${file}`);
      else if (!path.posix.basename(file).startsWith(`${runId}_${r._environment}_${r.testCaseId}_step`)) error(where, `screenshot name does not match the case: ${file}`);
    }
    if (r.status !== 'Blocked') {
      if (!evidence.length) error(where, `${r.status} without a screenshot`);
      for (const name of ['startedAt', 'finishedAt']) if (Number.isNaN(Date.parse(r[name] ?? ''))) error(where, `${name} is not a valid time`);
    } else {
      if (!normalise(r.notes)) error(where, 'Blocked without a reason in notes');
      oneOf(where, 'blockedBy', r.blockedBy, BLOCKED_BY);
      if (r.role === 'Customer' && r.blockedBy !== 'Planned limit') error(where, 'Customer case must be blocked by Planned limit');
    }
    if (r.status === 'Pass' && steps.some((s) => s.status !== 'Pass')) error(where, 'Pass, but not every step passed');
    if (r.status === 'Fail' && !steps.some((s) => s.status === 'Fail')) error(where, 'Fail, but no step failed');
    if (['Fail', 'Flaky'].includes(r.status) && !(r.attempts >= 2)) error(where, `${r.status} needs two attempts`);
  }

  for (const environment of ENVIRONMENTS) {
    for (const id of plan.assignments?.[environment] ?? []) {
      if ((!onlyModule || moduleOf(id) === onlyModule) && !byKey.has(key(environment, id))) error(key(environment, id), 'was assigned but has no result');
    }
  }

  if (FULL_MODES.includes(plan.mode) && !onlyModule) {
    for (const r of requirements) if (!plan.requirementIds?.includes(r.id)) error('plan.json', `requirementIds does not list ${r.id}`);
    for (const t of testCases) {
      if (!plan.assignments?.clean?.includes(t.id)) error('plan.json', `${t.id} is not assigned to clean`);
      if (t.fields.Priority !== 'P3' && !plan.assignments?.['with-bugs']?.includes(t.id)) error('plan.json', `${t.id} is not assigned to with-bugs`);
    }
  }

  const bugById = new Map(bugs.map((b) => [b.id, b]));
  const triaged = new Set();
  for (const t of triage) {
    if (onlyModule && moduleOf(t.testCaseId) !== onlyModule) continue;
    const where = `triage ${key(t.environment, t.testCaseId)}`;
    if (triaged.has(where)) error(where, 'is listed twice');
    triaged.add(where);
    if (byKey.get(key(t.environment, t.testCaseId))?.status !== 'Fail') error(where, 'does not refer to a Fail');
    oneOf(where, 'classification', t.classification, CLASSIFICATIONS);
    if (!t.rationale) error(where, 'rationale is missing');
    if (t.classification === 'Defect') {
      if (!t.bugIds.length) error(where, 'no bug ID');
      for (const id of t.bugIds) {
        const bug = bugById.get(id);
        if (!bug) error(where, `bug report "${id}" not found`);
        else if (!bug.testCases.includes(t.testCaseId)) error(where, `${id} does not list this test case`);
      }
    } else if (t.bugIds.length) error(where, `${t.classification} must not have a bug`);
  }
  for (const [where, r] of byKey) if (r.status === 'Fail' && !triaged.has(`triage ${where}`)) error(where, 'Fail is not triaged');

  const earlier = listRuns(root).filter((id) => id < runId).flatMap((id) => loadBugs(root, id).map((b) => ({ ...b, run: id })));
  for (const b of bugs) {
    if (onlyModule && !b.testCases.some((id) => moduleOf(id) === onlyModule)) continue;
    const where = b.id || path.relative(root, b.file);
    if (b.id !== b.fileId) error(where, `heading and file name differ (${b.fileId})`);
    oneOf(where, 'Severity', b.severity, SEVERITIES);
    for (const name of ['title', 'environment', 'role', 'browser', 'reproducibility', 'steps', 'expected', 'actual']) if (!b[name]) error(where, `${name} is missing`);
    if (!triage.some((t) => t.bugIds.includes(b.id))) error(where, 'is not used in triage.json');
    for (const id of b.testCases) if (!triage.some((t) => t.testCaseId === id && t.bugIds.includes(b.id))) error(where, `lists ${id}, but triage.json does not link them`);
    const reqs = new Set(b.testCases.flatMap((id) => caseById.get(id)?.requirements ?? []));
    if (!b.requirements.length) error(where, 'Requirement is missing');
    for (const id of b.requirements) if (!reqs.has(id)) error(where, `${id} is not linked to its test cases`);
    if (!b.evidence.length) error(where, 'has no screenshot');
    for (const file of b.evidence) if (!exists(file)) error(where, `screenshot not found: ${file}`);
    const before = earlier.find((x) => x.id === b.id);
    if (before && !before.testCases.some((id) => b.testCases.includes(id))) error(where, `ID was used for another defect in run ${before.run}`);
  }

  const reviewSeen = new Set();
  for (const r of run.review) {
    const where = `triage-review ${key(r.environment, r.testCaseId)}`;
    if (reviewSeen.has(where)) error(where, 'is listed twice');
    reviewSeen.add(where);
    oneOf(where, 'leadClassification', r.leadClassification, CLASSIFICATIONS);
    oneOf(where, 'ownerClassification', r.ownerClassification, CLASSIFICATIONS);
    if (r.leadClassification !== r.ownerClassification && !normalise(r.comment)) error(where, 'disagreement without a comment');
    const t = triage.find((x) => x.environment === r.environment && x.testCaseId === r.testCaseId);
    if (!t) error(where, 'is not in triage.json');
    else if (t.classification !== r.ownerClassification) error(where, `triage.json says "${t.classification}", the owner decided "${r.ownerClassification}"`);
  }
  if (FULL_MODES.includes(plan.mode) && !onlyModule) {
    const { pending } = triageReviewOf(run);
    for (const x of pending) warn('triage review pending', `${x.key} (${x.lead})`);
    if (pending.length && run.detection) error('detection.json', 'was added before the triage review was finished');
  }

  if (run.detection) {
    const expected = run.detection.expected ?? [];
    if (!/^[0-9a-f]{64}$/i.test(plan.benchmarkSha256 ?? '')) error('detection.json', 'plan.json has no valid benchmarkSha256, so the list was not fixed before the run');
    else if (run.detection.benchmarkSha256?.toLowerCase() !== plan.benchmarkSha256.toLowerCase()) error('detection.json', 'benchmarkSha256 differs from plan.json: the list changed after the run started');
    const seen = new Set();
    for (const x of expected) {
      if (!/^EXP-\d{3}$/.test(x.id ?? '')) error('detection.json', `invalid ID "${x.id}"`);
      if (seen.has(x.id)) error('detection.json', `duplicate ID ${x.id}`);
      seen.add(x.id);
      if (typeof x.inScope !== 'boolean') error('detection.json', `${x.id}: inScope must be true or false`);
      if (x.inScope) oneOf(`detection.json ${x.id}`, 'module', x.module, MODULES);
      if (!Array.isArray(x.bugIds)) error('detection.json', `${x.id}: bugIds must be a list`);
      else for (const id of x.bugIds) if (!bugById.has(id)) error('detection.json', `${x.id} refers to unknown ${id}`);
    }
  } else if (plan.benchmarkSha256) warn('detection.json', 'not added yet, detection rate is not measured');

  if (FULL_MODES.includes(plan.mode) && !onlyModule) {
    for (const c of exitCriteria(run, new Map(requirements.map((r) => [r.id, r.fields.Priority])))) {
      if (!c.met) warn('exit criterion not met', `${c.name}: ${c.value === null ? 'not measured' : `${c.value.toFixed(1)}%`}, threshold ${c.atLeast ? '>=' : '<='} ${c.limit}%`);
    }
  }

  for (const environment of ENVIRONMENTS) {
    const c = count(results.filter((r) => r._environment === environment));
    if (c.total) console.log(`Run ${runId}, ${environment}: ${c.total} results: ${c.Pass} Pass, ${c.Fail} Fail, ${c.Flaky} Flaky, ${c.Blocked} Blocked`);
  }
  console.log(`Bug reports: ${bugs.length}`);
}

if (stage === 'all' || stage === 'requirements') checkRequirements();
if (stage === 'all' || stage === 'test-cases') checkTestCases();
console.log(`Requirements: ${requirements.length}, test cases: ${testCases.length}${onlyModule ? ` (module ${onlyModule})` : ''}`);
if (stage === 'all' || stage === 'results') {
  const runId = args.run ?? listRuns(root).at(-1);
  if (runId && !RUN_ID.test(runId)) fatal(`Invalid run ID "${runId}"`);
  if (runId) checkResults(runId);
  else if (stage === 'results') error('results', 'no runs found');
  else warn('results', 'no runs yet');
}

for (const w of warnings) console.log(`WARNING  ${w}`);
for (const e of errors) console.log(`ERROR    ${e}`);
console.log(`${errors.length} errors, ${warnings.length} warnings`);
process.exitCode = errors.length ? 1 : 0;
