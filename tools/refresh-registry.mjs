import { writeFile } from 'node:fs/promises';

// Produce a review candidate only. Never silently turn a failed/partial fetch
// into changed partnership status, or publish an unmatched hospital identity.
const source = 'https://faskes.bpjs-kesehatan.go.id/aplicares/Peta/getDataKetersediaanFaskes';
const regencies = [
  ['0225', 'Jembrana'], ['0226', 'Tabanan'], ['0227', 'Badung'], ['0228', 'Gianyar'],
  ['0229', 'Klungkung'], ['0230', 'Bangli'], ['0231', 'Karangasem'], ['0232', 'Buleleng'], ['0233', 'Denpasar'],
];
const result = [];
const seen = new Set();
for (const [code, area] of regencies) {
  const response = await fetch(source, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ param: '9', jnsppk: 'R', kdprop: code }), signal: AbortSignal.timeout(25000) });
  if (!response.ok) throw new Error(`${area}: HTTP ${response.status}; existing snapshot unchanged`);
  const rows = await response.json();
  if (!Array.isArray(rows) || !rows.length) throw new Error(`${area}: empty or malformed response`);
  const facilities = rows.map(row => {
    if (typeof row.kdppk !== 'string' || typeof row.nmppk !== 'string' || !row.nmppk.trim() || row.jnsppk !== 'R' || seen.has(row.kdppk)) {
      throw new Error(`${area}: malformed or duplicate facility`);
    }
    seen.add(row.kdppk);
    return { code: row.kdppk, name: row.nmppk.trim() };
  });
  result.push({ code, area, facilities });
  console.log(`${area}: ${facilities.length}`);
}
const target = new URL('../data/bpjs-registry.candidate.json', import.meta.url);
await writeFile(target, JSON.stringify({ checkedAt: new Date().toISOString(), source, regencies: result }, null, 2) + '\n');
console.log(`Saved ${seen.size} listings to ${target.pathname}. Review identities and dates before replacing the published snapshot.`);
