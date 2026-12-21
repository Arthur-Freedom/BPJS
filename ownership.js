/* Each entry is a slice of Inhealth, in percentage points of the entire company.
   Keep slices in vertical order so transfers never cross or hide one another. */
(() => {
  const ordering = document.getElementById('holder-order');
  const body = document.querySelector('#records tbody');
  if (ordering && body) {
    const records = Array.from(body.rows, row => ({
      row,
      name: row.cells[0].textContent,
      stake: row.querySelector('meter')?.value ?? -1
    }));
    ordering.parentElement.hidden = false;
    ordering.addEventListener('change', () => {
      const sorted = [...records];
      if (ordering.value === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
      if (ordering.value === 'stake') sorted.sort((a, b) => b.stake - a.stake);
      body.replaceChildren(...sorted.map(record => record.row));
    });
  }

  const chart = document.getElementById('ownership');
  if (!chart) return;

  const deals = {
    2015: {
      title: 'BPJS sells its entire stake',
      note: 'Bank Mandiri bought BPJS Kesehatan’s 20% for Rp330 billion. It then held 80%.',
      slices: [
        ['Bank Mandiri', 'Bank Mandiri', 60], ['BPJS Kesehatan', 'Bank Mandiri', 20],
        ['Kimia Farma', 'Kimia Farma', 10], ['Jasindo', 'Jasindo', 10]
      ]
    },
    2022: {
      title: 'Jasindo transfers 10% to BPUI',
      note: 'BPUI is the parent company of IFG Life. The stakes held by Bank Mandiri and Kimia Farma stayed the same.',
      slices: [
        ['Bank Mandiri', 'Bank Mandiri', 80], ['Kimia Farma', 'Kimia Farma', 10],
        ['Jasindo', 'BPUI', 10]
      ]
    },
    2024: {
      title: 'IFG Life acquires 80% in June',
      note: 'IFG Life bought 60% of Inhealth from Bank Mandiri, 10% from Kimia Farma and 10% from BPUI.',
      slices: [
        ['Bank Mandiri', 'Bank Mandiri', 20], ['Bank Mandiri', 'IFG Life', 60],
        ['Kimia Farma', 'IFG Life', 10], ['BPUI', 'IFG Life', 10]
      ]
    },
    2026: {
      title: 'Proposed sale · Completion unconfirmed',
      note: 'If the October agreement closes, IFG Life would buy Bank Mandiri’s last 20% for Rp570 billion and own all of Inhealth.',
      proposed: true,
      slices: [['Bank Mandiri', 'IFG Life', 20], ['IFG Life', 'IFG Life', 80]]
    }
  };

  const buttons = chart.querySelectorAll('button[data-year]');
  const diagram = chart.querySelector('.ownership-flow');
  const headline = chart.querySelector('.deal-head');
  const captions = chart.querySelector('.flow-captions');
  const svgNS = 'http://www.w3.org/2000/svg';
  const height = 360;
  const scale = 2.4;

  // Center each side independently, leaving extra space between small owners.
  function side(slices, column, caption) {
    const totals = new Map();
    for (const slice of slices) {
      const name = slice[column];
      totals.set(name, (totals.get(name) || 0) + slice[2]);
    }
    const labels = document.createElement('div');
    labels.className = 'flow-owners';
    labels.setAttribute('role', 'group');
    labels.setAttribute('aria-label', caption);
    const positions = new Map();
    const gap = (height - 100 * scale) / totals.size;
    let y = gap / 2;
    for (const [name, share] of totals) {
      positions.set(name, y);
      const label = document.createElement('span');
      label.className = 'flow-owner';
      label.style.top = ((y + share * scale / 2) * 100 / height) + '%';
      label.textContent = name;
      const percent = document.createElement('b');
      percent.textContent = share + '%';
      label.append(percent);
      const edge = document.createElement('i');
      edge.style.top = (y * 100 / height) + '%';
      edge.style.height = (share * scale * 100 / height) + '%';
      labels.append(label, edge);
      y += share * scale + gap;
    }
    return { labels, positions };
  }

  function show(year) {
    const { title, note, proposed, slices } = deals[year];
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.year === year)));
    const heading = document.createElement('strong');
    heading.textContent = title;
    headline.replaceChildren(heading, note);
    const result = proposed ? 'If completed' : 'After';
    captions.lastElementChild.textContent = result;
    const from = side(slices, 0, 'Before');
    const to = side(slices, 1, result);
    const bands = document.createElement('div');
    bands.className = 'flow-bands';
    bands.setAttribute('aria-hidden', 'true');
    const svg = document.createElementNS(svgNS, 'svg');
    bands.append(svg);
    svg.setAttribute('viewBox', '0 0 300 ' + height);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    for (const [seller, buyer, share] of slices) {
      const y = from.positions.get(seller);
      const z = to.positions.get(buyer);
      const size = share * scale;
      const path = document.createElementNS(svgNS, 'path');
      path.setAttribute('d', `M 0 ${y} C 140 ${y} 160 ${z} 300 ${z}
        v ${size} C 160 ${z + size} 140 ${y + size} 0 ${y + size} Z`);
      path.setAttribute('class', seller === buyer ? 'retained' : proposed ? 'proposed' : 'transferred');
      svg.append(path);
      const label = document.createElement('span');
      label.className = path.getAttribute('class');
      label.textContent = share + '%';
      label.style.top = ((y + z + size) * 50 / height) + '%';
      bands.append(label);
      from.positions.set(seller, y + size);
      to.positions.set(buyer, z + size);
    }
    diagram.replaceChildren(from.labels, bands, to.labels);
    chart.querySelector('.flow-change').textContent = proposed ? 'Proposed transfer' : 'Changed owner';
    chart.classList.toggle('conditional', Boolean(proposed));
  }

  for (const button of buttons) button.addEventListener('click', () => show(button.dataset.year));
  show('2024');
  chart.hidden = false;
  document.querySelector('.ownership-history').open = false;
})();
