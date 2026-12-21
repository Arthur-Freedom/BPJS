import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const data = {};
runInNewContext(read('data.js') + ';this.data={HOSPITALS,NODES,BPJS_LABEL,REGISTRY_META};', data);
const { HOSPITALS, NODES, BPJS_LABEL, REGISTRY_META } = data.data;
const snapshot = JSON.parse(read('data/bpjs-registry.json'));
assert.equal(snapshot.regencies.length, 9, 'All nine regencies must be present');
assert.equal(new Set(snapshot.regencies.map(r => r.code)).size, 9, 'Duplicate regency');
assert.equal(snapshot.checkedAt.slice(0, 10), REGISTRY_META.checkedAt, 'Snapshot date mismatch');
const registry = new Map();
for (const area of snapshot.regencies) {
  assert.ok(area.facilities.length, `Empty response for ${area.area}`);
  for (const facility of area.facilities) {
    assert.ok(!registry.has(facility.code), `Duplicate facility ${facility.code}`);
    registry.set(facility.code, { ...facility, area: area.area });
  }
}
assert.equal(registry.size, REGISTRY_META.hospitalCount);
const matched = new Set(), counts = {};
for (const hospital of HOSPITALS) {
  assert.ok(BPJS_LABEL[hospital.bpjs], `Unknown status for ${hospital.name}`);
  counts[hospital.bpjs] = (counts[hospital.bpjs] || 0) + 1;
  if (!['yes', 'emergency'].includes(hospital.bpjs)) continue;
  const entry = registry.get(hospital.registryCode);
  assert.ok(entry, `Missing registry identity for ${hospital.name}`);
  assert.ok(!matched.has(entry.code), `Duplicate mapping for ${hospital.name}`);
  matched.add(entry.code);
  assert.equal(hospital.area, entry.area, `Regency mismatch for ${hospital.name}`);
  assert.equal(hospital.bpjs === 'emergency', /\bUGD\b/i.test(entry.name), `UGD status mismatch for ${hospital.name}`);
}
assert.equal(matched.size, registry.size, 'Registry entries missing from the hospital table');
assert.equal(new Set(HOSPITALS.map(h => h.name)).size, HOSPITALS.length, 'Duplicate hospital name');
const visited = new Set();
function visit(id, ancestors = new Set()) {
  assert.ok(NODES[id], `Missing decision destination ${id}`);
  assert.ok(!ancestors.has(id), `Cycle at ${id}`);
  visited.add(id);
  const node = NODES[id];
  assert.ok(['q', 'out'].includes(node.type));
  if (node.type === 'q') {
    assert.ok(node.options?.length);
    for (const option of node.options) visit(option.next, new Set([...ancestors, id]));
  } else assert.ok(node.title && node.steps?.length);
}
visit('start');
assert.equal(visited.size, Object.keys(NODES).length, 'Unreachable decision branch');
console.log(JSON.stringify({ hospitals: HOSPITALS.length, registryListings: registry.size, counts,
  unverifiedClasses: HOSPITALS.filter(h => !h.cls).length, decisionNodes: visited.size, checkedAt: REGISTRY_META.checkedAt }));

// Every class links to one Ministry profile. BPJS codes belong to a separate registry.
const profiles = new Set();
for (const h of HOSPITALS) {
  if (h.cls === null) {
    assert.equal(h.sirsId, undefined);
    continue;
  }
  assert.match(h.sirsId, /^\d{7}$/);
  assert.ok(!profiles.has(h.sirsId), 'Duplicate SIRS identity ' + h.sirsId);
  profiles.add(h.sirsId);
  assert.ok(['A', 'B', 'C', 'D', 'D PRATAMA'].includes(h.cls));
}
const index = read('index.html');
const report = read('siloam-bali.html');
const siloam = HOSPITALS.find(h => h.registryCode === '0227R005');
assert.equal(siloam.notice.href, '#siloam-bali');
for (const page of [index, report]) assert.ok(page.includes('1 January 2027'));
assert.ok(index.includes('id="siloam-bali"') && index.includes('href="siloam-bali.html"'));

const app = read('app.js');
const calc = app.slice(app.indexOf('const ESTIMATE_DAYS'), app.indexOf('function runCalc'));
const lookup = app.slice(app.indexOf('function matches('), app.indexOf('function renderTable('));
const helpers = {};
runInNewContext(calc + lookup + ';this.helpers={dateResult,matches};', helpers);
const { dateResult, matches } = helpers.helpers;
const baliMidnight = new Date('2026-12-20T16:00:00Z');
assert.equal(dateResult('2026-12-20', 'end', baliMidnight)[0], 'dead');
assert.match(dateResult('2026-12-21', 'end', baliMidnight)[1], /today/);
assert.match(dateResult('2026-12-22', 'end', baliMidnight)[1], /1 day /);
assert.match(dateResult('2026-12-22', 'issue', baliMidnight)[1], /Future/);
assert.match(dateResult('2024-01-01', 'issue', baliMidnight)[1], /30 March 2024/);
assert.match(dateResult('2025-02-29', 'end', baliMidnight)[1], /Check/);
for (const q of ['0227r005', '0227r020', '0231b003']) {
  assert.equal(HOSPITALS.filter(h => matches(h, { q })).length, 1);
}
