/* The tables remain available when scripts are disabled. */
(() => {
  const sum = values => values.reduce((n, value) => n + value, 0);
  const percent = (a, b, digits = 1) => (100 * a / b).toFixed(digits) + '%';
  const number = n => n.toLocaleString('en-US');

  function element(tag, className, label = '') {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = label;
    return el;
  }

  function bar(values, limit) {
    const track = element('span', 'plot-track');
    track.setAttribute('aria-hidden', 'true');
    values.forEach((value, i) => {
      const segment = element('span', 'key-' + i);
      segment.style.width = percent(value, limit, 6);
      track.append(segment);
    });
    return track;
  }

  function pair(label, value, className) {
    const line = element('span', className);
    line.append(element('span', '', label), element('b', '', value));
    return line;
  }

  function membershipChart(chart, table) {
    const rows = Array.from(table.tBodies[0].rows, row => {
      const { name, active, arrears, change } = row.dataset;
      const values = [active, arrears, change].map(Number);
      return { name, values, total: sum(values) };
    });
    const largest = Math.max(...rows.map(row => row.total));
    const note = chart.querySelector('.plot-note');
    const area = chart.querySelector('.plot-area');
    const overdue = rows.map(row => row.values[1]);
    let selected = overdue.indexOf(Math.max(...overdue));

    return mode => {
      const inactive = mode === 'inactive';
      const people = mode === 'people';
      const label = people ? 'Enrolled · people' : inactive ? 'Overdue · % of inactive' : 'Active · % of group';
      area.replaceChildren(element('p', 'plot-scale', label));
      const buttons = rows.map(({ name, values, total }, index) => {
        const [active, late, changed] = values;
        const shown = inactive ? [0, late, changed] : values;
        const value = people ? number(total) : inactive ? percent(late, late + changed, 2) : percent(active, total, 2);
        const button = element('button', 'plot-row');
        button.type = 'button';
        button.append(pair(name, value, 'plot-label'), bar(shown, people ? largest : sum(shown)));
        button.addEventListener('click', () => select(index));
        area.append(button);
        return button;
      });

      function select(index) {
        selected = index;
        buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
        const { name, values, total } = rows[index];
        const [active, late, changed] = values;
        const detail = inactive
          ? number(late + changed) + ' inactive members'
          : number(total) + ' enrolled, including ' + number(active) + ' active members';
        note.replaceChildren(element('strong', '', name + ' · ' + detail));
        note.append(pair('Inactive due to arrears', number(late), 'plot-line'));
        note.append(pair('Inactive after status changes', number(changed), 'plot-line'));
      }
      select(selected);
    };
  }

  function revenueChart(chart, table) {
    const rows = table.tBodies[0].rows;
    const read = year => [0, 1].map(i => Number(rows[i].cells[year].textContent.replaceAll(',', '')));
    const prior = read(1);
    const current = read(2);
    const delta = current.map((v, i) => v - prior[i]);
    const area = chart.querySelector('.plot-area');
    const note = chart.querySelector('.plot-note');
    const money = n => 'Rp' + number(n) + ' bn';

    return mode => {
      const share = mode === 'ratio';
      const growth = mode === 'delta';
      const groups = growth ? [['Added revenue', delta]] : [['2025', prior], ['2026', current]];
      area.replaceChildren(element('p', 'plot-scale', share ? 'Share of each year’s revenue' : 'Rp billion'));
      for (const [period, values] of groups) {
        const total = sum(values);
        const format = value => share ? percent(value, total) : money(value);
        const row = element('div', 'revenue-row');
        row.append(pair(period, share ? '' : money(total), 'plot-label'));
        row.append(bar(values, share || growth ? total : sum(current)));
        row.append(pair('Private ' + format(values[0]), 'BPJS ' + format(values[1]), 'plot-line'));
        area.append(row);
      }
      const previous = percent(prior[1], sum(prior));
      const latest = percent(current[1], sum(current));
      note.textContent = growth
        ? 'Of each Rp100 in additional revenue, about Rp' + Math.round(100 * delta[0] / sum(delta)) + ' came from private payers.'
        : share
          ? 'BPJS’s share fell from ' + previous + ' to ' + latest + ' as private revenue grew faster.'
          : 'Revenue from both sources grew. Private payers added ' + money(delta[0]) + ' and BPJS added ' + money(delta[1]) + '.';
    };
  }

  for (const chart of document.querySelectorAll('.explorer')) {
    const panel = document.getElementById(chart.id + '-table');
    const table = panel.querySelector('table');
    const render = chart.id === 'groups' ? membershipChart(chart, table) : revenueChart(chart, table);
    const modes = [...chart.querySelectorAll('button[data-mode]')];
    function choose(mode) {
      modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
      chart.dataset.view = mode;
      render(mode);
    }
    modes.forEach(button => button.addEventListener('click', () => choose(button.dataset.mode)));
    choose(modes[0].dataset.mode);
    panel.open = false;
    chart.hidden = false;
  }
})();
