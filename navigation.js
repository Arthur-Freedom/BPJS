/* Both menus remain usable as native disclosures without JavaScript. */
(() => {
  const narrow = window.matchMedia('(max-width: 60rem)');
  const menus = [...document.querySelectorAll('.rail nav > details')];

  function arrangeMenus() {
    for (const menu of menus) menu.open = !narrow.matches;
  }

  for (const menu of menus) {
    menu.addEventListener('toggle', () => {
      if (!narrow.matches || !menu.open) return;
      for (const sibling of menus) {
        if (sibling !== menu) sibling.open = false;
      }
    });
    menu.addEventListener('click', event => {
      if (narrow.matches && event.target.closest('a')) menu.open = false;
    });
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
  }

  arrangeMenus();
  narrow.addEventListener('change', arrangeMenus);

  const sections = [...document.querySelectorAll('.page-menu a')];
  if (!document.querySelector('main.report')) return;
  function showLocation() {
    for (const link of sections) {
      if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('hashchange', showLocation);
  showLocation();
})();
