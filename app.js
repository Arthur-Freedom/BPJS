/* BPJS Referral Map — interaction layer.
   Depends on data.js (HOSPITALS, NODES, MYTHS, TIMELINE, REGISTRY_META). */

const $ = (sel, root = document) => root.querySelector(sel);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

/* ── decision engine ──────────────────────────────────────── */

const stage = $('#stage');
const crumbs = $('#crumbs');
let trail = [];

function renderQuestion(id, node) {
  const card = el('div', 'qcard');
  card.append(el('h3', null, node.q));
  if (node.hint) card.append(el('p', 'qhint', node.hint));

  const opts = el('div', 'opts');
  node.options.forEach((opt) => {
    const b = el('button', `opt${opt.tone ? ' ' + opt.tone : ''}`, opt.label);
    b.type = 'button';
    b.addEventListener('click', () => {
      trail.push({ id, label: opt.label });
      go(opt.next);
    });
    opts.append(b);
  });
  card.append(opts);
  return card;
}

function scriptBlock(s) {
  const box = el('div', 'script');
  box.append(el('div', 'who', s.who));

  /* These sentences exist to be spoken aloud. Without lang="id" inside an
     English document a screen reader renders them with an English voice. */
  const line = el('p', 'id', s.id);
  line.lang = 'id';
  box.append(line);
  box.append(el('p', 'en', s.en));

  const btn = el('button', 'copy', 'Copy Indonesian');
  btn.type = 'button';
  let timer;

  btn.addEventListener('click', async () => {
    clearTimeout(timer);
    /* navigator.clipboard is undefined outside a secure context — a LAN IP over
       plain http, for instance. Reading .writeText off undefined throws, which
       the catch handles, but check explicitly so the message is accurate. */
    if (!navigator.clipboard?.writeText) {
      btn.textContent = 'Select the text above to copy';
      return;
    }
    try {
      await navigator.clipboard.writeText(s.id);
      btn.textContent = 'Copied';
      btn.classList.add('done');
      timer = setTimeout(() => {
        btn.textContent = 'Copy Indonesian';
        btn.classList.remove('done');
      }, 2200);
    } catch {
      // Leave the instruction on screen rather than wiping it after 2 seconds.
      btn.textContent = 'Select the text above to copy';
    }
  });
  box.append(btn);
  return box;
}

function renderOutcome(node) {
  const out = el('div', 'out');
  out.dataset.tone = node.tone || 'accent';
  out.append(el('h3', null, node.title));
  out.append(el('p', 'olede', node.lede));

  if (node.causes) {
    out.append(el('h4', null, 'Why it happens'));
    const dl = el('dl', 'causes');
    node.causes.forEach((c) => {
      const wrap = el('div');
      wrap.append(el('dt', null, c.h));
      wrap.append(el('dd', null, c.d));
      dl.append(wrap);
    });
    out.append(dl);
  }

  if (node.steps) {
    out.append(el('h4', null, 'What to do'));
    const ol = el('ol', 'do');
    node.steps.forEach((s) => ol.append(el('li', null, s)));
    out.append(ol);
  }

  if (node.scripts) {
    out.append(el('h4', null, 'What to say'));
    node.scripts.forEach((s) => out.append(scriptBlock(s)));
  }

  if (node.pitfalls) {
    out.append(el('h4', null, 'Watch out'));
    const ul = el('ul', 'warn-list');
    node.pitfalls.forEach((p) => ul.append(el('li', null, p)));
    out.append(ul);
  }

  const again = el('button', 'restart', 'Start over');
  again.type = 'button';
  again.addEventListener('click', () => { trail = []; go('start'); });
  out.append(again);
  return out;
}

function renderCrumbs() {
  crumbs.replaceChildren();
  crumbs.hidden = trail.length === 0;
  if (!trail.length) return;

  trail.forEach((t, i) => {
    const b = el('button', 'crumb', t.label);
    b.type = 'button';
    b.title = 'Go back to this answer';
    b.addEventListener('click', () => {
      const target = trail[i].id;
      trail = trail.slice(0, i);
      go(target);
    });
    crumbs.append(b);
  });

  const reset = el('button', 'crumb reset', 'Start over');
  reset.type = 'button';
  reset.addEventListener('click', () => { trail = []; go('start'); });
  crumbs.append(reset);
}

/* The engine owns only hashes shaped '#/<node>'. Plain '#section' anchors belong
   to the table of contents and must be left completely alone — clearing one
   breaks scroll-to-section, and reacting to one would reset the engine every
   time the reader clicks a nav link. */
const isEngineHash = () => location.hash.startsWith('#/');

function go(id, opts = {}) {
  const node = NODES[id];
  if (!node) return;
  renderCrumbs();

  const card = node.type === 'q' ? renderQuestion(id, node) : renderOutcome(node);
  stage.replaceChildren(card);

  /* replaceChildren destroys the button the reader just activated, dropping
     focus to <body> with no announcement. Moving focus to the new heading is
     the right pattern here — an aria-live region would re-read the whole
     outcome card, which is long. Skipped on first paint so the page does not
     scroll itself on load. */
  if (!opts.noFocus) {
    const h = card.querySelector('h3');
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }

  if (opts.silent) return;

  if (node.type === 'out') {
    // Outcomes get a shareable hash, so a situation can be bookmarked or sent on.
    if (location.hash !== `#/${id}`) history.replaceState(null, '', `#/${id}`);
  } else if (isEngineHash()) {
    // Back on a question: drop our own hash, but never someone else's anchor.
    history.replaceState(null, '', location.pathname + location.search);
  }
}

function fromHash() {
  if (!isEngineHash()) return null;
  const id = location.hash.slice(2);
  return NODES[id]?.type === 'out' ? id : null;
}

/* ── referral calculator ──────────────────────────────────── */

const VALID_DAYS = 90;
const DAY_MS = 86400000;
const fmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

function midnight(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function runCalc() {
  const out = $('#calcout');
  const raw = $('#issued').value;
  if (!raw) { out.replaceChildren(); return; }

  const [y, m, d] = raw.split('-').map(Number);

  /* A two-digit year maps to 19xx via the legacy Date behaviour, which would
     otherwise render a confident "expired 36435 days ago" verdict. */
  if (!Number.isFinite(y) || y < 2000 || y > 2100) {
    const bad = el('div', 'verdict');
    bad.dataset.s = 'soon';
    bad.append(el('strong', null, 'That date does not look right'));
    bad.append(el('span', null, 'Enter the full four-digit year, and check it against Mobile JKN.'));
    out.replaceChildren(bad);
    return;
  }

  const issued = midnight(new Date(y, m - 1, d));
  const today = midnight(new Date());

  /* Calendar arithmetic, not fixed milliseconds: adding 89 * 86400000 to a local
     midnight lands an hour early across a DST fall-back and prints the wrong day.
     Day 1 is the issue date itself, so the last valid day is issued + 89. */
  const expiry = midnight(new Date(y, m - 1, d + VALID_DAYS - 1));
  const left = Math.round((expiry - today) / DAY_MS);
  const expiryText = fmt.format(new Date(expiry));

  let state, head, sub;
  if (issued > today) {
    state = 'soon';
    head = 'Date is in the future';
    sub = 'Check the issue date in Mobile JKN — a referral cannot be dated ahead.';
  } else if (left < 0) {
    state = 'dead';
    head = `Expired ${Math.abs(left)} day${Math.abs(left) === 1 ? '' : 's'} ago`;
    sub = `Ran out on ${expiryText}. Only your FKTP can issue a new referral. If you are in ongoing or post-op care, first ask the hospital's BPJS desk for a surat kontrol or resume medis and take that to the FKTP — and do not register as a self-pay patient in the meantime.`;
  } else if (left <= 14) {
    state = 'soon';
    head = left === 0 ? 'Last usable day is today' : `${left} day${left === 1 ? '' : 's'} left`;
    sub = `Last valid day is ${expiryText}. Renew now — restarting after expiry is far harder than renewing before it. Confirm the expiry in Mobile JKN, which is authoritative.`;
  } else {
    state = 'ok';
    head = `${left} days left`;
    sub = `Last valid day is ${expiryText}. This covers the first visit to that clinic; later visits need a Surat Kontrol issued at the previous one.`;
  }

  const v = el('div', 'verdict');
  v.dataset.s = state;
  v.append(el('strong', null, head));
  v.append(el('span', null, sub));
  out.replaceChildren(v);
}

/* ── hospital table ───────────────────────────────────────── */

const tbody = $('#hbody');
const countEl = $('#count');

/* #count is a live region. Typing "Siloam" fires six input events and would
   queue six announcements over each other, so settle before writing. */
let countTimer;
function setCount(text) {
  clearTimeout(countTimer);
  countTimer = setTimeout(() => { countEl.textContent = text; }, 400);
}

function matches(h, f) {
  if (f.area && h.area !== f.area) return false;
  if (f.cls && h.cls !== f.cls) return false;
  if (f.bp && h.bpjs !== f.bp) return false;
  if (!f.q) return true;
  return `${h.name} ${h.alias || ''} ${h.area}`.toLowerCase().includes(f.q);
}

function renderTable() {
  const f = {
    q: $('#q').value.trim().toLowerCase(),
    area: $('#area').value,
    cls: $('#cls').value,
    bp: $('#bp').value,
  };
  const rows = HOSPITALS.filter((h) => matches(h, f));

  tbody.replaceChildren();

  if (!rows.length) {
    const tr = el('tr');
    const td = el('td', 'empty', 'No hospital matches those filters. Try clearing the regency or class.');
    td.colSpan = 6;
    tr.append(td);
    tbody.append(tr);
    setCount('No results');
    return;
  }

  rows.forEach((h) => {
    const tr = el('tr');

    const name = el('td');
    name.append(el('span', 'nm', h.name));
    if (h.alias) name.append(el('span', 'al', h.alias));
    tr.append(name);

    tr.append(el('td', null, h.area));

    const c = el('td', 'c');
    if (h.cls) c.append(el('span', `pill ${h.cls}`, h.cls));
    else c.append(el('span', 'pill unk', '—'));
    tr.append(c);

    // Facility category is separate from legacy class and is not a routing guarantee.
    const level = h.bpjs === 'fktp' ? 'FKTP' : ['yes', 'emergency'].includes(h.bpjs) ? 'FKRTL' : '—';
    const t = el('td', 'c');
    t.append(el('span', 'tier', level));
    tr.append(t);

    const meta = BPJS_LABEL[h.bpjs];
    const bp = el('td', 'c');
    const chip = el('span', `bp ${h.bpjs}`);
    chip.append(el('span', 'bpm', meta.mark));
    chip.append(el('span', 'bpt', meta.text));
    chip.title = meta.title;
    bp.append(chip);
    tr.append(bp);

    const note = el('td', 'nt');
    if (h.kind === 'khusus') {
      note.append(el('span', 'spec', 'Specialty · '));
    }
    note.append(document.createTextNode(h.note || '—'));
    tr.append(note);

    tbody.append(tr);
  });

  const partnered = rows.filter((h) => h.bpjs === 'yes').length;
  setCount(`${rows.length} of ${HOSPITALS.length} hospitals · ${partnered} listed without an UGD flag · snapshot ${REGISTRY_META.checkedAt}`);
}

/* ── static sections ──────────────────────────────────────── */

function renderMyths() {
  const ul = $('#myth-list');

  /* Derive the counts rather than hardcoding them — a hand-written tally on a
     fact-check list is exactly the thing that drifts. */
  const t = MYTHS.filter((m) => m.verdict).length;
  const f = MYTHS.length - t;
  $('#myth-count').textContent =
    `${MYTHS.length} claims that circulate constantly in Bali. ${t} are true, ${f} are not.`;

  MYTHS.forEach((m) => {
    const li = el('li');
    const badge = el('div', `badge ${m.verdict ? 'yes' : 'no'}`, m.verdict ? '✓' : '✕');
    badge.setAttribute('role', 'img');
    badge.setAttribute('aria-label', m.verdict ? 'True' : 'False');
    li.append(badge);
    li.append(el('p', 'claim', m.claim));
    li.append(el('p', 'truth', m.truth));
    ul.append(li);
  });
}

function renderTimeline() {
  const ol = $('#timeline');
  TIMELINE.forEach((t) => {
    const li = el('li');
    li.append(el('div', 'when', t.when));
    li.append(el('h3', 'what', t.what));
    li.append(el('p', null, t.d));
    ol.append(li);
  });
}

function fillAreas() {
  const sel = $('#area');
  [...new Set(HOSPITALS.map((h) => h.area))].sort().forEach((a) => {
    sel.append(new Option(a, a));
  });
}

/* ── theme ────────────────────────────────────────────────── */

/* localStorage THROWS (not returns null) on an opaque origin or with site data
   fully blocked. Unguarded, that would abort the boot sequence and leave the
   reader a page of empty headings, since everything here is JS-rendered. */
function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem('bpjs-theme'); } catch { /* storage blocked */ }
  if (saved) document.documentElement.dataset.theme = saved;

  $('#theme').addEventListener('click', () => {
    const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
    const current = document.documentElement.dataset.theme || (prefersDark ? 'dark' : 'light');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('bpjs-theme', next); } catch { /* storage blocked */ }
  });
}

/* ── scrollspy ────────────────────────────────────────────── */

/* Track the visible set rather than reacting to individual entries: returning
   early on non-intersecting entries never clears `active`, so an instant jump
   to the top leaves the last section highlighted. */
function initSpy() {
  const links = [...document.querySelectorAll('.toc a')];
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const sections = [...document.querySelectorAll('main section[id]')];
  const visible = new Set();

  const paint = () => {
    /* The observation band is a narrow strip, so between sections nothing
       intersects. Blanking the highlight there reads as broken — keep the last
       one, except at the very top of the page where the first item is right. */
    let top = sections.find((s) => visible.has(s.id));
    if (!top && scrollY < 80) top = sections[0];
    if (!top) return;

    links.forEach((a) => { a.classList.remove('active'); a.removeAttribute('aria-current'); });
    const link = byId.get(top.id);
    if (link) { link.classList.add('active'); link.setAttribute('aria-current', 'true'); }
  };

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) visible.add(e.target.id);
      else visible.delete(e.target.id);
    });
    paint();
  }, { rootMargin: '-15% 0px -70% 0px' });

  sections.forEach((s) => obs.observe(s));
}

/* ── boot ─────────────────────────────────────────────────── */

if (typeof NODES === 'undefined' || typeof HOSPITALS === 'undefined') {
  document.querySelector('main').prepend(
    Object.assign(document.createElement('p'), {
      className: 'disclaim',
      textContent: 'Reference data failed to load. Call BPJS 165 or use faskes.bpjs-kesehatan.go.id directly.',
    })
  );
  throw new Error('data.js did not load');
}

/* Content first, theme last: a storage failure must never precede rendering. */
go(fromHash() || 'start', { noFocus: true });

addEventListener('hashchange', () => {
  if (!isEngineHash()) return;
  const id = fromHash();
  trail = [];
  if (id) {
    go(id, { silent: true });
  } else {
    // '#/nope' — strip the bogus hash rather than leave the URL advertising it.
    history.replaceState(null, '', location.pathname + location.search);
    go('start');
  }
});
fillAreas();
renderTable();
renderMyths();
renderTimeline();
initSpy();
initTheme();

$('#issued').addEventListener('input', runCalc);
['#q', '#area', '#cls', '#bp'].forEach((s) => {
  $(s).addEventListener('input', renderTable);
});
