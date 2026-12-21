/* The records and sources are native disclosures even without JavaScript. */
(() => {
  const section = document.querySelector('.careers');
  if (!section) return;

  const controls = section.querySelector('.career-controls');
  const filterButtons = [...controls.querySelectorAll('[data-filter]')];
  const person = controls.querySelector('#career-person');
  const count = controls.querySelector('.career-count');
  const expand = controls.querySelector('.all-records');
  const reset = controls.querySelector('.reset-careers');
  const records = Array.from(section.querySelectorAll('.career-events > li'), item => ({
    item,
    details: item.querySelector('.move'),
    name: item.querySelector('.move-info strong').textContent,
    direction: item.dataset.direction,
    overlap: ['apparent', 'dual'].includes(item.dataset.timing)
  }));
  const names = [...new Set(records.map(record => record.name))];
  for (const name of names.sort()) person.add(new Option(name, name));

  let filter = 'all';
  let shown = records;

  function updateToggle() {
    expand.hidden = !shown.length;
    expand.textContent = shown.every(record => record.details.open) ? 'Collapse all' : 'Expand all';
  }

  function applyFilters() {
    for (const button of filterButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    }
    shown = records.filter(record => {
      const inGroup = filter === 'all' || record.direction === filter ||
        (filter === 'overlaps' && record.overlap);
      return inGroup && (!person.value || person.value === record.name);
    });
    for (const record of records) {
      record.item.hidden = !shown.includes(record);
      record.details.open = !record.item.hidden && !!person.value;
    }

    const people = new Set(shown.map(record => record.name)).size;
    let message = shown.length + (shown.length === 1 ? ' move' : ' moves') +
      ' · ' + people + (people === 1 ? ' official' : ' officials');
    if (filter === 'overlaps' && !person.value) {
      const apparent = shown.filter(record => record.item.dataset.timing === 'apparent').length;
      const dual = shown.length - apparent;
      message = 'Apparent BPJS overlaps (' + apparent + ') · Documented insurer overlaps (' + dual + ')';
    }
    count.textContent = shown.length ? message : 'No matching records for these filters.';
    reset.hidden = filter === 'all' && !person.value;
    updateToggle();
  }

  function setView(view) {
    filter = view;
    const anchor = view === 'overlaps' ? '#overlaps' : '#roles';
    if (location.hash !== anchor && location.protocol !== 'file:') history.replaceState(null, '', anchor);
    applyFilters();
  }

  for (const button of filterButtons) {
    button.addEventListener('click', () => {
      setView(button.dataset.filter);
    });
  }
  for (const record of records) record.details.addEventListener('toggle', updateToggle);
  person.addEventListener('change', applyFilters);
  expand.addEventListener('click', () => {
    const shouldOpen = shown.some(record => !record.details.open);
    for (const record of shown) record.details.open = shouldOpen;
    updateToggle();
  });
  reset.addEventListener('click', () => {
    person.value = '';
    setView('all');
    filterButtons[0].focus({ preventScroll: true });
  });

  function openLinkedRecord() {
    if (location.hash === '#overlaps' || location.hash === '#roles') {
      filter = location.hash === '#overlaps' ? 'overlaps' : 'all';
      person.value = '';
      applyFilters();
      return;
    }
    const record = records.find(entry => '#' + entry.item.id === location.hash);
    if (!record) return;
    if (record.item.hidden) {
      filter = 'all';
      person.value = '';
      applyFilters();
    }
    record.details.open = true;
    record.item.scrollIntoView({ block: 'start' });
  }

  controls.hidden = false;
  applyFilters();
  openLinkedRecord();
  window.addEventListener('hashchange', openLinkedRecord);
})();
