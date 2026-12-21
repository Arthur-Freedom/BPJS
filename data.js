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
   contract: the November snapshot flagged both RSUD Giri Asih and RSUD Suwiti
   "(UGD)". The Kubu FKTP entry remains dated July 2026. A registry listing
   alone does not guarantee referral eligibility. Re-run the sweep rather than guessing. */

const REGISTRY_META = { checkedAt: '2026-11-02', hospitalCount: 72 };

/* kind: 'umum' | 'khusus' (specialty focus).
   bpjs: 'yes'       in the Aplicares FKRTL registry on 2 Nov 2026
         'emergency' in the registry but flagged UGD
         'no'        not found in the dated registry snapshot; confirm current status
         'fktp'      registered as a Tingkat 1 facility, not a referral hospital
   cls: null means the Kemenkes class was not verified; display as unknown; no routing tier is inferred from class. */
const HOSPITALS = [
  { name: 'RSUP Prof. dr. I.G.N.G. Ngoerah', registryCode: '2209R001', alias: 'Sanglah', area: 'Denpasar', cls: 'A', sirsId: '5171016', kind: 'umum', bpjs: 'yes', note: 'National referral hospital for Bali & Nusa Tenggara' },
  { name: 'RS Mata Bali Mandara', registryCode: '2209R016', area: 'Denpasar', cls: 'A', sirsId: '5171064', kind: 'khusus', bpjs: 'yes', note: 'Eye care.' },
  { name: 'RS Jiwa Manah Shanti Mahottama', registryCode: '2206R002', alias: 'RS Jiwa Provinsi Bali', area: 'Bangli', cls: 'A', sirsId: '5106025', kind: 'khusus', bpjs: 'yes', note: 'Mental health services.' },

  { name: 'Siloam Hospitals Bali', registryCode: '0227R005', alias: 'Siloam Denpasar, Sunset Road, Kuta, RS Siloam Bali', area: 'Badung', cls: 'B', sirsId: '5103035', kind: 'umum', bpjs: 'yes', notice: { label: 'Exit announced for 1 Jan 2027', href: '#siloam-bali' }, note: 'Listed on 21 Dec 2026. Ask Siloam to arrange continued care elsewhere for planned BPJS visits from 1 Jan 2027.' },
  { name: 'RSUD Wangaya', registryCode: '2209R002', area: 'Denpasar', cls: 'B', sirsId: '5171020', kind: 'umum', bpjs: 'yes', note: 'City government' },
  { name: 'RSUD Bali Mandara', registryCode: '0233R779', area: 'Denpasar', cls: 'B', sirsId: '5171220', kind: 'umum', bpjs: 'yes', note: 'Provincial government' },
  { name: 'RSGM Saraswati', alias: 'RS Gigi & Mulut Saraswati, Universitas Mahasaraswati', area: 'Denpasar', cls: 'B', sirsId: '5171181', kind: 'khusus', bpjs: 'no', note: 'Dental and oral care. Check the clinic and coverage before booking.' },
  { name: 'RS Universitas Udayana', registryCode: '0227R013', area: 'Badung', cls: 'B', sirsId: '5103040', kind: 'umum', bpjs: 'yes', note: 'Jimbaran. State university hospital.' },
  { name: 'RSD Mangusada', registryCode: '2203R001', area: 'Badung', cls: 'B', sirsId: '5103032', kind: 'umum', bpjs: 'yes', note: 'Regency government' },
  { name: 'BIMC Nusa Dua', alias: 'BIMC Siloam Nusa Dua', area: 'Badung', cls: 'B', sirsId: '5103034', kind: 'khusus', bpjs: 'no', note: 'Confirm the exact branch and planned-care coverage.' },
  { name: 'RSUD Buleleng', registryCode: '2201R001', area: 'Buleleng', cls: 'B', sirsId: '5108016', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSUD Bangli', registryCode: '2206R003', area: 'Bangli', cls: 'B', sirsId: '5106014', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSUD Klungkung', registryCode: '2205R001', area: 'Klungkung', cls: 'B', sirsId: '5105013', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSUD Sanjiwani', registryCode: '2207R001', area: 'Gianyar', cls: 'B', sirsId: '5104012', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSUD Tabanan', registryCode: '2202R001', area: 'Tabanan', cls: 'B', sirsId: '5102010', kind: 'umum', bpjs: 'yes', note: '' },

  { name: 'RS Kasih Ibu Denpasar', alias: 'Teuku Umar, KIH', area: 'Denpasar', cls: 'C', sirsId: '5171111', kind: 'umum', bpjs: 'no', note: 'The December search returned Kedonganan, Saba and Tabanan. Check the specific branch with BPJS.' },
  { name: 'RS Kasih Ibu Kedonganan', registryCode: '0227R004', area: 'Badung', cls: 'C', sirsId: '5103033', kind: 'umum', bpjs: 'yes', note: 'An alternative named by BPJS Denpasar for Siloam patients. Confirm specialty and availability.' },
  { name: 'RS Kasih Ibu Saba', registryCode: '0228R008', area: 'Gianyar', cls: 'C', sirsId: '5104037', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Kasih Ibu Tabanan', registryCode: '0226R008', area: 'Tabanan', cls: 'C', sirsId: '5102046', kind: 'umum', bpjs: 'yes', note: 'Listed in Aplicares on 21 Dec 2026.' },
  { name: 'RS Surya Husadha Denpasar', registryCode: '0233R022', area: 'Denpasar', cls: 'C', sirsId: '5171086', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Surya Husadha Ubung', registryCode: '0233R023', area: 'Denpasar', cls: 'D', sirsId: '5171217', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Surya Husadha Nusa Dua', registryCode: '0227R003', area: 'Badung', cls: 'C', sirsId: '5103036', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Bali Royal', registryCode: '0233R017', alias: 'BROS', area: 'Denpasar', cls: 'C', sirsId: '5171097', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Prima Medika', registryCode: '0233R028', area: 'Denpasar', cls: 'C', sirsId: '5171192', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS BaliMed Denpasar', registryCode: '0233R024', area: 'Denpasar', cls: 'C', sirsId: '5171203', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Puri Raharja', registryCode: '2209R003', area: 'Denpasar', cls: 'C', sirsId: '5171133', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Bhayangkara Denpasar', registryCode: '2209R006', area: 'Denpasar', cls: 'C', sirsId: '5171216', kind: 'umum', bpjs: 'yes', note: 'Police hospital. Check access with the hospital.' },
  { name: 'RS Dharma Yadnya', registryCode: '0233R019', area: 'Denpasar', cls: 'C', sirsId: '5171122', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'Rumkit TK. II Udayana', registryCode: '2209R004', alias: 'RS Tk II Udayana, army hospital', area: 'Denpasar', cls: 'C', sirsId: '5171031', kind: 'umum', bpjs: 'yes', note: 'Army hospital. Check access with the hospital.' },
  { name: 'RS Khusus Mata Ramata', registryCode: '0233R780', area: 'Denpasar', cls: 'C', sirsId: '5171221', kind: 'khusus', bpjs: 'yes', note: 'Eye care.' },
  { name: 'RS Manuaba', area: 'Denpasar', cls: 'C', sirsId: '5171053', kind: 'umum', bpjs: 'no', note: 'Check the exact facility name with BPJS.' },
  { name: 'Bali International Hospital', alias: 'BIH Sanur', area: 'Denpasar', cls: 'A', sirsId: '5171236', kind: 'umum', bpjs: 'no', note: 'Sanur. Confirm coverage before making an appointment.' },
  { name: 'RSIA Puri Bunda Denpasar', registryCode: '0233R020', area: 'Denpasar', cls: 'C', sirsId: '5171215', kind: 'khusus', bpjs: 'yes', note: 'Maternal and child health.' },
  { name: 'RSIA Harapan Bunda', area: 'Denpasar', cls: null, kind: 'khusus', bpjs: 'no', note: 'Current Ministry profile unverified. Check the hospital name and operational status.' },
  { name: 'RSIA Pucuk Permata Hati', registryCode: '0233R778', area: 'Denpasar', cls: 'C', sirsId: '5171219', kind: 'khusus', bpjs: 'yes', note: 'Maternal and child health.' },
  { name: 'BIMC Kuta', area: 'Badung', cls: 'C', sirsId: '5103021', kind: 'khusus', bpjs: 'no', note: 'Confirm the exact branch and planned-care coverage.' },
  { name: 'RS Bali Jimbaran', registryCode: '0227R012', area: 'Badung', cls: 'C', sirsId: '5103038', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Windu Husada', registryCode: '0227R017', area: 'Badung', cls: 'C', sirsId: '5103053', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSU Garba Med Kerobokan', registryCode: '0227R015', area: 'Badung', cls: 'C', sirsId: '5103041', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSU Murni Teguh Tuban Bali', registryCode: '0227R016', area: 'Badung', cls: 'C', sirsId: '5103052', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSUD Giri Asih', extraCode: '0227R020', registryCode: '0227R018', area: 'Badung', cls: 'C', sirsId: '5103056', kind: 'umum', bpjs: 'emergency', note: 'The November entry carried an UGD flag. BPJS Denpasar reports a partnership from 1 Dec 2026. On 21 Dec, Aplicares also listed 0227R020 without that flag. Confirm your service with BPJS.' },
  { name: 'RSUD Suwiti', registryCode: '0226R017', area: 'Badung', cls: 'D', sirsId: '5103057', kind: 'umum', bpjs: 'emergency', note: 'The November listing carried an UGD flag. Check planned-care eligibility with BPJS.' },
  { name: 'RS BaliMed Buleleng', registryCode: '0232R008', area: 'Buleleng', cls: 'C', sirsId: '5108080', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Parama Sidhi', registryCode: '2201R004', area: 'Buleleng', cls: 'C', sirsId: '5108064', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Kertha Usada', registryCode: '2201R005', area: 'Buleleng', cls: 'C', sirsId: '5108031', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSIA Puri Bunda Singaraja', registryCode: '0232R011', area: 'Buleleng', cls: 'C', sirsId: '5108091', kind: 'khusus', bpjs: 'yes', note: 'Maternal and child health.' },
  { name: 'RS Ari Canti', registryCode: '0228R006', area: 'Gianyar', cls: 'C', sirsId: '5104035', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Ganesha', registryCode: '0228R005', area: 'Gianyar', cls: 'C', sirsId: '5104034', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Premagana', registryCode: '2207R004', area: 'Gianyar', cls: 'C', sirsId: '5104023', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Famili Husada', registryCode: '0228R007', alias: 'RSU Family Husada', area: 'Gianyar', cls: 'C', sirsId: '5104036', kind: 'umum', bpjs: 'yes', note: 'BPJS did not renew for 2023. Aplicares listed this hospital again on 21 Dec 2026.' },
  { name: 'RSU Payangan', registryCode: '0228R009', area: 'Gianyar', cls: 'C', sirsId: '5104039', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSU Kenak Medika', registryCode: '0228R010', area: 'Gianyar', cls: 'D', sirsId: '5104050', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSUD Negara', registryCode: '2204R001', area: 'Jembrana', cls: 'C', sirsId: '5101016', kind: 'umum', bpjs: 'yes', note: 'Regency government' },
  { name: 'RS BaliMed Negara', registryCode: '0225R007', area: 'Jembrana', cls: 'C', sirsId: '5101055', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Bunda Jembrana', registryCode: '0225R004', area: 'Jembrana', cls: 'C', sirsId: '5101054', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSUD Karangasem', registryCode: '2208R002', area: 'Karangasem', cls: 'C', sirsId: '5107015', kind: 'umum', bpjs: 'yes', note: 'Regency government' },
  { name: 'RS BaliMed Karangasem', registryCode: '0231R001', area: 'Karangasem', cls: 'C', sirsId: '5107017', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Kasna Medika', registryCode: '0231R002', area: 'Karangasem', cls: 'C', sirsId: '5107029', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Bintang Klungkung', registryCode: '0229R003', area: 'Klungkung', cls: 'C', sirsId: '5105015', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Permata Hati', registryCode: '0229R004', area: 'Klungkung', cls: 'D', sirsId: '5105014', kind: 'umum', bpjs: 'yes', note: 'Semarapura. Registry code 0229R004.' },
  { name: 'RSU Grha Bhakti Medika', registryCode: '0229R006', area: 'Klungkung', cls: 'C', sirsId: '5105017', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Bangli Medika Canti', registryCode: '0230R005', alias: 'RSU BMC', area: 'Bangli', cls: 'C', sirsId: '5106026', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Wisma Prashanti', registryCode: '2202R002', area: 'Tabanan', cls: 'C', sirsId: '5102044', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Semara Ratih', registryCode: '0226R011', area: 'Tabanan', cls: 'C', sirsId: '5102049', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSUD Singasana', registryCode: '0226R014', area: 'Tabanan', cls: 'C', sirsId: '5102047', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Dharma Kerti', registryCode: '0226R010', area: 'Tabanan', cls: 'D', sirsId: '5102021', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSIA Cahaya Bunda', registryCode: '0226R016', area: 'Tabanan', cls: 'C', sirsId: '5102051', kind: 'khusus', bpjs: 'yes', note: 'Maternal and child health.' },
  { name: 'RSIA Puri Bunda Tabanan', registryCode: '0226R015', area: 'Tabanan', cls: 'C', sirsId: '5102052', kind: 'khusus', bpjs: 'yes', note: 'Maternal and child health.' },

  { name: 'RS Bhakti Rahayu Denpasar', registryCode: '2209R005', area: 'Denpasar', cls: 'D', sirsId: '5171155', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Bhakti Rahayu Tabanan', registryCode: '0226R005', area: 'Tabanan', cls: 'D', sirsId: '5102043', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSUD Gema Santi Nusa Penida', registryCode: '0229R005', area: 'Klungkung', cls: 'D', sirsId: '5105016', kind: 'umum', bpjs: 'yes', note: 'Regency government' },
  { name: 'RSUD Tangguwisia', registryCode: '0232R009', area: 'Buleleng', cls: 'D', sirsId: '5108077', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RSUD Giri Emas', registryCode: '0232R010', area: 'Buleleng', cls: 'D', sirsId: '5108079', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Shanti Graha', registryCode: '0232R007', area: 'Buleleng', cls: 'D', sirsId: '5108075', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RST TK. IV Singaraja', registryCode: '2201R006', area: 'Buleleng', cls: 'D', sirsId: '5108020', kind: 'umum', bpjs: 'yes', note: 'Military hospital. Check access with the hospital.' },
  { name: 'RSU Karya Dharma Husada', registryCode: '2201R003', area: 'Buleleng', cls: 'C', sirsId: '5108042', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Kertayasa', registryCode: '0225R008', area: 'Jembrana', cls: 'D', sirsId: '5101053', kind: 'umum', bpjs: 'yes', note: '' },
  { name: 'RS Graha Asih', area: 'Badung', cls: null, kind: 'umum', bpjs: 'no', note: 'Current Ministry profile unverified. Check the hospital name and operational status.' },
  { name: 'RS Bali Holistik', area: 'Tabanan', cls: 'D', sirsId: '5102048', kind: 'umum', bpjs: 'no', note: 'Belayu, Marga, Tabanan.' },
  { name: 'RS Pratama Kubu', extraCode: '0231B003', area: 'Karangasem', cls: 'D PRATAMA', sirsId: '5107018', kind: 'umum', bpjs: 'fktp', checkedAt: '2026-07-26', note: 'First-level record 0231B003 dated 26 Jul 2026. Recheck its current registration before travel.' },
  { name: 'RS Hermina Badung', registryCode: '0227R019', area: 'Badung', cls: 'C', sirsId: '5103060', kind: 'umum', bpjs: 'yes', note: 'BPJS Denpasar reports that the partnership began on 1 Nov 2026.' },
  { name: 'RSU Warmadewa', registryCode: '0228R011', area: 'Gianyar', cls: 'D', sirsId: '5104052', kind: 'umum', bpjs: 'yes', note: 'Listed as RUMAH SAKIT UMUM WARMADEWA.' },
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
    q: 'Could this be a medical emergency?',
    hint: 'If you need urgent help, call 119 or go to the nearest emergency department (IGD). Do not wait for a referral.',
    options: [
      { label: 'Yes, or I’m worried it could be', next: 'emergency', tone: 'danger' },
      { label: 'No, this is a planned visit', next: 'seen-before' },
    ],
  },

  'seen-before': {
    type: 'q',
    q: 'What kind of visit are you arranging?',
    options: [
      { label: 'First visit or new condition', next: 'new-referral' },
      { label: 'Follow-up, ongoing treatment or care after discharge', next: 'has-kontrol' },
      { label: 'My hospital is leaving the BPJS network', next: 'change-hospital' },
    ],
  },

  'new-referral': {
    type: 'q',
    q: 'Do you have a referral for this visit?',
    hint: 'Your FKTP is your registered primary care clinic, doctor or Puskesmas.',
    options: [
      { label: 'Yes, my FKTP issued one', next: 'check-referral' },
      { label: 'My FKTP couldn’t select the hospital', next: 'dropdown-problem' },
      { label: 'I haven’t been referred yet', next: 'go-to-fktp' },
      { label: 'Another hospital referred me, or I’m unsure', next: 'verify-referral' },
    ],
  },

  'check-referral': {
    type: 'q',
    q: 'Is the referral valid on the date you plan to attend?',
    hint: 'Check the dates on your referral record. Referred care usually lasts up to three months. Special rules apply to designated long-term cases.',
    options: [
      { label: 'Yes, the visit is within the dates', next: 'still-valid' },
      { label: 'It expires before my visit', next: 'expired-first' },
      { label: 'I’m not sure', next: 'verify-referral' },
    ],
  },

  'has-kontrol': {
    type: 'q',
    q: 'What is happening with your follow-up?',
    hint: 'A Surat Kontrol is the hospital’s plan for your next visit. It may be recorded electronically.',
    options: [
      { label: 'I have a follow-up date I can attend', next: 'kontrol-valid' },
      { label: 'I missed it or need to change the date', next: 'reschedule' },
      { label: 'I can’t find a letter or date', next: 'missing-kontrol' },
      { label: 'My FKTP referral runs out before the visit', next: 'expired-ongoing' },
    ],
  },

  emergency: {
    type: 'out',
    tone: 'danger',
    title: 'Call 119 or go to the nearest IGD now.',
    lede: 'No referral is needed for emergency care. Do not delay treatment to find a BPJS partner or collect paperwork.',
    steps: [
      'Tell staff what is happening. A hospital cannot turn away an emergency patient, demand a deposit first or delay care for paperwork. Show your ID or JKN card when you can.',
      'The treating doctor assesses the emergency. For active members, the hospital bills BPJS directly for covered emergency treatment, even outside the network.',
      'At a non-partner facility, expect transfer to a partner once the emergency has passed and moving is safe. If you decline, JKN won’t cover your subsequent stay there.',
    ],
  },

  'go-to-fktp': {
    type: 'out',
    tone: 'neutral',
    title: 'Start with primary care.',
    lede: 'For planned care, your primary care clinician assesses whether you need a specialist.',
    steps: [
      'Check your membership and registered FKTP in Mobile JKN. Bring your ID and any relevant medical records.',
      'Away from your registered area? You can use another primary care facility for up to three visits at that same facility within three months. Check arrangements with the clinic or BPJS 165.',
      'If referred, check the hospital, clinic and validity dates before you leave.',
      'Ask the receiving hospital how to register for your first visit.',
    ],
    scripts: [
      { who: 'At your FKTP', id: 'Dok, apakah saya perlu dirujuk ke dokter spesialis? Kalau perlu, di mana saya bisa berobat dengan JKN?', en: 'Doctor, do I need to see a specialist? If so, where can I get care through JKN?' },
    ],
  },

  'still-valid': {
    type: 'out',
    tone: 'good',
    title: 'Book your first visit with the listed clinic.',
    lede: 'Check that the hospital still accepts BPJS for your specialty on the appointment date.',
    steps: [
      'Confirm your membership is active in Mobile JKN. Book through the app where available or follow hospital registration instructions.',
      'Bring your ID, membership details and referral. Ask what else the clinic needs.',
      'If the specialist recommends follow-up, confirm the next date and Surat Kontrol before leaving.',
    ],
  },

  'verify-referral': {
    type: 'out',
    tone: 'neutral',
    title: 'Check the referral before travelling.',
    lede: 'A referral from another hospital may follow a different process from an FKTP referral.',
    steps: [
      'Ask the referring facility to confirm the destination, clinic, referral number and expiry date.',
      'Check with the receiving hospital’s BPJS desk that it can accept the referral for your visit. Call BPJS 165 if you need help.',
    ],
    scripts: [
      { who: 'At the receiving hospital', id: 'Apakah rujukan saya masih bisa dipakai untuk berobat di poli [POLI] pada [TANGGAL]?', en: 'Can I use my referral for the [CLINIC] visit on [DATE]?' },
    ],
  },

  'expired-first': {
    type: 'out',
    tone: 'accent',
    title: 'Contact your FKTP before the first visit.',
    lede: 'A booking alone does not extend a referral.',
    steps: [
      'Give your FKTP the appointment date and ask for reassessment. The clinician can issue a new referral if it is medically needed.',
      'Check the new destination and validity dates with the hospital before travelling.',
    ],
  },

  'kontrol-valid': {
    type: 'out',
    tone: 'good',
    title: 'Confirm the hospital’s follow-up plan.',
    lede: 'A Surat Kontrol normally covers one planned return visit. Check that it is recorded for the right clinic and date.',
    steps: [
      'If the underlying referral may expire first or you have just left inpatient care, ask the hospital which documents you need.',
      'Confirm your membership is active. Register through Mobile JKN where available or follow the hospital’s instructions.',
      'Attend on the agreed date with your ID and follow-up details. If more care is needed, check the next date before leaving.',
    ],
    pitfalls: [
      'For repeated treatments such as dialysis or chemotherapy, ask the unit which documents apply to each session.',
    ],
  },

  reschedule: {
    type: 'out',
    tone: 'warn',
    title: 'Ask the hospital to reschedule.',
    lede: 'Contact registration or the specialist clinic as soon as you know you cannot attend, or promptly if you missed the date.',
    steps: [
      'Ask how to change the date and whether the hospital needs to update your Surat Kontrol. Procedures vary by hospital.',
      'Confirm the new date, referral validity and booking before travelling. Do not count on an early visit or a grace period.',
      'If you feel worse, contact your care team promptly. For an emergency, call 119 or go to the nearest IGD.',
    ],
    scripts: [
      { who: 'At hospital registration', id: 'Saya tidak bisa datang sesuai jadwal kontrol. Bagaimana cara mengubah jadwal? Apakah surat kontrol saya perlu diperbarui?', en: 'I can’t attend as scheduled. How do I reschedule? Does my follow-up letter need updating?' },
    ],
  },

  'missing-kontrol': {
    type: 'out',
    tone: 'accent',
    title: 'Check with the clinic that treated you.',
    lede: 'The clinician decides whether you need another specialist visit. A paper copy may be unnecessary if the visit is recorded electronically.',
    steps: [
      'Ask whether a follow-up was planned and recorded. If you have just been discharged, check your discharge instructions with the hospital.',
      'If the plan is to return to primary care, ask for the handover details and contact your FKTP.',
      'If your referral has expired, ask whether your FKTP needs to reassess you. Do not rely on an old referral alone.',
    ],
    scripts: [
      { who: 'At the specialist clinic', id: 'Apakah dokter menjadwalkan kontrol lanjutan? Kalau iya, apakah surat kontrolnya sudah terbit dan kapan saya harus kembali?', en: 'Did the doctor plan a follow-up? If so, has the letter been issued and when should I return?' },
    ],
  },

  'expired-ongoing': {
    type: 'out',
    tone: 'accent',
    title: 'Check how to continue treatment before the next visit.',
    lede: 'Under Article 58 of Perpres 117/2026, certain long-term cases designated by the Health Minister can continue without a referral extension. Ask the hospital whether this applies to you.',
    steps: [
      'Tell the treating clinic when your referral expires and when you are due back. Ask whether you need a new referral and which records to take.',
      'If a new referral is needed, contact your FKTP for reassessment. Bring the follow-up plan or medical summary (resume medis) if available.',
      'Confirm the receiving clinic and date. If treatment is time-sensitive, tell the care team now.',
    ],
    scripts: [
      { who: 'At the hospital BPJS desk', id: 'Rujukan saya habis sebelum jadwal kontrol. Apakah saya perlu rujukan baru? Dokumen apa yang perlu saya bawa ke FKTP?', en: 'My referral expires before my follow-up. Do I need a new referral? Which documents should I take to my FKTP?' },
    ],
  },

  'dropdown-problem': {
    type: 'out',
    tone: 'warn',
    title: 'Ask which hospital can provide the service.',
    lede: 'A missing option alone does not explain why the hospital is unavailable. Ask the referring team to check the route for your condition.',
    causes: [
      { h: 'Network participation', d: 'A hospital’s BPJS agreement may have changed since the last registry check.' },
      { h: 'Service and access', d: 'The required specialty, staffing, capacity and travel time can affect referral options.' },
    ],
    steps: [
      'Check the specific branch and specialty with the hospital or BPJS 165.',
      'Ask the referring clinician for a suitable available alternative and how soon you need to attend.',
      'For ongoing care, also tell the treating hospital about any upcoming appointment or treatment you could miss.',
    ],
    scripts: [
      { who: 'At the FKTP', id: 'Poli [POLI] di [RS] tidak muncul di daftar rujukan. Fasilitas mana yang bisa menangani kondisi saya, dan bagaimana saya bisa melanjutkan perawatan?', en: 'The [CLINIC] at [HOSPITAL] isn’t in the referral list. Which facility can treat my condition, and how can I continue care?' },
    ],
  },

  'change-hospital': {
    type: 'out',
    tone: 'accent',
    title: 'Arrange a handover with your current hospital.',
    lede: 'Check when the change takes effect for your service. A follow-up letter for one hospital does not guarantee an appointment elsewhere.',
    steps: [
      'Tell the care team your next treatment date. Ask whether you should return to your FKTP or need an onward specialist referral.',
      'Ask for a medical summary and the documents required by the receiving facility. Confirm the clinic and next appointment with that facility.',
      'If you cannot arrange continued care, contact the hospital’s BPJS desk or call 165 promptly.',
    ],
    scripts: [
      { who: 'At your current hospital', id: 'Jadwal perawatan saya berikutnya tanggal [TANGGAL]. Mohon dibantu mengatur rujukan dan memastikan di mana saya bisa melanjutkan perawatan dengan JKN.', en: 'My next treatment is scheduled for [DATE]. Please help me arrange a referral and confirm where I can continue care through JKN.' },
    ],
  },
};

const MYTHS = [
  { claim: 'A higher inpatient room class lets me bypass a referral.', verdict: false,
    truth: 'Medical need and the services available determine your route. A room entitlement alone does not provide direct access to a specialist.' },
  { claim: 'A private primary care clinic ranks above a Puskesmas.', verdict: false,
    truth: 'Both can provide first-level care. What your clinician can treat locally depends on the services available.' },
  { claim: 'My starting clinic can affect which hospitals are available.', verdict: true,
    truth: 'Travel time, clinical needs and available capacity can affect the options. Ask the referring team which facilities can provide the service you need.' },
  { claim: 'A hospital can still appear in a search after announcing it will leave BPJS.', verdict: true,
    truth: 'Siloam Bali appeared in the 21 December 2026 search. It announced a change from 1 January 2027. Check the date of your appointment with the hospital.' },
  { claim: 'I can count on BPJS to refund a visit I pay for myself.', verdict: false,
    truth: 'Check planned-care coverage before paying. Providers bill BPJS directly for covered emergency care. If you think a charge was wrong, keep your receipts and ask the hospital’s BPJS desk or 165 to review it.' },
];

const TIMELINE = [
  { when: '1 Dec 2027 · scheduled', what: 'National rollout under the new JKN rules', d: 'Article 132 schedules referrals by service capability, standard inpatient classes (KRIS) and a new hospital payment system 12 months after the regulation took effect. Ask your clinic which process applies during the transition.' },
  { when: '1 Jan 2027 · announced', what: 'Siloam Bali plans to leave the network', d: 'BPJS Denpasar cited renovation. It also reported two new partners in 2026, Hermina Badung from 1 November and RSUD Giri Asih from 1 December.' },
  { when: '1 Dec 2026', what: 'Perpres 117/2026 replaces the earlier JKN regulation', d: 'Article 58 generally allows up to three months of referred care. Certain long-term cases designated by the Health Minister can continue without extending the referral. Check your record with the treating clinic.' },
  { when: 'Sep 2026', what: 'Changes to follow-up letters', d: 'BPJS Bekasi described a transition through 31 January 2027. Confirm the date and booking process with your own Bali hospital before leaving the clinic.' },
  { when: '12 Jun 2026', what: 'Hospital service ratings', d: 'Permenkes 6/2026 introduced ratings by service. The general transition runs to June 2028, with extra time for qualifying D Pratama facilities. The old A–D labels still appear on Ministry profiles.' },
];
