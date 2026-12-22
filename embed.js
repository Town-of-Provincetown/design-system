// The Design System's own routes for the shared tool connection. Standalone
// and offline editions keep their own navigation, history, and keyboard.
(() => {
  const kit = window.woodblockKit;
  if (!kit?.embedded) return;
  const page = document.currentScript.dataset.page;
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('embed.css', document.currentScript.src).href;
  document.head.append(style);

  const root = new URL(page === 'workshop' ? './' : '../', location.href);
  const route = () => {
    const hash = location.hash.slice(1);
    if (page !== 'workshop') return page + (hash ? '/' + hash : '');
    if (['water','land','services'].includes(hash)) return 'motion/' + hash;
    return hash || 'home';
  };
  // Keep copy-link and open-in-new-tab destinations independent of the shell.
  document.addEventListener('contextmenu', e => {
    const a = e.target.closest('a[href]')
    if (!a || !a.getAttribute('href').startsWith('#')) return;
    const standalone = new URL(a.href);
    standalone.searchParams.delete('embed');
    standalone.searchParams.delete('layout');
    a.href = standalone.href;
  }, true);
  if (page === 'workshop' && !location.hash) history.replaceState(null,'','#home');
  kit.connect({
    id: 'design-system',
    route,
    go(path) {
      const [section, ...detail] = path.split('/');
      if (page === 'workshop') {
        if (!['home','motion','directions','studies','mix','saved'].includes(section)) return false;
        if (section === 'saved') document.querySelector('#saved').click();
        else kit.replaceHash(detail[0] || section);
      } else if (section !== page) return false;
      else kit.replaceHash(detail.join('/'));
      return true;
    },
    follow(url) {
      const hash = url.hash.slice(1);
      if (url.origin !== location.origin) return null;
      if (url.pathname === location.pathname && kit.valid(hash)) {
        if (page !== 'workshop') return page + '/' + hash;
        return ['water','land','services'].includes(hash) ? 'motion/' + hash : hash;
      }
      if (page !== 'workshop') return null;
      return ['explorer','review','templates','kit'].find(id => url.pathname === root.pathname + id + '/') || null;
    }
  });
})();
