// Only the embedded document participates. Standalone and offline editions
// keep their own navigation, history, and keyboard behavior.
(() => {
  if (new URLSearchParams(location.search).get('embed') !== 'woodblock') return;
  const page = document.currentScript.dataset.page;
  if (new URLSearchParams(location.search).get('layout') !== 'v1')
    document.documentElement.dataset.legacyShell = '';
  document.documentElement.dataset.embed = 'woodblock';
  document.documentElement.style.colorScheme = 'only light';
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('embed.css', document.currentScript.src).href;
  document.head.append(style);
  const template = document.createElement('link');
  template.rel = 'stylesheet';
  template.href = new URL('shared.css', document.currentScript.src).href;
  document.head.append(template);

  const origin = location.origin;
  const send = (type, fields = {}) => {
    if (parent !== window) parent.postMessage({version:1, tool:'design-system', type, ...fields}, origin);
  };
  const valid = /^[a-z0-9-]+(?:\/[a-z0-9-]+){0,2}$/i;
  const root = new URL(page === 'workshop' ? './' : '../', location.href);
  const route = () => {
    const hash = location.hash.slice(1);
    if (page !== 'workshop') return page + (hash ? '/' + hash : '');
    if (['water','land','services'].includes(hash)) return 'motion/' + hash;
    return hash || 'home';
  };
  const notify = (path, mode = 'push') => send('tool.location', {path, mode});
  function replace(hash) {
    const next = hash ? '#' + hash : '';
    if (next === location.hash) return;
    history.replaceState(null, '', location.pathname + location.search + next);
    window.dispatchEvent(new Event('hashchange'));
  }
  function visit(hash) {
    replace(hash);
    notify(route());
  }
  window.woodblock = {visit, notify};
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
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const url = new URL(a.href);
    if (url.origin !== origin || a.download || a.target === '_blank') return;
    if (url.pathname === location.pathname && valid.test(url.hash.slice(1))) {
      e.preventDefault();
      visit(url.hash.slice(1));
    } else if (page === 'workshop') {
      for (const id of ['explorer','review','templates']) {
        if (url.pathname === root.pathname + id + '/') {
          e.preventDefault();
          notify(id);
        }
      }
    }
  }, true);
  for (const event of ['pointerdown','focusin']) {
    document.addEventListener(event, () => send('tool.interact'), true);
  }
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      send('tool.shortcut', {action:'search'});
    }
  }, true);
  window.addEventListener('message', e => {
    const m = e.data;
    if (parent === window || e.source !== parent || e.origin !== origin ||
        m?.version !== 1 || m.tool !== 'design-system' || m.type !== 'tool.navigate' ||
        typeof m.path !== 'string' || m.path.length > 160 || !valid.test(m.path) ||
        !Number.isSafeInteger(m.request)) return;
    const [section, ...detail] = m.path.split('/');
    if (page === 'workshop') {
      if (!['home','motion','directions','studies','mix','saved'].includes(section)) return;
      if (section === 'saved') document.querySelector('#saved').click();
      else replace(detail[0] || section);
    } else if (section !== page) return;
    else replace(detail.join('/'));
    send('tool.location', {path:route(), mode:'ack', request:m.request});
  });
  document.addEventListener('DOMContentLoaded', () => send('tool.ready', {path:route()}));
})();
