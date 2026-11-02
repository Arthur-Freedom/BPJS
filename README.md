# BPJS Referral Map — Bali

An interactive reference for the BPJS Kesehatan referral system as it actually behaves in Bali:
which hospital your referral can reach, why your Faskes sometimes can't select the one you want,
and what to do when it can't.

Static site. No build step, no dependencies, no backend.

## Run it

```bash
cd bpjs-bali-referral
python -m http.server 8000
```

Then open <http://localhost:8000>.

## What's in it

| Section | What it does |
|---|---|
| **Work out your path** | Decision engine — up to five questions, ends in a concrete action list plus the exact Indonesian sentences to say at the counter |
| **Is my referral still alive?** | Enter the issue date, get the 90-day expiry, days remaining, and what to do at each stage |
| **Hospital lookup** | 82 Bali hospitals with legacy class, facility category and dated Aplicares status — searchable by regency, class and registry status |
| **The two letters** | Surat Rujukan vs Surat Kontrol, and why the difference is the whole game |
| **What people get wrong** | Five circulating claims, fact-checked |
| **What changed in 2026** | KRIS, competency-based referral, Permenkes 6/2026 |

## Files

```
index.html    structure
styles.css    all styling (light + dark, no framework)
data.js       hospital table, decision tree, myths, timeline
app.js        decision engine, calculator, filtering, theme, scrollspy
```

Hospital rows, the decision tree and the timeline live in `data.js`. The reviewed public
registry snapshot is in `data/bpjs-registry.json`; explanatory copy also lives in `index.html`.

## Accuracy

Hospital classes reflect the legacy Kemenkes A/B/C/D system, which
[Permenkes 6/2026](https://jdih.kemkes.go.id/storage/documents/pdfs/2026permenkes006.pdf)
abolished with effect from 12 June 2026 (signed 4 June, promulgated 12 June) in favour of
per-service ratings (paripurna / utama / madya / dasar), with a two-year transition.
Retained letter classes are historical context, not current service-capability verification.
The table no longer derives a referral tier from a letter class. [Permenkes 16/2024](https://www.peraturan.go.id/files/permenkes-no-16-tahun-2024.pdf)
bases referrals on medical need, capability and accessibility; the referring clinician and
BPJS determine the applicable route.

The ranked causes for "the hospital isn't in the dropdown" are inferred from BPJS's documented
mapping / capacity / competency mechanism. BPJS does not publish a list of dropout reasons for
the operator UI.

### The BPJS column

The hospital registry was queried on **2 November 2026** across all nine Bali regencies:

```
POST faskes.bpjs-kesehatan.go.id/aplicares/Peta/getDataKetersediaanFaskes
{"param":"9","jnsppk":"R","kdprop":"<regency>"}
```

Bali regency codes: `0225` Jembrana, `0226` Tabanan, `0227` Badung, `0228` Gianyar,
`0229` Klungkung, `0230` Bangli, `0231` Karangasem, `0232` Buleleng, `0233` Denpasar.
That sweep returned **72 hospital listings**, up from 70 in the July snapshot. It adds
**RS Hermina Badung** (`0227R019`) and **RSU Warmadewa** (`0228R011`). Their legacy classes
have not been independently verified. All 72 listings have an explicit reviewed registry-code
mapping in the table. The separate Kubu FKTP entry remains dated **26 July 2026**; the November
hospital sweep cannot reverify a first-level registration.

| Value | Meaning | Count |
|---|---|---|
| **Listed** | In the November hospital snapshot, without an UGD flag | 70 |
| **Not listed** | Not found in that snapshot; confirm current contract status | 9 |
| **UGD** | Hospital entry carries an `(UGD)` flag; confirm planned-care eligibility | 2 |
| **FKTP (Jul)** | First-level registration last checked in July | 1 |

**Do not infer partnership from ownership.** Government ownership does not imply a contract:
RSUD Giri Asih and RSUD Suwiti are both government hospitals listed with an UGD flag. An earlier
version of this file used a "government ⇒ partnered" rule and got two rows wrong, including
RS Kasih Ibu Denpasar, which left BPJS on 31 Dec 2016 and was marked as a recommended
destination. Re-run the sweep rather than guessing.

### Known limits

- The list covers hospitals people ask about. It is **not** every facility in Bali.
- Classes for 15 rows are unverified and render as `—`.
- A registry listing is not a guarantee that a specialty is available or a referral will be accepted.
  Absence from the snapshot alone does not prove that a current contract is absent.
- The ranked causes for "the hospital isn't in the dropdown" derive from the determinants in
  Permenkes 16/2024 Pasal 2, 4, 5 and 9. Which one fired in a given case is not published.
- The [25 September Bandung announcement](https://www.kemkes.go.id/id/pangkas-antrian-kemenkes-uji-coba-sistem-rujukan-jkn-tanpa-jenjang-di-kota-bandung)
  and [2 October Muara Enim announcement](https://www.kemkes.go.id/eng/kemenkes-uji-coba-reformasi-jkn-di-muara-enim-pasien-tak-perlu-lagi-rujukan-berjenjang)
  describe pilot preparations in those locations plus Makassar and Tulungagung. They make the
  12-month pilot conditional on the relevant Perpres being signed, with evaluation before
  national implementation. They do not establish a Bali rollout date.

### Refresh and validate

With Node.js 20 or newer:

```sh
node tools/refresh-registry.mjs
node tools/check-data.mjs
node --check app.js
node --check data.js
```

Refresh writes `data/bpjs-registry.candidate.json` only after all nine nonempty responses
validate. It never changes published status automatically. Review each added/removed identity,
UGD flag and mapping; then replace the snapshot and update the dates and counts in `data.js`,
`index.html` and this README. Do not turn a timeout or empty response into “not listed”.
`check-data.mjs` verifies all registry identities, regencies, UGD flags, date consistency and
decision-tree destinations. It also reports actual row counts; older README totals were inaccurate.

Unofficial. Not medical or legal advice. Verify anything that matters with **BPJS 165**,
[faskes.bpjs-kesehatan.go.id](https://faskes.bpjs-kesehatan.go.id) for current partnership status,
or [sirs.kemkes.go.id](https://sirs.kemkes.go.id) for registered class.

Hospital snapshot and pilot update reviewed 2 November 2026. Other appointment and letter
guidance remains the earlier reference material and needs confirmation with the treating facility.
