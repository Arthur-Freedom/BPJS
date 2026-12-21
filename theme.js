/* localStorage THROWS (not returns null) on an opaque origin or with site data
   fully blocked. Unguarded, that would abort the boot sequence and leave the
   reader a page of empty headings, since everything here is JS-rendered. */
function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem('bpjs-theme'); } catch { /* storage blocked */ }
  if (saved) document.documentElement.dataset.theme = saved;

  document.getElementById('theme').addEventListener('click', () => {
    const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
    const current = document.documentElement.dataset.theme || (prefersDark ? 'dark' : 'light');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('bpjs-theme', next); } catch { /* storage blocked */ }
  });
}

initTheme();
