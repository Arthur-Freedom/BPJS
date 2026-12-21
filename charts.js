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
      const counts = [active, arrears, change].map(Number);
      return { name, counts, total: sum(counts) };
    });
    const activeTotal = sum(rows.map(row => row.counts[0]));
    const enrolled = sum(rows.map(row => row.total));
    chart.style.setProperty('--national-rate', percent(activeTotal, enrolled, 6));
    chart.querySelector('.rate-reference').textContent =
      'The line marks the national active rate of ' + percent(activeTotal, enrolled) + '.';

    const list = chart.querySelector('.rate-list');
    rows.sort((a, b) => b.counts[0] / b.total - a.counts[0] / a.total);
    for (const { name, counts, total } of rows) {
      const [active, late, changed] = counts;
      const details = element('details', 'rate-row');
      const summary = element('summary', '');
      const title = element('span', 'rate-name', name);
      const value = element('b', 'rate-value', percent(active, total));
      value.append(element('span', 'vh', ' active'));
      summary.append(title, bar([active], total), value);

      const breakdown = element('div', 'rate-detail');
      breakdown.append(element('strong', '', number(total) + ' members enrolled'));
      const labels = ['Active coverage', 'Inactive due to overdue payments', 'Inactive after a status change'];
      const stats = element('dl', 'rate-values');
      counts.forEach((n, i) => {
        stats.append(element('dt', '', labels[i]), element('dd', '', number(n) + ' (' + percent(n, total, 2) + ')'));
      });
      breakdown.append(stats);
      const inactive = late + changed;
      if (inactive) {
        const reason = late === 0
          ? 'All ' + number(inactive) + ' inactive members in this group had a status change.'
          : 'Of the ' + number(inactive) + ' inactive members, ' + percent(late, inactive) + ' had overdue payments.';
        breakdown.append(element('p', '', reason));
      }
      details.append(summary, breakdown);
      list.append(details);
    }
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
    if (chart.id === 'groups') {
      membershipChart(chart, table);
      panel.open = false;
      chart.hidden = false;
      continue;
    }
    const render = revenueChart(chart, table);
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
