{
const $ = id => document.getElementById(id);
const S = [...document.querySelectorAll('.slide')];
const story = $('story'), hint = $('hint'), live = $('live'), rooms = [...document.querySelectorAll('.room')];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = x => Math.min(1, Math.max(0, x));
const sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

const Q = new URLSearchParams(location.search), BOOTH = Q.get('v') === 'booth';
// people who only know us from the photo booth: same letter, true words
if (BOOTH) { const T = { b1: 'A letter for our photo booth guests, from MJ\u00a0&\u00a0Ryan.', b2: 'You took photos in our booth.', b3: 'You stepped into our booth.', b4: 'For our photo booth guests', b5: 'Thank you for stopping by our booth.' }; for (const k in T) $(k).textContent = T[k]; }
// which screens get seen: a random number for this one visit, the screen, the campaign. No address, no name, nothing kept on the phone.
const VISIT = (() => { const b = new Uint8Array(8); try { crypto.getRandomValues(b); } catch (e) { for (let i = 0; i < 8; i++) b[i] = Math.random() * 256; } return Array.from(b, x => x.toString(16).padStart(2, '0')).join(''); })(), seen = {};
const step1 = s => { if (seen[s] || location.hostname !== 'nopressure.world' || /^qa/.test(Q.get('utm_content') || '')) return; seen[s] = 1; try { fetch('https://admin.genic.film/trainee/api/step', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ r: VISIT, s, k: (Q.get('utm_campaign') || 'none').slice(0, 40) }) }).catch(() => {}); } catch (e) {} };

// words arrive one by one: wrap each in a span with its own delay
document.querySelectorAll('[data-w]').forEach(p => {
  let t = +p.dataset.w;
  const walk = n => [...n.childNodes].forEach(c => {
    if (c.nodeType === 1) return walk(c);
    if (c.nodeType !== 3) return;
    const f = document.createDocumentFragment();
    c.data.split(/([ \n]+)/).forEach(s => {
      if (!s) return;
      if (/^[ \n]+$/.test(s)) { f.append(' '); return; }
      const w = document.createElement('span'); w.className = 'w'; w.style.setProperty('--d', t.toFixed(2) + 's'); w.textContent = s; f.append(w);
      t += .05 + (/[.,]$/.test(s) ? .12 : 0);
    });
    c.replaceWith(f);
  });
  walk(p);
});

$('bars').innerHTML = S.map(() => '<i></i>').join('');
const B = [...$('bars').children];
const RULES = ['Hand in your phone.', 'No dating.', 'No eating after 6 p.m.', 'No piercings.', 'No social media.', 'Smile on camera.', 'Never look tired.'];
const wob = i => { const o = k => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 * 3).toFixed(1); return 'M1 ' + (11 + +o(1)) + ' C 22 ' + (8 + +o(2)) + ', 46 ' + (13 + +o(3)) + ', 68 ' + (9 + +o(4)) + ' S 92 ' + (12 + +o(5)) + ', 99 ' + (9 + +o(6)); };
$('rules').innerHTML = RULES.map((r, i) => '<li><span class="t">' + r + '<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="' + wob(i) + '"/></svg></span></li>').join('');

/* ---------- the snow: it falls, it lands on the letters, a tap blows it off ---------- */
const snow = (() => {
  const c = $('snow'), x = c.getContext('2d'), D = Math.min(2, devicePixelRatio || 1);
  let cap = 5, span = [0, 0], W = 0, H = 0, F = [], level = 0, want = 0, wind = 0, run = false, land = null, last = 0, landT = 0;
  const dot = r => { const s = document.createElement('canvas'), q = Math.ceil(r * 4 * D); s.width = s.height = q; const g = s.getContext('2d'), a = g.createRadialGradient(q / 2, q / 2, 0, q / 2, q / 2, q / 2); a.addColorStop(0, 'rgba(255,255,255,1)'); a.addColorStop(.35, 'rgba(255,255,255,.85)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, q, q); return s; };
  const SP = [dot(1.5), dot(2.4), dot(5)];
  const flake = (y, z) => { z = z === undefined ? (Math.random() < .55 ? 0 : Math.random() < .8 ? 1 : 2) : z; return { x: Math.random() * (W + 80) - 40, y: y === undefined ? -12 : y, z, r: [1.2, 2, 5][z] * (.7 + Math.random() * .6), v: [.45, .8, 1.5][z] * (.8 + Math.random() * .5), p: Math.random() * 6.3, a: [.6, .85, .22][z], dx: 0 }; };
  function size() { W = innerWidth; H = innerHeight; c.width = W * D; c.height = H * D; x.setTransform(D, 0, 0, D, 0, 0); const n = Math.round(Math.min(190, W * H / 3600)); F = Array.from({ length: n }, () => flake(Math.random() * H)); land = null; }
  // read the tops of the letters, column by column
  function measure(el) {
    const cv = document.createElement('canvas'), L = [], g = cv.getContext('2d', { willReadFrequently: true });
    cv.width = W; cv.height = H;
    el.querySelectorAll('.l').forEach(l => {
      g.clearRect(0, 0, W, H); g.fillStyle = '#000';
      const cs = getComputedStyle(l), svg = l.querySelector('svg'), b = document.createElement('i'); b.style.cssText = 'display:inline-block;width:0;height:0'; l.append(b);
      const base = b.getBoundingClientRect().bottom; b.remove();
      g.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; g.textBaseline = 'alphabetic';
      const tn = [...l.childNodes].find(n => n.nodeType === 3), r = document.createRange(); r.selectNodeContents(tn); const tr = r.getBoundingClientRect();
      g.fillText(tn.data, tr.left, base);
      if (svg) { const q = svg.getBoundingClientRect(), k = q.width / 76; g.save(); g.translate(q.left - 2 * k, q.top - 2 * k); g.scale(k, k); g.fill(new Path2D(svg.querySelector('path').getAttribute('d'))); g.restore(); }
      const d = g.getImageData(0, 0, W, H).data, top = new Float32Array(W).fill(-1);
      for (let i = 0; i < W; i++) for (let y = 0; y < H; y++) if (d[(y * W + i) * 4 + 3] > 110) { top[i] = y; break; }
      const runs = []; let a = -1;
      for (let i = 0; i < W; i++) { const ok = top[i] >= 0, joins = ok && a >= 0 && Math.abs(top[i] - top[i - 1]) <= 2.5; if (a >= 0 && !joins) { if (i - a >= 9) runs.push([a, i - 1]); a = -1; } if (ok && a < 0) a = i; }
      const keep = new Float32Array(W).fill(-1); runs.forEach(([p, q]) => { for (let i = p; i <= q; i++) keep[i] = top[i]; });
      const want = new Float32Array(W), s0 = Math.random() * 50;
      runs.forEach(([p, q]) => { for (let i = p; i <= q; i++) { const e = Math.min(1, (i - p + 1) / 5, (q - i + 1) / 5), n = .62 + .24 * Math.sin(i * .21 + s0) + .14 * Math.sin(i * .57 + s0 * 2); want[i] = e * n; } });
      L.push({ top: keep, h: new Float32Array(W), want, runs });
    });
    return L;
  }
  function settle(el) { landT = performance.now(); try { land = el ? measure(el) : null; if (land) { const r = el.getBoundingClientRect(); span = [r.left, r.right]; cap = Math.max(4, parseFloat(getComputedStyle(el).fontSize) * .062); } } catch (e) { land = null; } }
  function drop(f) {
    const i = Math.round(f.x); if (i < 2 || i > W - 3) return false;
    for (const l of land) {
      const t = l.top[i]; if (t < 0) continue;
      const s = t - l.h[i];
      if (f.y >= s && f.y - f.v * 2.2 <= s + 1) {
        // no ledge here (a steep curve): let it slide past
        const a = l.top[i - 2], b = l.top[i + 2]; if (a < 0 || b < 0 || Math.abs(a - b) > 5) return false;
        return true;
      }
    }
    return false;
  }
  function drawLand() {
    const g0 = clamp((performance.now() - landT) / 7000), gr = 1 - Math.pow(1 - g0, 2);
    x.fillStyle = '#fff';
    for (const l of land) for (let i = 0; i < W; i++) l.h[i] = l.want[i] * cap * gr;
    for (const l of land) for (const [a, b] of l.runs) {
      const y = i => { let s = 0, w = 0; for (let k = -3; k <= 3; k++) { const q = i + k, g = 4 - Math.abs(k); w += g; if (q >= a && q <= b) s += l.h[q] * g; } return s / w; };
      x.beginPath(); x.moveTo(a, l.top[a] + .6);
      for (let i = a; i <= b; i++) x.lineTo(i + .5, l.top[i] - y(i));
      for (let i = b; i >= a; i--) x.lineTo(i + .5, l.top[i] + Math.min(1.1, y(i) * .5));
      x.closePath(); x.fill();
    }
  }
  function gust(dir) {
    wind = dir * 11;
    if (land) { land.forEach(l => { for (let i = 0; i < W; i += 2) if (l.h[i] > .8) F.push(Object.assign(flake(l.top[i] - l.h[i], Math.random() < .7 ? 0 : 1), { x: i, once: true, life: 1.25, dx: dir * (1 + Math.random() * 5), v: -.8 + Math.random() * 1.6 })); }); land = null; }
  }
  function tick(now) {
    if (!run) return;
    const k = Math.min(2.4, (now - last) / 16.7 || 1); last = now;
    level += (want - level) * .035 * k; wind *= Math.pow(.955, k);
    x.clearRect(0, 0, W, H);
    // the first seconds over the letters fall a little thicker, so you see it land
    if (land && now - landT < 8000 && F.length < 620 && Math.random() < .8 * k) { const f = flake(-8, Math.random() < .75 ? 0 : 1), m = (span[0] + span[1]) / 2, g = (Math.random() + Math.random() + Math.random() - 1.5) * 1.5; f.x = m + g * (span[1] - span[0]) * .95; f.once = true; f.life = 1; f.v *= 1.9; F.push(f); }
    for (let n = F.length - 1; n >= 0; n--) {
      const f = F[n];
      if (f.once && !land) f.life -= .013 * k;
      f.p += .012 * k; f.dx *= Math.pow(.97, k); f.x += (Math.sin(f.p) * .28 + (wind + f.dx) * (.35 + f.z * .4)) * k; f.y += f.v * k; if (f.once && f.v < .6) f.v += .03 * k;
      const hit = land && f.z < 2 && Math.abs(wind) < 1.2 && drop(f);
      if (hit || (f.once && f.life <= 0) || f.y > H + 12 || f.x < -60 || f.x > W + 60) { if (f.once) { F.splice(n, 1); continue; } Object.assign(f, flake(hit ? -12 : f.y > H + 12 ? -12 : Math.random() * H)); if (f.y > 0) f.x = wind > 0 ? -20 : W + 20; }
      x.globalAlpha = f.a * Math.min(1, level) * (f.once ? Math.max(0, f.life) : 1); const s = f.r * 2; x.drawImage(SP[f.z], f.x - s, f.y - s, s * 2, s * 2);
    }
    x.globalAlpha = 1; if (land) drawLand();
    if (want === 0 && level < .02) { run = false; x.clearRect(0, 0, W, H); return; }
    requestAnimationFrame(tick);
  }
  function set(v) { if (RM) return; want = v; if (v > 0 && !run && !document.hidden) { run = true; last = performance.now(); requestAnimationFrame(tick); } }
  addEventListener('resize', () => { const on = S[cur] && S[cur].querySelector('[data-land]'); size(); if (on && !RM) setTimeout(() => settle(on), 60); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) run = false; else set(want); });
  size();
  return { set, gust, settle, off: () => { land = null; }, get landed() { return land ? land.reduce((a, l) => a + l.h.reduce((p, q) => p + q, 0), 0) : 0; } };
})();

/* ---------- pages ---------- */
let cur = -1, timers = [], raf = 0;
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
function room(r, instant) {
  document.body.classList.toggle('cut', !!instant);
  rooms.forEach(d => d.classList.toggle('on', d.dataset.r === r));
  const tc = { green: '#14211C', ox: '#6E0A10', studio: '#D9E0E4', night: '#030102', paper: '#F1EBE3', box: '#1A0406' }[r];
  document.querySelector('meta[name=theme-color]').content = tc; document.documentElement.style.background = tc;
}
const say = (t, ms) => later(() => { hint.textContent = t; hint.classList.add('show'); }, ms);
function go(i) {
  if (i < 0 || i >= S.length || i === cur) return;
  const dir = i > cur ? -1 : 1, first = cur < 0;
  stop(); if (!first) snow.gust(dir);
  if (cur >= 0) { S[cur].classList.remove('on'); S[cur].setAttribute('aria-hidden', 'true'); S[cur].inert = true; }
  cur = i; const s = S[i];
  s.classList.add('on'); s.removeAttribute('aria-hidden'); s.inert = false;
  B.forEach((b, k) => b.classList.toggle('on', k <= i));
  hint.classList.remove('show'); live.textContent = 'Page ' + (i + 1) + ' of ' + S.length;
  story.classList.toggle('dark', 'dark' in s.dataset); room(s.dataset.room); snow.set(+s.dataset.snow);
  const ld = s.querySelector('[data-land]'); snow.off(); step1(s.id === 'ps' ? 'ask' : s.id === 'gift' ? 'gift' : 'p' + (i + 1));
  if (ld && !RM) (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (cur === i) later(() => snow.settle(ld), first ? 700 : 1500); });
  if ('morph' in s.dataset) runMorph();
  if ('rules' in s.dataset) runRules();
  if ('gift' in s.dataset) { load(); if (!opened) draw(0); }
  if (s.dataset.hint && !('gift' in s.dataset && opened)) say(s.dataset.hint, +s.dataset.hintMs || ('gift' in s.dataset ? 1300 : 2000));
}
function next() {
  const s = S[cur];
  if ('morph' in s.dataset && !morphDone) return finishMorph();
  if ('gift' in s.dataset && !opened) return openGift();
  if (opening) return;
  go(cur + 1);
}
const prev = () => go(cur - 1);
let px = null, swiped = false;
story.addEventListener('pointerdown', e => { px = { x: e.clientX, y: e.clientY }; swiped = false; });
story.addEventListener('pointerup', e => { if (!px) return; const dx = e.clientX - px.x, dy = e.clientY - px.y; px = null; if (Math.abs(dx) > 45 && Math.abs(dx) > 1.6 * Math.abs(dy) && !e.target.closest('input')) { swiped = true; dx < 0 ? next() : prev(); setTimeout(() => { swiped = false; }, 350); } });
story.addEventListener('click', e => {
  if (swiped) { swiped = false; return; }
  if (e.target.closest('a,button,input,label,form,.fine,.card')) return;
  e.clientX / innerWidth < .26 ? prev() : next();
});
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || (e.target.closest && e.target.closest('input'))) return;
  const onBtn = e.target.closest && e.target.closest('button,a');
  if (e.key === 'ArrowRight' || (!onBtn && (e.key === ' ' || e.key === 'Enter'))) { e.preventDefault(); next(); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
});

/* ---------- GENIC melts into NO PRESSURE ---------- */
const fbA = $('fbA'), fmA = $('fmA'), fbB = $('fbB'), fmB = $('fmB'), star = $('star'), xm = $('xm'), gw = $('gw'), nw = $('nw'), capA = $('capA'), capB = $('capB');
const M = t => '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ' + (1 + 20 * t).toFixed(3) + ' ' + (-7 * t).toFixed(3);
let morphDone = false, cutNow = null, melting = null;
function morphAt(p) {
  const u1 = sm(.12, .5, p), u2 = sm(.22, .62, p), tA = Math.sin(Math.PI * u1), tB = Math.sin(Math.PI * u2);
  fbA.setAttribute('stdDeviation', (.01 + 3.8 * tA).toFixed(3)); fmA.setAttribute('values', M(tA));
  fbB.setAttribute('stdDeviation', (.01 + 5.4 * tB).toFixed(3)); fmB.setAttribute('values', M(tB));
  star.setAttribute('opacity', clamp(1.6 * (1 - u1)).toFixed(3)); xm.setAttribute('opacity', clamp(1.6 * u1).toFixed(3));
  gw.setAttribute('opacity', clamp(1.6 * (1 - u2)).toFixed(3)); nw.setAttribute('opacity', clamp(1.6 * u2).toFixed(3));
  star.setAttribute('transform', 'rotate(' + (45 * u1).toFixed(2) + ' 200 62) translate(200 62) scale(' + (1 - .18 * u1).toFixed(3) + ') translate(-200 -62)');
  xm.setAttribute('transform', 'rotate(' + (45 * u1 - 45).toFixed(2) + ' 200 62)');
  const live = p > .001 && p < .999; if (live !== melting) { melting = live; ['A', 'B'].forEach(k => live ? $('g' + k).setAttribute('filter', 'url(#m' + k + ')') : $('g' + k).removeAttribute('filter')); }
  const c = p >= .38; if (c !== cutNow) { cutNow = c; room(c ? 'ox' : 'green', true); }
}
function runMorph() {
  morphDone = false; cutNow = null; capA.classList.remove('gone'); capB.classList.remove('show'); morphAt(0);
  if (RM) { later(finishMorph, 1800); return; }
  later(() => {
    capA.classList.add('gone'); const t0 = performance.now(), D = 2800;
    const step = now => { const p = clamp((now - t0) / D); morphAt(p); if (p < 1) raf = requestAnimationFrame(step); else finishMorph(); };
    raf = requestAnimationFrame(step);
  }, 1900);
}
function finishMorph() { stop(); morphAt(1); morphDone = true; capA.classList.add('gone'); capB.classList.add('show'); }

/* ---------- the list ---------- */
function runRules() {
  const L = [...$('rules').children], done = $('done');
  L.forEach(l => l.classList.remove('x')); done.classList.remove('show');
  const t0 = RM ? 300 : 1700, gap = RM ? 0 : 330;
  L.forEach((l, k) => later(() => l.classList.add('x'), t0 + k * gap));
  later(() => done.classList.add('show'), t0 + L.length * gap + 450);
}

/* ---------- the present: 45 rendered frames ---------- */
const N = 45, fr = [], fx = $('frames').getContext('2d'); let opened = false, opening = false, loading = false, shown = -1;
const draw = i => { while (i > 0 && !(fr[i] && fr[i].ok)) i--; const f = fr[i]; if (f && f.ok && i !== shown) { fx.drawImage(f, 0, 0, 960, 960); shown = i; } };
function load() {
  if (loading) return; loading = true;
  for (let i = 0; i < N; i++) { const m = new Image(); m.onload = () => { m.ok = true; if (i === 0 && !opening && !opened) draw(0); if (opened && !opening) draw(N - 1); }; let tries = 0; const src = 'img/gift/' + String(i).padStart(2, '0') + '.webp'; m.onerror = () => { if (++tries < 4) setTimeout(() => { m.src = src + '?r=' + tries; }, 500 * tries); }; m.src = src; fr.push(m); }
}
function openGift() {
  if (opened || opening) return;
  stop(); hint.classList.remove('show'); opening = true; $('gift').classList.add('going');
  const end = () => { opening = false; opened = true; step1('open'); shown = -1; draw(N - 1); $('gift').classList.add('open'); $('card').removeAttribute('aria-hidden'); $('card').inert = false; live.textContent = '10% off when the doors open. Your code is BETWEENUS.'; say('Tap outside the card to go on', 4200); };
  if (RM) return end();
  const t0 = performance.now(), D = 1950;
  const step = now => { const p = clamp((now - t0) / D); draw(Math.round(p * (N - 1))); if (p < 1) raf = requestAnimationFrame(step); else end(); };
  raf = requestAnimationFrame(step);
}
$('card').inert = true;
$('box').addEventListener('click', () => { if (!opened && !opening) openGift(); });
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('BETWEENUS'); $('copy').textContent = 'Copied'; }
  catch (e) { const r = document.createRange(); r.selectNodeContents($('code')); getSelection().removeAllRanges(); getSelection().addRange(r); $('copy').textContent = 'Selected. Copy it.'; }
});

/* ---------- P.S.: the real NO PRESSURE list, same calls as the home page: phone or email first, then the other one ---------- */
const qs = new URLSearchParams(location.search), store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// the email's link carries the reader's own address (?e=) so joining is one tap. Read it, then take it out of the address bar at once. Nothing is sent until they tap.
const PRE = (() => { const v = (qs.get('e') || '').trim().replace(/ /g, '+').toLowerCase(); return v.length <= 254 && EMAIL.test(v) ? v : ''; })();
if (qs.has('e')) { try { const q = new URLSearchParams(location.search); q.delete('e'); const t = q.toString(); history.replaceState(null, '', location.pathname + (t ? '?' + t : '') + location.hash); } catch (e) {} }
let TZ = ''; try { TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
const NA_TZ = /^(US\/|Canada\/|Pacific\/Honolulu$|America\/(New_York|Detroit|Chicago|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak|Menominee|Puerto_Rico|Indiana\/|Kentucky\/|North_Dakota\/|Indianapolis|Fort_Wayne|Louisville|Knox_IN|Shiprock|Atka|Coral_Harbour|Navajo$|Toronto|Montreal|Nipigon|Thunder_Bay|Iqaluit|Pangnirtung|Winnipeg|Rainy_River|Rankin_Inlet|Resolute|Regina|Swift_Current|Edmonton|Cambridge_Bay|Yellowknife|Inuvik|Vancouver|Whitehorse|Dawson|Dawson_Creek|Fort_Nelson|Creston|Halifax|Glace_Bay|Moncton|Goose_Bay|St_Johns|Atikokan|Blanc-Sablon))/;
const INTL = qs.get('geo') === 'intl' || (qs.get('geo') !== 'us' && !!TZ && !NA_TZ.test(TZ));
const e164 = v => { const d = (v || '').replace(/\D/g, ''); return d.length === 10 ? '+1' + d : d.length === 11 && d[0] === '1' ? '+' + d : null; };
function myCode() {
  let c = store.get('np_code'); if (c && /^[a-z0-9]{4,12}$/.test(c)) return c;
  const A = 'abcdefghjkmnpqrstuvwxyz23456789', b = new Uint8Array(6); try { crypto.getRandomValues(b); } catch (e) { for (let i = 0; i < 6; i++) b[i] = Math.random() * 256; }
  c = Array.from(b, x => A[x % A.length]).join(''); store.set('np_code', c); return c;
}
let listCount = null;
const countReady = location.hostname === 'nopressure.world' ? fetch('/count.json?t=' + Math.floor(Date.now() / 6e4), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (j && Number.isFinite(j.count)) listCount = j.count; }).catch(() => {}) : Promise.resolve();
// np_join_place + np_genic_letter stay on the profile for good: they are how NO PRESSURE counts who came from this letter. np_signup_place is the last form used.
async function subscribe(attrs, place, spot = 'form') {
  const home = 'genic-letter'; let pos = INTL ? null : parseInt(store.get('np_position') || '', 10) || (listCount === null ? null : listCount + 1); if (pos) store.set('np_position', String(pos));
  const props = { np_letter_spot: spot, np_waitlist: true, np_signup_place: place, np_join_place: home, np_genic_letter: true, np_signup_page: location.hostname, np_signup_view: 'letter', np_form_variant: INTL || PRE ? 'email' : 'phone', np_code: myCode(), np_share_url: 'https://nopressure.world/?ref=' + myCode(), np_geo: INTL ? 'intl' : 'us', np_tz: TZ.slice(0, 60) };
  if (PRE) props.np_letter_prefill = true;
  if (pos) { props.np_position = pos; props.np_rank = pos; }
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(k => { if (qs.get(k)) props['np_' + k] = qs.get(k).slice(0, 100); });
  const r = await fetch('https://a.klaviyo.com/client/subscriptions/?company_id=Vzg2pi', { method: 'POST', headers: { 'Content-Type': 'application/vnd.api+json', revision: '2025-07-15' },
    body: JSON.stringify({ data: { type: 'subscription', attributes: { custom_source: 'nopressure.world · ' + home, profile: { data: { type: 'profile', attributes: Object.assign({ properties: props }, attrs) } } }, relationships: { list: { data: { type: 'list', id: INTL ? 'RtkWWG' : 'XjNTw9' } } } } }) });
  if (!(r.status === 202 || r.ok)) throw new Error('status ' + r.status);
}
const form = $('join'), field = $('field'), st = $('st'), ask = $('ask'), fine = $('fine'), swap = $('swap'), goB = $('go');
const LK = t => '<a href="https://nopressure.world/' + t.toLowerCase() + '.html" target="_blank" rel="noopener">' + t + '</a>';
const FINE = {
  phone: 'Automated marketing texts from NO PRESSURE. Not a condition of purchase. Msg &amp; data rates may apply. STOP to end, HELP for help. ' + LK('Terms') + ' · ' + LK('Privacy'),
  email: 'Emails from NO PRESSURE. Unsubscribe any time. ' + LK('Privacy'),
  intl: 'Email only. Nothing until we ship to you. Under 18? Ask a parent first. ' + LK('Privacy'),
  add: 'By adding your number you agree to receive automated marketing texts from NO PRESSURE at this number. Consent isn’t a condition of purchase. Msg &amp; data rates may apply. Reply STOP to leave, HELP for help. ' + LK('Terms') + ' · ' + LK('Privacy'),
};
let mode = 'phone', step = 1;
function setMode(m, s) {
  mode = m; step = s; const em = m === 'email';
  field.type = em ? 'email' : 'tel'; field.name = em ? 'email' : 'phone'; field.inputMode = em ? 'email' : 'tel'; field.autocomplete = em ? 'email' : 'tel'; field.placeholder = em ? 'Your email' : 'Your number';
  field.value = em ? PRE : ''; field.removeAttribute('aria-invalid'); form.classList.toggle('em', em); $('lab').textContent = em ? 'Email address' : 'Mobile number';
  goB.textContent = s === 2 ? 'Add' : em ? (INTL ? 'Tell me' : 'Email me') : 'Text me';
  fine.innerHTML = s === 2 ? (em ? FINE.email : FINE.add) : INTL ? FINE.intl : FINE[m];
  swap.hidden = INTL || s === 2; swap.textContent = em ? 'Text me instead ↗' : 'Prefer email? ↗';
  if (s === 1) ask.textContent = INTL ? 'We don’t ship outside the US yet. Want an email when we do?' : em ? 'Want an email the minute they do?' : 'Want a text the minute they do?';
  st.textContent = '';
}
const end = t => { form.hidden = true; form.style.display = 'none'; fine.hidden = true; swap.hidden = true; ask.textContent = t; st.textContent = ''; };
// what is still worth asking: someone who gave a number is asked for an email, and the other way round
function settle(fresh) {
  const on = fresh ? 'You’re on the list. ' : 'You’re already on the list. ', hasP = !!store.get('np_phone'), hasE = store.get('np_email') === '1';
  if (INTL) return end('You’re on the list. We’ll email you when we ship to you.');
  if (hasP && hasE) return end(on + 'We’ll text and email you the minute they do.');
  if (hasP) { setMode('email', 2); ask.textContent = on + 'Want an email too?'; return; }
  if (hasE) { setMode('phone', 2); ask.textContent = on + 'Want a text too?'; return; }
  end(on + 'We’ll tell you the minute they do.');
}
setMode(INTL || PRE ? 'email' : 'phone', 1);
if (store.get('np_joined') === '1') settle(false);
swap.addEventListener('click', () => { setMode(mode === 'email' ? 'phone' : 'email', 1); try { field.focus(); } catch (e) {} });
let busy = false;
/* the present's own button: with the reader's address in the link it joins in one tap, without one it opens the form */
const cj = $('cj'), cf = $('cfine'), psAt = S.indexOf($('ps'));
const onList = () => { cj.textContent = 'You’re on the list'; cj.disabled = true; cf.textContent = ''; };
if (INTL) cj.textContent = 'Email me when you ship here';
if (store.get('np_joined') === '1') onList();
else if (PRE) { cf.textContent = 'We’ll email ' + PRE + '. ' + (INTL ? 'Nothing until we ship to you. Under 18? Ask a parent first. ' : 'Emails from NO PRESSURE, unsubscribe any time. '); cf.insertAdjacentHTML('beforeend', LK('Privacy')); }
cj.addEventListener('click', async () => {
  if (busy) return; if (!PRE) return go(psAt);
  busy = true; const t = cj.textContent; cj.disabled = true; cj.textContent = 'One second';
  await Promise.race([countReady, new Promise(r => setTimeout(r, 1500))]);
  try {
    await subscribe({ email: PRE }, 'genic-letter', 'card');
    store.set('np_email', '1'); store.set('np_email_addr', PRE); store.set('np_joined', '1'); step1('join'); onList(); settle(true); live.textContent = 'You’re on the list.';
    snow.gust(1); const at = cur; setTimeout(() => { if (cur === at) go(psAt); }, 1100);
  } catch (e) { cj.disabled = false; cj.textContent = t; cf.textContent = 'Couldn’t save that. Try again in a moment.'; }
  busy = false;
});
form.addEventListener('submit', async e => {
  e.preventDefault(); if (busy || form.elements.website.value) return;
  const v = field.value.trim(), em = mode === 'email', ph = em ? null : e164(v), mail = em ? v.toLowerCase() : '';
  if (em ? !(mail.length <= 254 && EMAIL.test(mail)) : !ph) { st.textContent = em ? 'That email doesn’t look right.' : 'Enter a US mobile number, like 310 555 0123.'; field.setAttribute('aria-invalid', 'true'); field.focus(); return; }
  field.removeAttribute('aria-invalid'); st.textContent = ''; busy = true; const t = goB.textContent; goB.disabled = true; goB.textContent = 'One second';
  await Promise.race([countReady, new Promise(r => setTimeout(r, 1500))]);
  try {
    const attrs = em ? { email: mail } : { phone_number: ph, subscriptions: { sms: { marketing: { consent: 'SUBSCRIBED' } } } };
    if (step === 2) { const o = store.get(em ? 'np_phone' : 'np_email_addr'); if (o) attrs[em ? 'phone_number' : 'email'] = o; }
    await subscribe(attrs, step === 2 ? (em ? 'email-step' : 'phone-step') : 'genic-letter');
    if (em) { store.set('np_email', '1'); store.set('np_email_addr', mail); } else store.set('np_phone', ph);
    store.set('np_joined', '1'); step1(step === 2 ? 'second' : 'join'); onList(); field.blur(); settle(true); snow.gust(1);
  } catch (x) { st.textContent = em ? 'Couldn’t save that. Try again in a moment.' : 'Couldn’t save that. Check the number and try again.'; goB.textContent = t; }
  busy = false; goB.disabled = false;
});

S.forEach(s => { s.setAttribute('aria-hidden', 'true'); s.inert = true; });
go(Math.min(S.length, Math.max(1, parseInt(Q.get('s'), 10) || 1)) - 1); addEventListener('load', () => setTimeout(load, 600));
self.__letter = { go, snow, get cur() { return cur; }, get opened() { return opened; } };
}
