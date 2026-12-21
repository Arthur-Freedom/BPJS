/* BPJS — interaction layer.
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
    out.append(el('h4', null, 'What to check'));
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

const ESTIMATE_DAYS = 90;
const DAY_MS = 86400000;
const fmt = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});
const baliDay = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Makassar', year: 'numeric', month: '2-digit', day: '2-digit',
});

// Treat dates as whole calendar days, including for visitors outside Indonesia.
function dateResult(raw, basis, now = new Date()) {
  const today = Object.fromEntries(baliDay.formatToParts(now).map(p => [p.type, p.value]));
  const start = Date.UTC(+today.year, +today.month - 1, +today.day);
  const date = Date.parse(raw + 'T00:00:00Z');
  if (!Number.isFinite(date) || raw < '2000-01-01' || raw > '2100-12-31' ||
      new Date(date).toISOString().slice(0, 10) !== raw) {
    return ['soon', 'Check the date', 'Enter the full date shown on your referral.'];
  }
  if (basis === 'issue') {
    if (date > start) return ['soon', 'Future issue date', 'Check the date on your record.'];
    const day90 = date + (ESTIMATE_DAYS - 1) * DAY_MS;
    return ['soon', 'Estimated day 90 · ' + fmt.format(day90),
      'Confirm the actual end date with your clinic. Your follow-up plan and any long-term exception still matter.'];
  }
  const left = (date - start) / DAY_MS;
  if (left < 0) return ['dead', 'Recorded end date passed',
    'For a first visit, ask your FKTP for reassessment. For ongoing care, ask the treating hospital whether you need an extension.'];
  return [left <= 14 ? 'soon' : 'ok',
    left === 0 ? 'Recorded end date is today' : left + (left === 1 ? ' day' : ' days') + ' until the recorded end date',
    'Check the appointment date and referral with the hospital. For follow-up, confirm your Surat Kontrol.'];
}

function runCalc() {
  const out = $('#calcout');
  const raw = $('#issued').value;
  if (!raw) { out.replaceChildren(); return; }
  const [state, head, sub] = dateResult(raw, $('#basis').value);
  const verdict = el('span', 'verdict');
  verdict.dataset.s = state;
  verdict.append(el('strong', null, head), el('span', null, sub));
  out.replaceChildren(verdict);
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
  return `${h.name} ${h.alias || ''} ${h.area} ${h.registryCode || ''} ${h.sirsId || ''} ${h.extraCode || ''}`.toLowerCase().includes(f.q);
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
    if (h.notice) {
      const link = el('a', 'notice-link', h.notice.label);
      link.href = h.notice.href;
      name.append(link);
    }
    if (h.alias) name.append(el('span', 'al', h.alias));
    if (h.registryCode) name.append(el('span', 'al', h.registryCode));
    tr.append(name);

    tr.append(el('td', null, h.area));

    const c = el('td', 'c');
    if (h.sirsId) {
      const label = h.cls === 'D PRATAMA' ? 'D Pratama' : h.cls;
      const profile = el('a', 'pill ' + h.cls[0], label);
      profile.href = 'https://sirs.kemkes.go.id/fo/home/profile_rs/' + h.sirsId;
      profile.setAttribute('aria-label', h.name + ' · Ministry profile, legacy class ' + label);
      c.append(profile);
    } else c.append(el('span', 'pill unk', '—'));
    tr.append(c);

    // Facility category is separate from legacy class and is not a routing guarantee.
    const level = h.bpjs === 'fktp' ? 'FKTP' : ['yes', 'emergency'].includes(h.bpjs) ? 'FKRTL' : '—';
    const t = el('td', 'c');
    t.append(el('span', 'tier', level));
    tr.append(t);

    const meta = BPJS_LABEL[h.bpjs];
    const bp = el('td', 'c');
    const chip = el('span', `bp ${h.notice ? 'historical' : h.bpjs}`);
    if (!h.notice) chip.append(el('span', 'bpm', meta.mark));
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

    const labels = ['Hospital', 'Regency', 'Class', 'Level', 'Snapshot', 'Notes'];
    [...tr.cells].forEach((cell, i) => { cell.dataset.label = labels[i]; });
    tbody.append(tr);
  });

  const listed = rows.filter((h) => h.bpjs === 'yes').length;
  setCount(`${rows.length} of ${HOSPITALS.length} hospitals · ${listed} listed without an UGD flag · snapshot ${REGISTRY_META.checkedAt}`);
}

/* ── static sections ──────────────────────────────────────── */

function renderMyths() {
  const ul = $('#myth-list');

  /* Derive the counts rather than hardcoding them — a hand-written tally on a
     fact-check list is exactly the thing that drifts. */
  const t = MYTHS.filter((m) => m.verdict).length;
  const f = MYTHS.length - t;
  $('#myth-count').textContent =
    `${MYTHS.length} claims checked · ${t} true · ${f} false`;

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


go(fromHash() || 'start', { noFocus: true });
if (fromHash()) $('#decide').scrollIntoView({ behavior: 'instant' });

addEventListener('hashchange', () => {
  if (!isEngineHash()) return;
  const id = fromHash();
  trail = [];
  if (id) {
    go(id, { silent: true });
    $('#decide').scrollIntoView();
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


$('#basis').addEventListener('change', () => {
  $('#issued').value = '';
  $('#date-label').textContent = $('#basis').value === 'issue' ? 'Referral issued on' : 'Referral ends on';
  runCalc();
});
$('#issued').addEventListener('input', runCalc);
['#q', '#area', '#cls', '#bp'].forEach((s) => {
  $(s).addEventListener('input', renderTable);
});
