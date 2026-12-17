// Run in the isolated capture. Skip complex backgrounds instead of guessing a ratio.
({ rules, tokens }) => {
  const findings = [], counts = {};
  const seen = new Set();
  const rgb = value => value.match(/^rgb\((\d+), (\d+), (\d+)\)$/)?.slice(1).map(Number);
  function light(color) {
    return color.map(x => x / 255).reduce((total, x, i) =>
      total + [.2126, .7152, .0722][i] * (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4), 0);
  }
  function background(el) {
    let bg;
    for (; el; el = el.parentElement) {
      const s = getComputedStyle(el);
      if (s.opacity !== '1' || s.mixBlendMode !== 'normal' || s.filter !== 'none') return;
      if (bg) continue;
      if (s.backgroundImage !== 'none') return;
      if (s.backgroundColor === 'rgba(0, 0, 0, 0)') continue;
      bg = rgb(s.backgroundColor);
      if (!bg) return;
    }
    return bg;
  }
  const visible = el => el.getClientRects().length && getComputedStyle(el).visibility === 'visible';
  function record(rule, el, detail) {
    const box = el.getBoundingClientRect();
    const label = (el.getAttribute('aria-label') || el.innerText || el.tagName).trim().replace(/\s+/g, ' ').slice(0,48);
    const signature = [rule.id, label, detail].join('|');
    if (seen.has(signature)) return;
    seen.add(signature);
    counts[rule.id] = (counts[rule.id] || 0) + 1;
    if (counts[rule.id] > 8) return;
    const point = box.bottom > 0 && box.top < innerHeight && box.left < innerWidth && box.right > 0 ?
      [Math.round(100 * (Math.max(0,box.left)+Math.min(innerWidth,box.right))/2/innerWidth),
       Math.round(100 * (Math.max(0,box.top)+Math.min(innerHeight,box.bottom))/2/innerHeight)] : null;
    findings.push({rule:rule.id, label:el===document.body ? 'Page' : label, detail, point});
  }
  for (const rule of rules) {
    if (rule.check === 'overflow') {
      const extra = document.documentElement.scrollWidth - innerWidth;
      if (extra > 1) record(rule, document.body, extra + ' px wider than the viewport');
    } else if (rule.check === 'token') {
      const target = tokens[rule.token];
      if (!target) throw Error('Unknown token ' + rule.token);
      const probe = document.createElement('div');
      probe.style.color = target;
      const expected = probe.style.color;
      const matches = [...document.querySelectorAll(rule.selector)].filter(visible);
      if (rule.required && !matches.length) record(rule,document.body,'Missing ' + rule.selector);
      for (const el of matches) {
        const actual = getComputedStyle(el).getPropertyValue(rule.property);
        if (actual !== expected) record(rule,el,actual+' → '+target+' ('+rule.token+')');
      }
    } else if (rule.check === 'contrast') {
      for (const el of document.body.querySelectorAll('*')) {
        if (!(el instanceof HTMLElement) || ![...el.childNodes].some(n=>n.nodeType===3 && n.textContent.trim())
          || el.closest(':disabled, [aria-hidden=true], [inert]') || !visible(el)) continue;
        const s = getComputedStyle(el), fg = rgb(s.color), bg = background(el);
        if (!fg || !bg) continue;
        const [a,b] = [light(fg),light(bg)].sort((a,b)=>a-b);
        const ratio = (b+.05)/(a+.05), size = parseFloat(s.fontSize);
        const threshold = size>=24 || (size>=18.67 && +s.fontWeight>=700) ? 3 : 4.5;
        if (ratio < threshold) record(rule,el,ratio.toFixed(2)+':1 · aim for '+threshold+':1');
      }
    } else throw Error('Unknown design check');
  }
  return {findings,counts};
}
