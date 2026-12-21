# BPJS

[Open the Bali patient guide](https://arthur-freedom.github.io/BPJS/) · [Siloam Bali and hospital changes](https://arthur-freedom.github.io/BPJS/siloam-bali.html) · [Coverage and payments](https://arthur-freedom.github.io/BPJS/coverage.html) · [Oversight and insurers](https://arthur-freedom.github.io/BPJS/oversight.html) · [Mukti’s transition](https://arthur-freedom.github.io/BPJS/inhealth-transition.html)

An independent English-language guide to JKN referrals in Bali. It includes Indonesian phrases for clinic visits, a referral date checker and a searchable hospital directory. This is an unofficial reference. Confirm coverage with BPJS Kesehatan on 165.

## Local use

Open `index.html` directly or run `python -m http.server 8000 --bind 127.0.0.1` from this directory and visit [the local site](http://127.0.0.1:8000/). The site has no build step or runtime dependencies. GitHub Pages publishes the root of `main`.

## Coverage and evidence

- [Perpres 117/2026](<https://puskesmas-borobudur.magelangkab.go.id/home/detail/perpres-nomor-117-tahun-2026-tentang-jaminan-kesehatan/54>) took effect on 1 December 2026. Articles 57–58 address primary care and referred care. Article 132 schedules the main service reforms 12 months later. The calculator prefers the recorded end date. Its optional 90-day estimate uses [June BPJS guidance](https://rri.co.id/madiun/kesehatan/2528278/permudah-akses-pasien-bpjs-kesehatan-jelaskan-aturan-main-surat-kontrol-dan-rujuk) with the issue date counted as day one. It cannot establish eligibility.
- [Permenkes 16/2024](https://jdih.kemkes.go.id/storage/documents/pdfs/2024permenkes016.pdf) addresses medical need, service capability and accessibility. [Permenkes 6/2026](https://jdih.kemkes.go.id/storage/documents/pdfs/2026permenkes006.pdf) introduced ratings by service. The hospital table links 80 legacy class labels to [Ministry profiles](https://sirs.kemkes.go.id/fo/home/rekap_rs_all?id=0). Two records have no verified profile. Ministry IDs are separate from BPJS codes.
- The [hospital snapshot](data/bpjs-registry.json) covers all nine regions of Bali on **2 November 2026**. The table has 82 selected facilities, including 70 listed without an UGD flag, two flagged UGD, nine absent and one historical first-level record from 26 July. A missing entry or an emergency department flag alone does not establish current contract terms.
- On **21 December 2026**, individual [Aplicares searches](https://faskes.bpjs-kesehatan.go.id/aplicares/#/data-faskes) verified Siloam Bali, Murni Teguh Tuban, the three listed Kasih Ibu branches, BaliMed Denpasar, Giri Asih, Hermina Badung and Famili Husada. Giri Asih had both 0227R018 (UGD) and 0227R020. The December checks supplement the earlier snapshot. A full refresh could not be completed.
- The [hospital report](siloam-bali.html) separates contract announcements from directory listings. Its comparison gives the date, location and source for each change. For Siloam Bali see the [November notice](https://www.nusabali.com/berita/236041/rs-siloam-bali-tak-layani-pasien-bpjs-mulai-2027-tiga-rs-jadi-alternatif) and [December follow-up](https://www.nusabali.com/berita/238806/dua-rs-baru-gabung-kerjasama-bpjs-denpasar-satu-tak-perpanjang). Check for a renewal or a revised handover plan before changing the effective date.
- [Emergency rights](siloam-bali.html#emergency) distinguish every hospital’s duty to treat from the criteria for JKN payment and transfer. See [Health Law 17/2023, art. 174](https://kemkes.go.id/app_asset/file_content_download/UU-Nomor-17-Tahun-2023-fin.pdf#page=76) and Perpres 117/2026, arts. 49, 57, 68, 74 and 84.
- [Coverage and payments](coverage.html) keeps dated enrollment figures separate from active status and continuous on-time payment. Each distribution uses raw counts for bar widths. When updating, verify the sum, denominator, labels, dates and displayed percentages against one source for each bar.
- [Oversight and insurers](oversight.html) compares the February 2026 appointment list with 16 insurers’ named directors, commissioners and direct shareholders. Three older insurer snapshots are listed separately. Check for new appointments and updated disclosures before extending that conclusion. Distinguish past employment, company stakes, suspected fraud, contract action and final judgments.
- [Appointments](oversight.html#appointments) distinguish the president’s role from the minister’s swearing-in ceremony. [Hospital recoveries](oversight.html#recovery) separate civil action, repayments and criminal investigations.
- [Siloam group revenue](siloam-bali.html#payers) compares the same nine months in both years. The group figures do not identify individual hospital payment delays.
- [Career timeline](oversight.html#roles) uses dated records in `oversight.html`. Each move has a stable ID, a direction and a timing classification. `careers.js` filters those records and opens individual links. Preserve the precision of the sources. A shared year cannot establish simultaneous appointments. Keep concurrent insurer posts distinct from a BPJS overlap.
- [The Inhealth transition](inhealth-transition.html) compares the effective resignation date, conflicting meeting records and collective pay disclosures. Keep reported dates separate from any finding by a regulator.
- The [50 million claim](coverage.html#inactive) compares remarks made on different dates. Use the April 2026 proportions only for the April total.
- The [Bali accounts](siloam-bali.html#accounts) compare the Denpasar segment in note 36 of the September 2026 interim filing. Preserve the nine-month comparison and distinguish all-payer revenue, claims and cash received. For ownership, check for a closing notice or merger approval before treating the October 2026 conditional Inhealth agreement as complete.

## Maintenance

`data.js` contains hospital records, guided paths, common claims and policy dates. `app.js` renders the interactive guide. All five pages use `theme.js`, `navigation.js` and `styles.css`. The Bali patient guide is the homepage. The Reports menu links the four reports, with expandable source lists beneath each topic. `ownership.js` displays Inhealth share transfers and sorts insurer records. Keep the stake values in the table’s meters in sync with the cited percentages. Keep conditional deals separate from completed transactions. Verify each year’s slices total 100% and reconcile both sides to the cited disclosures. `charts.js` builds interactive comparisons from the tables in the coverage and hospital reports. Update the counts in the group rows whenever you update their totals. The national reference line divides total active members by total enrollment across all six groups. The only preference saved by the site is the selected theme. Guided outcomes use URL fragments, so check the URL before sharing a link.

Run these checks with Node.js 20 or newer.

```sh
node --check data.js
node --check app.js
node --check theme.js
node tools/check-data.mjs
```

The historic endpoint in `tools/refresh-registry.mjs` returned HTTP 404 on 21 December. Use the public directory for individual checks. The utility can only produce an ignored review candidate. Before replacing the snapshot, check all nine responses, compare facility codes and UGD flags, review duplicate facilities with different codes and update the dates, labels and counts together. Never interpret a failed lookup as removal.

## Design context

The guide is for JKN members and families arranging a visit in Bali, often on a phone at the hospital. Keep the voice calm, direct and specific. Put the next action first. Separate dates printed on a record from estimates and distinguish announcements from completed changes. Use the existing high-contrast type, responsive tables, light and dark themes, text status labels and keyboard navigation.
