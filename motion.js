const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let mode = 0,
  rate = 1,
  time = duration,
  frame = 0,
  still = reduced.matches,
  events = [false, 0, false];
let withCloud = true,
  comparisonFrame = 0;

function drawWater(svg, progress, cloud) {
  const contours = waterContours(progress, cloud);
  svg.querySelectorAll('[data-part^="water"]').forEach((layer, i) => {
    layer.setAttribute('d', contours[i]);
  });
}

function waterChoices() {
  return `<div class="water-choices" role="group" aria-label="Water level icon">
    ${[true, false]
      .map(
        (
          cloud,
        ) => `<button data-cloud="${cloud}" aria-pressed="${cloud === withCloud}">
    ${mark(0, mode, cloud ? 'sky' : 'sea', cloud)}
    ${cloud ? 'Waves + cloud' : 'Waves only'}</button>`,
      )
      .join('')}
    <button data-motion="compare" class="btn" ${still ? 'disabled' : ''}>${icon('wave')}Replay both</button>
  </div>`;
}

function stopComparison() {
  cancelAnimationFrame(comparisonFrame);
  comparisonFrame = 0;
}

function compareWater() {
  if (still || comparisonFrame) return;
  const start = performance.now();
  const choices = modal.querySelectorAll('[data-cloud]');
  const button = modal.querySelector('[data-motion="compare"]');
  button.disabled = true;
  function tick(now) {
    const progress = Math.min(1, (Math.max(0, now - start) * rate) / duration);
    choices.forEach((el) =>
      drawWater(el, progress, el.dataset.cloud === 'true'),
    );
    if (progress < 1) comparisonFrame = requestAnimationFrame(tick);
    else {
      stopComparison();
      button.disabled = false;
    }
  }
  comparisonFrame = requestAnimationFrame(tick);
}
document.querySelector('#modal').addEventListener('close', stopComparison);

// Home and the study render the same three marks on the same timeline.
function paintMarks(root, ms, cloud) {
  const pct = (start, length) =>
    Math.min(1, Math.max(0, (ms - start) / length));
  const enter = (a, b) => 1 - (1 - pct(a, b)) ** 3;
  const part = (k) => root.querySelector('[data-part="' + k + '"]');
  function move(key, u, x, y, spin, scale = 0.4) {
    const g = part(key),
      v = 1 - u;
    g.setAttribute(
      'transform',
      `translate(${112 + x * v} ${112 + y * v}) rotate(${spin * v}) scale(${1 - scale * v}) translate(-112 -112)`,
    );
    g.setAttribute('opacity', Math.min(1, u * 1.7));
  }
  drawWater(root, ms / duration, cloud);
  const fold = enter(125, 650);
  part('fold').setAttribute(
    'transform',
    `translate(112 0) scale(${fold} 1) translate(-112 0)`,
  );
  const land = enter(320, 650),
    bounce = 8 * Math.sin(Math.PI * pct(530, 380));
  move('pin', land, 0, -37, 0, 0.24);
  part('pin').setAttribute(
    'transform',
    `translate(0 ${bounce}) ` + part('pin').getAttribute('transform'),
  );
  move('rear', enter(270, 640), 18, 40, 28, 0.26);
  move('ticket', enter(355, 670), -15, 58, -24, 0.24);
  part('letter').setAttribute('stroke-dasharray', pct(705, 495) + ' 2');
  part('letter').setAttribute('opacity', pct(705, 90));
}

let homeFrame;
function replayHome() {
  cancelAnimationFrame(homeFrame);
  const root = document.querySelector('.home-marks');
  if (!root) return;
  const replay = root.querySelector('button');
  replay.disabled = still;
  const start = performance.now();
  function tick(now) {
    if (!root.isConnected) return;
    const ms = still ? duration : Math.min(duration, Math.max(0, now - start));
    paintMarks(root, ms, true);
    if (ms < duration) homeFrame = requestAnimationFrame(tick);
  }
  tick(start);
}

function drawFrame(ms) {
  time = ms;
  const root = document.querySelector('.motion-stage');
  if (!root) return;
  paintMarks(root, ms, withCloud);
  $('#seek').value = ms;
  $('#seek').style.setProperty('--pos', (ms / duration) * 100 + '%');
  $('#time').textContent = (ms / 1000).toFixed(2) + ' s';
}
function stopPlayer() {
  cancelAnimationFrame(frame);
  frame = 0;
}
function updateControls() {
  const button = $('#play');
  if (!button) return;
  button.disabled = still;
  $('#speed').disabled = still;
  const symbol = frame
    ? 'M7 5v14M17 5v14'
    : time >= duration
      ? 'M3 11a9 9 0 1 1 2 7M3 4v7h7'
      : 'M6 4l13 8-13 8Z';
  button.innerHTML = `<svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${symbol}"/></svg>${frame ? 'Pause' : time >= duration ? 'Replay' : 'Play'}`;
}
function playback() {
  if (still) return;
  if (frame) {
    stopPlayer();
    updateControls();
    return;
  }
  if (time >= duration) drawFrame(0);
  let last = performance.now();
  function tick(now) {
    drawFrame(Math.min(duration, time + Math.max(0, now - last) * rate));
    last = now;
    if (time >= duration) {
      frame = 0;
      updateControls();
    } else frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
  updateControls();
}
function swatches(t) {
  return `<div class="ramp" aria-hidden="true">${[t.action, t.core, t.spark, t.light].map((c) => `<i style="background:${mode === 2 ? '#202220' : c}"></i>`).join('')}</div>`;
}
function lockup(i) {
  const t = families[i];
  return `<button class="lockup" data-open="${i}" style="${colorVars(i, mode)}" aria-label="Explore ${t.name} colors and motion">
 <span class="glyph">${mark(i, mode, 'ppc', withCloud)}</span><strong>${t.name}</strong>${swatches(t)}</button>`;
}
function markDetails(i) {
  const t = families[i];
  dialog(
    t.name,
    `<div class="pad stack">${i === 0 ? waterChoices() : `<div class="spec-icon" style="${colorVars(i, mode)}">${mark(i, mode, 'detail')}</div>`}
 <h3>${t.example}</h3><p>${t.note}</p>
 <div class="legend">${['action', 'core', 'spark', 'light'].map((k) => `<div><i style="background:${t[k]}"></i>${k} ${t[k]}</div>`).join('')}</div>
 <p>Use the darkest color for text on white. Keep the brighter hues in the artwork.</p>
 <div class="actions"><button class="btn dark" data-svg="${i}">${icon('download')}${modes[mode]} SVG</button>
 <button class="btn" data-motion="css">Color &amp; motion CSS</button></div></div>`,
  );
}
function sample(i) {
  const t = families[i];
  const demo = [
    `<div class="liveNumber"><span>8.4</span><span id="lastDigit">${events[0] ? 6 : 2}</span><small>ft</small></div><span id="when">${events[0] ? '10:10' : '10:00'} AM ET</span>`,
    `<div class="stopbar" role="group" aria-label="Pier stop"><div class="slide" style="transform:translateX(${events[1] * 100}%)"></div>${['Landing', 'Office', 'Ferry'].map((n, k) => `<button data-stop="${k}" aria-pressed="${events[1] === k}">${n}</button>`).join('')}</div>`,
    `<button class="confirm" aria-pressed="${events[2]}" data-test="2"><span>${icon('check')}</span>Proof of residency</button>`,
  ][i];
  return `<article class="effect" style="${colorVars(i, mode)}"><div class="spread"><h3>${t.example}</h3><small>${t.ms} ms</small></div>
 <div class="sample" aria-live="polite">${demo}</div>
 <div class="spread"><span>${['Digit crossfade', 'Sliding tab', 'Stroke reveal'][i]}</span><button class="explore" data-test="${i}">${['Update', 'Next stop', 'Toggle'][i]}${icon('arrow')}</button></div></article>`;
}
function act(i, which) {
  const box = document.querySelectorAll('.effect')[i];
  if (i === 0) {
    events[0] = !events[0];
    const n = $('#lastDigit'),
      prev = n.textContent;
    n.getAnimations().forEach((a) => a.cancel());
    n.textContent = events[0] ? '6' : '2';
    $('#when').textContent = (events[0] ? '10:10' : '10:00') + ' AM ET';
    if (!still) {
      const old = document.createElement('span');
      old.textContent = prev;
      old.className = 'old';
      old.setAttribute('aria-hidden', 'true');
      n.parentElement.querySelector('.old')?.remove();
      old.style.left = n.offsetLeft + 'px';
      n.parentElement.append(old);
      old.animate([{ opacity: 1 }, { opacity: 0 }], families[i].ms).onfinish =
        () => old.remove();
      n.animate([{ opacity: 0 }, { opacity: 1 }], families[i].ms);
    }
  } else if (i === 1) {
    events[1] = which ?? (events[1] + 1) % 3;
    box.querySelector('.slide').style.transform =
      'translateX(' + events[1] * 100 + '%)';
    box
      .querySelectorAll('[data-stop]')
      .forEach((b, k) => b.setAttribute('aria-pressed', k === events[1]));
  } else {
    events[2] = !events[2];
    box.querySelector('.confirm').setAttribute('aria-pressed', events[2]);
  }
}
function motionBoard() {
  return (
    intro(
      'Color and Motion',
      'Three color and motion families for Provincetown’s civic apps.',
      `<div class="seg" role="group" aria-label="Color treatment">${modes.map((m, i) => `<button data-mode="${i}" aria-pressed="${mode === i}">${m}</button>`).join('')}</div>`,
    ) +
    `<section class="motion-stage" aria-label="Color and motion families">
 <div class="marks">${families.map((_, i) => lockup(i)).join('')}</div>
 <div class="player">
 <button id="play" data-motion="play">Replay</button>
 <input type="range" min="0" max="${duration}" value="${time}" id="seek" aria-label="Animation time in milliseconds">
 <output id="time" aria-live="off"></output>
 <button id="speed" data-motion="speed" aria-label="Half speed" aria-pressed="${rate === 0.5}">${rate}×</button>
 <label class="reduce"><input type="checkbox" id="reduced" ${still ? 'checked' : ''} ${reduced.matches ? 'disabled' : ''}>Reduced motion</label>
 </div></section>
 <div class="spread sectionhead"><h2>Motion in use</h2><button class="guide" data-motion="notes">${icon('book')}Design notes</button></div>
 <div class="grid effects">${families.map((_, i) => sample(i)).join('')}</div>
 <div class="spread footnote"><p>Sample data only. Select an icon to inspect its colors or save the SVG.</p><button class="explore" data-motion="css">${icon('download')}Export CSS</button></div>`
  );
}
function initPlayer() {
  main.classList.toggle('still', still);
  drawFrame(duration);
  updateControls();
  $('#seek').oninput = (e) => {
    stopPlayer();
    drawFrame(+e.target.value);
    updateControls();
  };
  $('#reduced').onchange = (e) => setReduced(e.target.checked);
}
function setReduced(next) {
  still = reduced.matches || next;
  main.classList.toggle('still', still);
  const compare = modal.querySelector('[data-motion="compare"]');
  if (compare) {
    stopComparison();
    compare.disabled = still;
    modal
      .querySelectorAll('[data-cloud]')
      .forEach((b) => drawWater(b, 1, b.dataset.cloud === 'true'));
  }
  if (!$('#seek')) return replayHome();
  stopPlayer();
  drawFrame(duration);
  updateControls();
  $('#reduced').checked = still;
  $('#reduced').disabled = reduced.matches;
}
reduced.addEventListener('change', () => setReduced(reduced.matches));
function motionNotes() {
  dialog(
    'Design notes',
    `<div class="pad stack">
 <section><h3>Choose a family by task</h3><p>Use Water for harbor conditions, Land for places and maps, and Services for applications and payments. In Mix &amp; match, try any palette on any task.</p></section>
 <section><h3>How the hues shift</h3><p>Inspired by <a href="https://design.google/library/google-ai-era-visual-identity" target="_blank" rel="noopener">Google in the AI Era</a>, Water shifts from cobalt to cyan, Land from sea green to lime, and Services from rose to amber.</p></section>
 <section><h3>One change at a time</h3><p>The <a href="https://transitions.dev/" target="_blank" rel="noopener">Transitions.dev library</a> inspired the digit crossfade, sliding tabs, and drawn check. Keep labels still. Reserve the longer icon sequence for introductions.</p></section>
 <section><h3>Five-minute critique</h3><p>Start in One ink. Can you identify the services at phone size? Compare Flat and Luminous. Which colors help you find a service? Try each control with reduced motion and check that the outcome is still clear.</p></section>
 <div class="actions"><button class="btn dark" data-act="guide">Workshop notes</button><a href="#studies" class="btn">Compare app studies</a></div>
 </div>`,
  );
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if ('mode' in d) {
    mode = +d.mode;
    document
      .querySelectorAll('[data-mode]')
      .forEach((btn, i) => btn.setAttribute('aria-pressed', i === mode));
    $('.marks').innerHTML = families.map((_, i) => lockup(i)).join('');
    document
      .querySelectorAll('.effect')
      .forEach((el, i) => (el.style.cssText = colorVars(i, mode)));
    drawFrame(time);
  }
  if ('open' in d) {
    stopPlayer();
    updateControls();
    if (location.protocol !== 'file:')
      history.replaceState(null, '', '#' + families[d.open].id);
    window.woodblock?.notify('motion/' + families[d.open].id, 'replace');
    markDetails(+d.open);
  }
  if ('cloud' in d) {
    withCloud = d.cloud === 'true';
    modal
      .querySelectorAll('[data-cloud]')
      .forEach((choice) => choice.setAttribute('aria-pressed', choice === b));
    $('.marks .glyph').innerHTML = mark(0, mode, 'ppc', withCloud);
    drawFrame(time);
  }
  if ('svg' in d)
    download(
      families[d.svg].icon +
        (d.svg === '0' && !withCloud ? '-waves' : '') +
        '-' +
        modes[mode].toLowerCase().replace(' ', '-') +
        '.svg',
      mark(+d.svg, mode, 'ppc', withCloud),
    );
  if ('test' in d) act(+d.test);
  if ('stop' in d) act(1, +d.stop);
  switch (d.motion) {
    case 'compare':
      compareWater();
      break;
    case 'play':
      playback();
      break;
    case 'speed':
      rate = rate === 1 ? 0.5 : 1;
      b.textContent = rate + '×';
      b.setAttribute('aria-pressed', rate === 0.5);
      break;
    case 'notes':
      motionNotes();
      break;
    case 'css':
      download('provincetown-motion.css', motionTokens());
      break;
  }
});
