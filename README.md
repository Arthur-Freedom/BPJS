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
| **Hospital lookup** | 79 Bali hospitals with Kemenkes class, referral tier, and registry-verified BPJS status — searchable, filterable by regency, class and BPJS status |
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

All content lives in `data.js`. To correct a hospital class or add a branch to the decision
tree, edit that file only — nothing else needs to change.

## Accuracy

Hospital classes reflect the legacy Kemenkes A/B/C/D system, which
[Permenkes 6/2026](https://jdih.kemkes.go.id/storage/documents/pdfs/2026permenkes006.pdf)
abolished with effect from 12 June 2026 (signed 4 June, promulgated 12 June) in favour of
per-service ratings (paripurna / utama / madya / dasar). There is a two-year transition to 12 June 2028, and the letter classes are still what hospitals
and P-Care use in practice.

The ranked causes for "the hospital isn't in the dropdown" are inferred from BPJS's documented
mapping / capacity / competency mechanism. BPJS does not publish a list of dropout reasons for
the operator UI.

### The BPJS column

Every value was checked on **26 July 2026** against BPJS's own Aplicares registry — the data
behind faskes.bpjs-kesehatan.go.id:

```
POST faskes.bpjs-kesehatan.go.id/aplicares/Peta/getDataKetersediaanFaskes
{"param":"9","jnsppk":"R","kdprop":"<regency>"}
```

Bali regency codes: `0225` Jembrana, `0226` Tabanan, `0227` Badung, `0228` Gianyar,
`0229` Klungkung, `0230` Bangli, `0231` Karangasem, `0232` Buleleng, `0233` Denpasar.
That sweep returned **70 contracted FKRTL across Bali**.

| Value | Meaning | Count |
|---|---|---|
| **Yes** | In the FKRTL registry — can receive a referral | 68 |
| **No** | Not in the registry | 8 |
| **ER only** | In the registry flagged `(UGD)` — emergency only | 2 |
| **Tingkat 1** | Registered as a first-tier facility, not a referral hospital | 1 |

**Do not infer partnership from ownership.** Government ownership does not imply a contract:
RSUD Giri Asih and RSUD Suwiti are both government hospitals listed emergency-only. An earlier
version of this file used a "government ⇒ partnered" rule and got two rows wrong, including
RS Kasih Ibu Denpasar, which left BPJS on 31 Dec 2016 and was marked as a recommended
destination. Re-run the sweep rather than guessing.

### Known limits

- The list covers hospitals people ask about. It is **not** every facility in Bali.
- Classes for 14 rows are unverified and render as `—`; their BPJS status is still registry-verified.
- The ranked causes for "the hospital isn't in the dropdown" derive from the determinants in
  Permenkes 16/2024 Pasal 2, 4, 5 and 9. Which one fired in a given case is not published.
- The competency-based referral reform is **announced, not in force** — the enabling Perpres was
  still unsigned as of 26 July 2026. The tiered ladder remains the live rule.

Unofficial. Not medical or legal advice. Verify anything that matters with **BPJS 165**,
[faskes.bpjs-kesehatan.go.id](https://faskes.bpjs-kesehatan.go.id) for current partnership status,
or [sirs.kemkes.go.id](https://sirs.kemkes.go.id) for registered class.

Last reviewed 26 July 2026.
