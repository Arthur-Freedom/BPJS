/* Reference data for the BPJS referral map.

   Hospital classes are the legacy Kemenkes A/B/C/D system. Permenkes 6/2026 was
   signed 4 Jun 2026 and promulgated 12 Jun 2026, replacing classes with
   per-service ratings (paripurna/utama/madya/dasar). The transition runs to
   12 Jun 2028. Retained letters are historical context, not routing rules.

   Hospital listings were checked on 2 Nov 2026 against BPJS's
   own Aplicares registry (the data behind faskes.bpjs-kesehatan.go.id):
     POST faskes.bpjs-kesehatan.go.id/aplicares/Peta/getDataKetersediaanFaskes
     {"param":"9","jnsppk":"R","kdprop":"<regency>"}
   Bali regency codes: 0225 Jembrana, 0226 Tabanan, 0227 Badung, 0228 Gianyar,
   0229 Klungkung, 0230 Bangli, 0231 Karangasem, 0232 Buleleng, 0233 Denpasar.
   That sweep returned 72 hospital listings across Bali.

   Do NOT infer partnership from ownership. Government ownership does not imply a
   contract: RSUD Giri Asih and RSUD Suwiti are both in the registry flagged
   "(UGD)". The Kubu FKTP entry remains dated July 2026. A registry listing
   alone does not guarantee referral eligibility. Re-run the sweep rather than guessing. */

const REGISTRY_META = { checkedAt: '2026-11-02', hospitalCount: 72 };

/* kind: 'umum' | 'khusus' (specialty — only takes referrals in its specialty).
   bpjs: 'yes'       in the Aplicares FKRTL registry on 2 Nov 2026
         'emergency' in the registry but flagged UGD/emergency only
         'no'        not found in the dated registry snapshot; confirm current status
         'fktp'      registered as a Tingkat 1 facility, not a referral hospital
   cls: null means the Kemenkes class was not verified; display as unknown; no routing tier is inferred from class. */
const HOSPITALS = [
  // ── Kelas A ──
  { name: 'RSUP Prof. dr. I.G.N.G. Ngoerah', registryCode: '2209R001', alias: 'Sanglah', area: 'Denpasar', cls: 'A', kind: 'umum', bpjs: 'yes', note: 'National referral hospital for Bali & Nusa Tenggara' },
  { name: 'RS Mata Bali Mandara', registryCode: '2209R016', area: 'Denpasar', cls: 'A', kind: 'khusus', bpjs: 'yes', note: 'Eye specialty only. Provincial government. Ask your FKTP which eye services and destinations are available for your clinical needs; class alone does not decide access.' },
  { name: 'RS Jiwa Manah Shanti Mahottama', registryCode: '2206R002', alias: 'RS Jiwa Provinsi Bali', area: 'Bangli', cls: 'A', kind: 'khusus', bpjs: 'yes', note: 'Psychiatric specialty only. Renamed from RS Jiwa Provinsi Bali on 24 Dec 2024.' },

  // ── Kelas B ──
  { name: 'Siloam Hospitals Bali', registryCode: '0227R005', alias: 'Siloam Denpasar, Sunset Road, RS Siloam Bali', area: 'Badung', cls: 'B', kind: 'umum', bpjs: 'yes', note: 'Highest-class private hospital in Bali. Registry code 0227R005. Runs a separate Siloam Clinic registered as an FKTP.' },
  { name: 'RSUD Wangaya', registryCode: '2209R002', area: 'Denpasar', cls: 'B', kind: 'umum', bpjs: 'yes', note: 'City government' },
  { name: 'RSUD Bali Mandara', registryCode: '0233R779', area: 'Denpasar', cls: 'B', kind: 'umum', bpjs: 'yes', note: 'Provincial government' },
  { name: 'RSGM Saraswati', alias: 'RS Gigi & Mulut Saraswati, Universitas Mahasaraswati', area: 'Denpasar', cls: 'B', kind: 'khusus', bpjs: 'no', note: 'Dental and oral specialty only. Not in the BPJS FKRTL registry.' },
  { name: 'RS Universitas Udayana', registryCode: '0227R013', area: 'Badung', cls: 'B', kind: 'umum', bpjs: 'yes', note: 'Jimbaran. State university hospital.' },
  { name: 'RSD Mangusada', registryCode: '2203R001', area: 'Badung', cls: 'B', kind: 'umum', bpjs: 'yes', note: 'Regency government' },
  { name: 'BIMC Nusa Dua', alias: 'BIMC Siloam Nusa Dua', area: 'Badung', cls: 'B', kind: 'khusus', bpjs: 'no', note: 'Surgical specialty. Not in the BPJS registry anywhere in Bali. International/private-pay: USD deposits, direct billing with foreign insurers.' },
  { name: 'RSUD Buleleng', registryCode: '2201R001', area: 'Buleleng', cls: 'B', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSUD Bangli', registryCode: '2206R003', area: 'Bangli', cls: 'B', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSUD Klungkung', registryCode: '2205R001', area: 'Klungkung', cls: 'B', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSUD Sanjiwani', registryCode: '2207R001', area: 'Gianyar', cls: 'B', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSUD Tabanan', registryCode: '2202R001', area: 'Tabanan', cls: 'B', kind: 'umum', bpjs: 'yes', note: '' },

  // ── Kelas C ──
  { name: 'RS Kasih Ibu Denpasar', alias: 'Teuku Umar, KIH', area: 'Denpasar', cls: 'C', kind: 'umum', bpjs: 'no', note: 'Ended BPJS cooperation on 31 Dec 2016 and is absent from the 2 Nov 2026 hospital registry snapshot. Confirm planned-care coverage with BPJS before booking. Its Kedonganan, Saba and Tabanan branches ARE contracted.' },
  { name: 'RS Kasih Ibu Kedonganan', registryCode: '0227R004', area: 'Badung', cls: 'C', kind: 'umum', bpjs: 'yes', note: 'Registry code 0227R004' },
  { name: 'RS Kasih Ibu Saba', registryCode: '0228R008', area: 'Gianyar', cls: 'C', kind: 'umum', bpjs: 'yes', note: 'Registry code 0228R008' },
  { name: 'RS Kasih Ibu Tabanan', registryCode: '0226R008', area: 'Tabanan', cls: 'C', kind: 'umum', bpjs: 'yes', note: 'Left BPJS in Dec 2016 and rejoined in 2017. Registry code 0226R008.' },
  { name: 'RS Surya Husadha Denpasar', registryCode: '0233R022', area: 'Denpasar', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Surya Husadha Ubung', registryCode: '0233R023', area: 'Denpasar', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Surya Husadha Nusa Dua', registryCode: '0227R003', area: 'Badung', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Bali Royal', registryCode: '0233R017', alias: 'BROS', area: 'Denpasar', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Prima Medika', registryCode: '0233R028', area: 'Denpasar', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS BaliMed Denpasar', registryCode: '0233R024', area: 'Denpasar', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Puri Raharja', registryCode: '2209R003', area: 'Denpasar', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Bhayangkara Denpasar', registryCode: '2209R006', area: 'Denpasar', cls: 'C', kind: 'umum', bpjs: 'yes', note: 'POLRI hospital, but open to the general public on BPJS — you do not need to be police.' },
  { name: 'RS Dharma Yadnya', registryCode: '0233R019', area: 'Denpasar', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'Rumkit TK. II Udayana', registryCode: '2209R004', alias: 'RS Tk II Udayana, army hospital', area: 'Denpasar', cls: 'C', kind: 'umum', bpjs: 'yes', note: 'Army hospital, but open to the general public on BPJS. Registry code 2209R004.' },
  { name: 'RS Khusus Mata Ramata', registryCode: '0233R780', area: 'Denpasar', cls: 'C', kind: 'khusus', bpjs: 'yes', note: 'Eye specialty only. Bali’s first private eye hospital. Ask your FKTP about current eye-service availability and referral eligibility.' },
  { name: 'RS Manuaba', area: 'Denpasar', cls: 'C', kind: 'umum', bpjs: 'no', note: 'Not in the BPJS FKRTL registry' },
  { name: 'Bali International Hospital', alias: 'BIH Sanur', area: 'Denpasar', cls: null, kind: 'umum', bpjs: 'no', note: 'Opened Apr 2025 in the Sanur health SEZ. Heavily marketed to foreign patients; not in the BPJS FKRTL registry as of 2 Nov 2026.' },
  { name: 'RSIA Puri Bunda Denpasar', registryCode: '0233R020', area: 'Denpasar', cls: 'C', kind: 'khusus', bpjs: 'yes', note: 'Maternal & child only. Left BPJS Dec 2016, since rejoined.' },
  { name: 'RSIA Harapan Bunda', area: 'Denpasar', cls: 'C', kind: 'khusus', bpjs: 'no', note: 'Maternal & child only. Not in the BPJS FKRTL registry.' },
  { name: 'RSIA Pucuk Permata Hati', registryCode: '0233R778', area: 'Denpasar', cls: 'C', kind: 'khusus', bpjs: 'yes', note: 'Maternal & child only' },
  { name: 'BIMC Kuta', area: 'Badung', cls: 'C', kind: 'khusus', bpjs: 'no', note: 'Surgical specialty. Not in the BPJS registry. International/private-pay, same model as BIMC Nusa Dua.' },
  { name: 'RS Bali Jimbaran', registryCode: '0227R012', area: 'Badung', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Windu Husada', registryCode: '0227R017', area: 'Badung', cls: null, kind: 'umum', bpjs: 'yes', note: 'Registry code 0227R017' },
  { name: 'RSU Garba Med Kerobokan', registryCode: '0227R015', area: 'Badung', cls: null, kind: 'umum', bpjs: 'yes', note: 'Registry code 0227R015' },
  { name: 'RSU Murni Teguh Tuban Bali', registryCode: '0227R016', area: 'Badung', cls: null, kind: 'umum', bpjs: 'yes', note: 'Registry code 0227R016' },
  { name: 'RSUD Giri Asih', registryCode: '0227R018', area: 'Badung', cls: null, kind: 'umum', bpjs: 'emergency', note: 'Listed in the registry as "(UGD)" — emergency only. Confirm planned-referral eligibility with BPJS; the registry flag does not explain the reason.' },
  { name: 'RSUD Suwiti', registryCode: '0226R017', area: 'Badung', cls: null, kind: 'umum', bpjs: 'emergency', note: 'Listed in the registry as "(UGD)" — emergency only.' },
  { name: 'RS BaliMed Buleleng', registryCode: '0232R008', area: 'Buleleng', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Parama Sidhi', registryCode: '2201R004', area: 'Buleleng', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Kertha Usada', registryCode: '2201R005', area: 'Buleleng', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSIA Puri Bunda Singaraja', registryCode: '0232R011', area: 'Buleleng', cls: null, kind: 'khusus', bpjs: 'yes', note: 'Maternal & child only' },
  { name: 'RS Ari Canti', registryCode: '0228R006', area: 'Gianyar', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Ganesha', registryCode: '0228R005', area: 'Gianyar', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Premagana', registryCode: '2207R004', area: 'Gianyar', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Famili Husada', registryCode: '0228R007', area: 'Gianyar', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSU Payangan', registryCode: '0228R009', area: 'Gianyar', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSU Kenak Medika', registryCode: '0228R010', area: 'Gianyar', cls: null, kind: 'umum', bpjs: 'yes', note: 'Registry code 0228R010' },
  { name: 'RSUD Negara', registryCode: '2204R001', area: 'Jembrana', cls: 'C', kind: 'umum', bpjs: 'yes', note: 'Regency government' },
  { name: 'RS BaliMed Negara', registryCode: '0225R007', area: 'Jembrana', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Bunda Jembrana', registryCode: '0225R004', area: 'Jembrana', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSUD Karangasem', registryCode: '2208R002', area: 'Karangasem', cls: 'C', kind: 'umum', bpjs: 'yes', note: 'Regency government' },
  { name: 'RS BaliMed Karangasem', registryCode: '0231R001', area: 'Karangasem', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Kasna Medika', registryCode: '0231R002', area: 'Karangasem', cls: null, kind: 'umum', bpjs: 'yes', note: 'Registry code 0231R002' },
  { name: 'RS Bintang Klungkung', registryCode: '0229R003', area: 'Klungkung', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Permata Hati', registryCode: '0229R004', area: 'Klungkung', cls: 'C', kind: 'umum', bpjs: 'yes', note: 'Semarapura. Registry code 0229R004.' },
  { name: 'RSU Grha Bhakti Medika', registryCode: '0229R006', area: 'Klungkung', cls: null, kind: 'umum', bpjs: 'yes', note: 'Registry code 0229R006' },
  { name: 'RS Bangli Medika Canti', registryCode: '0230R005', alias: 'RSU BMC', area: 'Bangli', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Wisma Prashanti', registryCode: '2202R002', area: 'Tabanan', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Semara Ratih', registryCode: '0226R011', area: 'Tabanan', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSUD Singasana', registryCode: '0226R014', area: 'Tabanan', cls: 'C', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Dharma Kerti', registryCode: '0226R010', area: 'Tabanan', cls: null, kind: 'umum', bpjs: 'yes', note: 'Registry code 0226R010' },
  { name: 'RSIA Cahaya Bunda', registryCode: '0226R016', area: 'Tabanan', cls: null, kind: 'khusus', bpjs: 'yes', note: 'Maternal & child only' },
  { name: 'RSIA Puri Bunda Tabanan', registryCode: '0226R015', area: 'Tabanan', cls: null, kind: 'khusus', bpjs: 'yes', note: 'Maternal & child only' },

  // ── Kelas D ──
  { name: 'RS Bhakti Rahayu Denpasar', registryCode: '2209R005', area: 'Denpasar', cls: 'D', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Bhakti Rahayu Tabanan', registryCode: '0226R005', area: 'Tabanan', cls: 'D', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSUD Gema Santi Nusa Penida', registryCode: '0229R005', area: 'Klungkung', cls: 'D', kind: 'umum', bpjs: 'yes', note: 'Regency government' },
  { name: 'RSUD Tangguwisia', registryCode: '0232R009', area: 'Buleleng', cls: 'D', kind: 'umum', bpjs: 'yes', note: 'Upgraded from Pratama to full RSUD Tipe D' },
  { name: 'RSUD Giri Emas', registryCode: '0232R010', area: 'Buleleng', cls: 'D', kind: 'umum', bpjs: 'yes', note: 'Upgraded from Pratama to full RSUD Tipe D' },
  { name: 'RS Shanti Graha', registryCode: '0232R007', area: 'Buleleng', cls: 'D', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RST TK. IV Singaraja', registryCode: '2201R006', area: 'Buleleng', cls: 'D', kind: 'umum', bpjs: 'yes', note: 'Military hospital, but open to the general public on BPJS.' },
  { name: 'RSU Karya Dharma Husada', registryCode: '2201R003', area: 'Buleleng', cls: 'D', kind: 'umum', bpjs: 'yes', note: 'Registry code 2201R003' },
  { name: 'RS Kertayasa', registryCode: '0225R008', area: 'Jembrana', cls: 'D', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Graha Asih', area: 'Badung', cls: 'D', kind: 'umum', bpjs: 'no', note: 'Not in the BPJS FKRTL registry' },
  { name: 'RS Bali Holistik', area: 'Tabanan', cls: 'D', kind: 'umum', bpjs: 'no', note: 'Belayu, Kec. Marga, Tabanan — not Karangasem. Not in the BPJS FKRTL registry.' },
  { name: 'RS Pratama Kubu', area: 'Karangasem', cls: 'D', kind: 'umum', bpjs: 'fktp', checkedAt: '2026-07-26', note: 'Klinik Pratama registration 0231B003 was checked on 26 Jul 2026. Absent from the 2 Nov hospital registry; first-level registration needs rechecking.' },
  // Added from the 2 Nov 2026 registry; legacy class not independently verified.
  { name: 'RS Hermina Badung', registryCode: '0227R019', area: 'Badung', cls: null, kind: 'umum', bpjs: 'yes', note: 'Listed as RUMAH SAKIT HERMINA BADUNG.' },
  { name: 'RSU Warmadewa', registryCode: '0228R011', area: 'Gianyar', cls: null, kind: 'umum', bpjs: 'yes', note: 'Listed as RUMAH SAKIT UMUM WARMADEWA.' },
];

const BPJS_LABEL = {
  yes:       { mark: '✓', text: 'Listed',     title: 'Listed in the Aplicares hospital registry on 2 Nov 2026; confirm the service and referral with BPJS' },
  emergency: { mark: '!', text: 'UGD',        title: 'Listed with an UGD flag on 2 Nov 2026; confirm planned-care eligibility with BPJS' },
  no:        { mark: '—', text: 'Not listed', title: 'Not found in the 2 Nov 2026 hospital snapshot; absence alone does not prove current contract status' },
  fktp:      { mark: '1', text: 'FKTP (Jul)', title: 'First-level registration last checked 26 Jul 2026, not reverified by the November hospital sweep' },
};

/* The decision engine. Each node is either a question (options -> next id)
   or an outcome (steps, scripts, pitfalls). */
const NODES = {
  start: {
    type: 'q',
    q: 'Is this a medical emergency right now?',
    hint: 'Severe bleeding, breathing difficulty, chest pain, loss of consciousness, major trauma.',
    options: [
      { label: 'Yes, emergency', next: 'emergency', tone: 'danger' },
      { label: 'No, planned visit', next: 'seen-before' },
    ],
  },

  'seen-before': {
    type: 'q',
    q: 'Have you already been treated at this hospital for this same condition?',
    hint: 'Includes post-operative follow-up, ongoing therapy, or repeat visits to the same specialist.',
    options: [
      { label: 'Yes — ongoing or post-op care', next: 'has-kontrol' },
      { label: 'No — new condition, first visit', next: 'new-referral' },
    ],
  },

  'has-kontrol': {
    type: 'q',
    q: 'Did the specialist give you a Surat Kontrol at your last visit?',
    hint: 'A control letter issued by the hospital doctor, with your next appointment date on it. Not the same as the FKTP referral letter.',
    options: [
      { label: 'Yes, I have one', next: 'kontrol-valid' },
      { label: 'No / I am not sure', next: 'check-90' },
    ],
  },

  'check-90': {
    type: 'q',
    q: 'Was your FKTP referral issued 90 days ago or less?',
    hint: 'Use the calculator below if you are unsure. Check Mobile JKN for the exact issue date.',
    options: [
      { label: 'Yes, still inside 90 days', next: 'still-valid' },
      { label: 'No, it has expired', next: 'expired-ongoing' },
      { label: 'I do not know', next: 'expired-ongoing' },
    ],
  },

  'new-referral': {
    type: 'q',
    q: 'At your FKTP, could they select the hospital you wanted?',
    hint: 'The staff member enters your referral in P-Care and picks a destination from a list.',
    options: [
      { label: 'Yes, referral issued', next: 'check-90' },
      { label: 'No — the hospital was not in the list', next: 'dropdown-problem' },
      { label: 'I have not been to the FKTP yet', next: 'go-to-fktp' },
    ],
  },

  // ── Outcomes ──

  emergency: {
    type: 'out',
    tone: 'danger',
    title: 'Go to the nearest IGD. Any hospital. No referral needed.',
    lede: 'Emergency care is the one true bypass in the whole system, and it is not limited to BPJS-partnered hospitals. Perpres 82/2018 Pasal 68 forbids any facility, partnered or not, from charging you for emergency care. Do not drive past a closer hospital because this site marks it "No".',
    steps: [
      'Go directly to the nearest IGD/UGD. Partnered or not, they must treat you and must not charge you.',
      'Show your BPJS card or KTP at registration.',
      'At a partnered hospital the claim is handled there. At a non-partnered one the hospital bills BPJS directly — you still pay nothing.',
    ],
    pitfalls: [
      'Once you are stabilised at a non-partnered hospital, BPJS requires transfer to a partnered facility. If you refuse the transfer you sign a statement accepting all costs from that point on.',
      'This applies to genuine emergencies only. A scheduled follow-up presented as an emergency will be rejected at claim stage and you will be billed.',
      'If a counter demands payment for emergency care, refuse and call 165 from where you are standing.',
    ],
  },

  'still-valid': {
    type: 'out',
    tone: 'good',
    title: 'Your referral is live — but check whether you also need a Surat Kontrol.',
    lede: 'The 90 days means you do not go back to your FKTP. It does not mean the referral alone gets you in. The referral covers the FIRST visit to that clinic; from the second visit onward the hospital generates your SEP against a Surat Kontrol issued at the previous visit.',
    steps: [
      'If this is your first visit on this referral, book normally via Mobile JKN or the hospital.',
      'If it is not your first visit and you have no Surat Kontrol, phone the hospital’s poli or BPJS desk before you travel — the SEP will not generate without one.',
      'At this visit, ask the specialist for a Surat Kontrol for your next appointment.',
    ],
    pitfalls: [
      'Confirm your card shows AKTIF in Mobile JKN before you travel. An arrears-suspended card is processed as self-pay, and that visit cannot be converted back.',
      'Do not let the 90 days lapse silently. Ask for the renewal around day 70 — once it expires you are back at the FKTP, and the destination list may no longer include your hospital.',
    ],
    scripts: [
      { who: 'To the specialist, at the end of the visit', id: 'Dok, boleh minta surat kontrol untuk kunjungan berikutnya?', en: 'Doctor, may I have a control letter for my next visit?' },
    ],
  },

  'kontrol-valid': {
    type: 'out',
    tone: 'good',
    title: 'Book directly with the hospital.',
    lede: 'A Surat Kontrol is issued hospital-side through VClaim and is used instead of a fresh FKTP referral — for as long as your original referral is still inside its 90 days. The P-Care dropdown your Faskes uses is irrelevant to it.',
    steps: [
      'Take an online queue number in Mobile JKN under Antrean FKRTL. You can only do this once the letter is in your hand, and the poli must match your referral.',
      'Check the estimated service time and live queue position in the app, then leave home accordingly — this is the part that saves you the morning wait.',
      'Go on the date printed on the letter. Bring the Surat Kontrol, your BPJS card and your KTP.',
      'Ask for a fresh Surat Kontrol at the end of each visit, so the chain never breaks.',
    ],
    pitfalls: [
      'One control letter = one visit. The SKDP form gives the window as up to one month from the printed control date, so arriving late is survivable — but since 1 June 2026 you cannot be served EARLIER than that date, and a late arrival needs online registration at least the day before.',
      'Expect two papers for one appointment: the SRK printed by the BPJS system and the hospital’s own SKDP form with your appointment time and queue number. Keep both — the desk may ask for either.',
      'The chain only survives while the underlying FKTP referral is inside its 90 days. Once that lapses, no more control letters can be issued against it.',
      'A Surat Kontrol is tied to the same hospital, doctor and diagnosis. It will not transfer elsewhere.',
      'Confirm your card shows AKTIF in Mobile JKN before you travel.',
    ],
  },

  'expired-ongoing': {
    type: 'out',
    tone: 'accent',
    title: 'Get a surat kontrol from the hospital, then take it to your FKTP.',
    lede: 'Ask your FKTP about renewing an expired first-level referral. For ongoing or post-operative care, ask the hospital’s BPJS desk for a medical summary or the appropriate follow-up document to support that renewal. Hospitals can also arrange onward referrals when clinically appropriate.',
    steps: [
      'Go to the BPJS Kesehatan counter inside the hospital. Ask for a surat kontrol or a resume medis for your ongoing treatment.',
      'Do this BEFORE you register at reception. Once you are processed as a self-pay (umum) patient, that visit cannot be converted to BPJS afterwards.',
      'Take that document to your FKTP and ask for a new referral. The resume medis is the clinical justification that makes this routine.',
      'If the FKTP still cannot select your hospital, that is a separate problem — see the "not in the list" branch.',
      'Call BPJS 165 if either counter refuses.',
    ],
    pitfalls: [
      'The exception list is narrow and is printed on the SKDP form itself: haemodialysis, chemotherapy, thalassaemia and haemophilia. Those four can reuse the same control-letter number for up to a month, until the original FKTP referral expires. Post-operative ENT, orthopaedic, dermatology and similar care is not on the list — one letter, one visit.',
      'BPJS does not reimburse you personally at a partnered hospital. If you pay out of pocket by choice, that money is gone.',
      'Confirm your card shows AKTIF in Mobile JKN. An inactive card is processed as umum, and per the rule above that visit is unrecoverable.',
    ],
    scripts: [
      {
        who: 'At the hospital BPJS desk',
        id: 'Selamat pagi. Saya pasien pasca operasi di sini, operasi tanggal [TANGGAL] dengan dr. [NAMA], poli [POLI]. Rujukan FKTP saya sudah habis masa berlakunya. Apakah bisa dibuatkan surat kontrol atau resume medis untuk saya bawa ke FKTP? Saya belum mendaftar sebagai pasien umum.',
        en: 'Good morning. I am a post-operative patient here, operated on [DATE] by Dr. [NAME], [DEPT] clinic. My FKTP referral has expired. Could I have a control letter or medical resume to take to my FKTP? I have not yet registered as a self-pay patient.',
      },
      {
        who: 'At the FKTP, with the resume medis in hand',
        id: '[Bu/Pak], ini resume medis dari RS untuk perawatan lanjutan saya. Rujukan lama sudah habis. Mohon dibuatkan rujukan baru ke [RUMAH SAKIT], poli [POLI].',
        en: '[Ma’am/Sir], this is the medical resume from the hospital for my ongoing treatment. My old referral has expired. Please issue a new referral to [HOSPITAL], [DEPT] clinic.',
      },
    ],
  },

  'go-to-fktp': {
    type: 'out',
    tone: 'neutral',
    title: 'Start at your FKTP.',
    lede: 'For planned care, start with your registered FKTP and ask about the referral route for your condition. The September–October 2026 pilot announcements do not establish a Bali rollout or unrestricted hospital choice.',
    steps: [
      'Visit the FKTP you are registered at. Bring your BPJS card and KTP.',
      'Describe your symptoms. If the doctor agrees you need a specialist, they issue the referral in P-Care.',
      'Check the referral appears in Mobile JKN, and note the issue date — your 90 days starts then.',
    ],
    pitfalls: [
      'The destination hospital is chosen from a filtered list, not freely. If the hospital you want does not appear, come back and pick the "not in the list" branch.',
      'Confirm your card shows AKTIF in Mobile JKN first.',
    ],
  },

  'dropdown-problem': {
    type: 'out',
    tone: 'warn',
    title: 'Find out whether it is a contract problem or a system-state problem.',
    lede: 'When staff say "I can’t select that hospital," they are reading a filtered dropdown, not quoting a policy. P-Care builds that list from HFIS using competency, distance and capacity — the determinants set out in Permenkes 16/2024 Pasal 2, 4, 5 and 9. The filter runs per-clinic, not per-hospital, so the same hospital can be available for one specialty and absent for another. But first rule out the permanent cause.',
    causes: [
      { h: 'The hospital is not a BPJS partner', d: 'Check this first. If it has no live contract (PKS) — never had one, terminated, or not renewed at re-credentialing — it is absent for every specialty on every day, and no re-coding, retry or Surat Kontrol will help. Use the BPJS column in the table above, or faskes.bpjs-kesehatan.go.id.' },
      { h: 'Different specialty, different mapping', d: 'A hospital mapped as a valid destination for a scarce service (rehab medik, oncology) can be filtered out for a common one (ENT, internal medicine) because nearer facilities also offer it.' },
      { h: 'Capacity exhausted for that day', d: 'HFIS capacity is per-poli, derived from the clinic’s registered service minutes and its doctors’ practice schedules. It genuinely resets daily and differs by weekday, so retrying on a different day can work.' },
      { h: 'Clinic or doctor schedule not open in HFIS', d: 'If the specialist’s schedule is not registered for the period, the clinic is not selectable at all.' },
      { h: 'Required service or referral route differs', d: 'Ask which facility can provide the needed service and whether onward referral is appropriate. Permenkes 16/2024 uses medical need and facility capability; a hospital letter class alone does not establish the route.' },
    ],
    steps: [
      'First, confirm the hospital is actually a BPJS partner. If it is not, stop — the rest cannot help.',
      'Ask the staff member to try coding it as post-operative follow-up rather than a new case.',
      'Ask whether capacity is full for that day, and try again on a different weekday.',
      'Call BPJS 165. They can see the mapping for your specific FKTP and tell you why the hospital is absent. Cite Permenkes 16/2024 Pasal 9(2) if you need to be specific.',
      'If this is ongoing or post-op care at a hospital you have confirmed is still a partner, a Surat Kontrol bypasses P-Care — but only while your original referral is still inside its 90 days.',
    ],
    pitfalls: [
      'Counter staff usually cannot see why an option is missing. Escalate to 165 rather than re-asking at the counter.',
      'A Surat Kontrol is issued through VClaim, which is switched off along with the contract. For a de-contracted hospital it is not an escape route.',
    ],
    scripts: [
      {
        who: 'To the FKTP staff',
        id: '[Bu/Pak], kalau [RUMAH SAKIT] tidak muncul di P-Care, apakah bisa dicoba sebagai kontrol pasca operasi dan bukan kasus baru? Atau apakah kapasitas poli-nya sedang penuh hari ini dan bisa saya coba lagi di hari lain?',
        en: '[Ma’am/Sir], if [HOSPITAL] does not appear in P-Care, could you try it as post-operative follow-up instead of a new case? Or is the clinic’s capacity full today, and could I try again another day?',
      },
      {
        who: 'To BPJS 165',
        id: 'Saya mau tanya kenapa RS [NAMA] poli [POLI] tidak muncul di daftar rujukan FKTP saya. Apakah karena PKS, kuota, mapping, atau jadwal poli? FKTP saya [NAMA FKTP].',
        en: 'I would like to know why [HOSPITAL]’s [DEPT] clinic does not appear in my FKTP’s referral list. Is it the contract, capacity, mapping, or clinic schedule? My FKTP is [NAME].',
      },
    ],
  },
};

const MYTHS = [
  {
    claim: 'BPJS Kelas 1 membership gets you direct access to bigger hospitals.',
    verdict: false,
    truth: 'Kelas 1/2/3 sets your premium and your inpatient room class — beds per room. It has no effect on referral rights. Surgery, medication, specialists and emergency care are identical across all three.',
  },
  {
    claim: 'Some Faskes are a higher tier than others.',
    verdict: false,
    truth: 'There is no such thing. Puskesmas, Klinik Pratama, Praktik Dokter Mandiri, Praktik Dokter Gigi Mandiri and RS Kelas D Pratama are all Tingkat 1 with identical referral authority. A private clinic is not above a Puskesmas.',
  },
  {
    claim: 'Which Faskes you are registered at changes where you get routed.',
    verdict: true,
    truth: 'The real kernel behind the myth. Routing is computed per-FKTP from HFIS using competency, distance and capacity, per Permenkes 16/2024. Two people on identical BPJS plans but different FKTPs genuinely see different destination lists.',
  },
  {
    claim: 'An FKTP can refer straight to a Kelas B hospital.',
    verdict: true,
    truth: 'A letter class alone does not prohibit a destination. The referring clinician considers medical need, service capability and accessibility; confirm the available BPJS route with your FKTP.',
  },
  {
    claim: 'You can pay out of pocket and claim it back from BPJS later.',
    verdict: false,
    truth: 'BPJS never reimburses you personally. In a genuine emergency the facility — partnered or not — bills BPJS directly and is forbidden to charge you; if it demands payment, refuse and call 165 from the counter. If your entitled ward class is full you are placed one class higher free for up to 3 days, or referred onward. Once you have paid, there is no route back.',
  },
];

const TIMELINE = [
  { when: '30 Jun 2025', what: 'KRIS deadline missed', d: 'Kelas Rawat Inap Standar was meant to replace the Kelas 1/2/3 ward system — one standard, max 4 beds per room, 12 criteria. The June and December 2025 deadlines both passed without a new date. As of July 2026 premiums remain tiered and most hospitals still run class-based rooms.' },
  { when: 'Sep–Oct 2026', what: 'Competency-based referral pilot preparations', d: 'Kemenkes announced preparations in Bandung, Makassar, Tulungagung and Muara Enim. Its 25 September and 2 October releases describe a 12-month pilot conditional on the relevant Perpres being signed, followed by evaluation before national implementation. These announcements do not establish a Bali launch date. Confirm your local route with your FKTP or BPJS 165.' },
  { when: '1 Jun 2026', what: 'Surat Kontrol date rule', d: 'Routine kontrol visits must happen on the date printed on the letter. Arriving early is refused; arriving late may still be served but requires online registration at least the day before. BPJS’s stated aim is queue management, not patient benefit — but paired with antrean online in Mobile JKN you get an estimated service time and live queue position, which is what ends the dawn-queue habit. The trade is flexibility for predictability, and it only pays off if you actually use the app.' },
  { when: '12 Jun 2026', what: 'Permenkes 6/2026 in force', d: 'Hospital classes A/B/C/D abolished, replaced by per-service-group ratings: paripurna, utama, madya, dasar. One hospital can be utama for cardiology and madya for oncology. Signed 4 June, promulgated 12 June; two-year transition to 12 Jun 2028, with Kelas D Pratama licensed before 12 Jun 2026 having until 12 Jun 2030.' },
];
