/* Elad Asulin — site v3 beta.
   Data: bg.js (background loops), films.js (Work page). Motion after the productionportugal-web-style skill. */

/* ===== EDIT ME: the opening line. Wrap the ONE word the camera dives through in *stars*. (placeholder text) ===== */
const HEADLINE = 'Every frame has a *story* to tell';   // Elad 8.12; the dive goes through the italic word

/* page texts, as on the live site */
const NAME = 'Elad Asulin', TAG = 'creating stories';
const ABOUT = ['Director, editor and cinematographer.',
  'I have made hundreds of films and dozens of campaigns for the country\'s largest organizations: commercials, brand films, documentary and fiction.',
  'I listen to people, help them find their words, and turn a mass of material into one clear story.'];
const MAIL = 'gfasolin@gmail.com', TEL = '+972 50-601-9922', WA = 'https://wa.me/972506019922';
const ORDER = ['Animation & AI','Commercials & Brand Films','Campaigns','Documentary','Fiction & Music Videos'];

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, main = $('#main');
const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const G = window.gsap;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const small = () => innerWidth < 768;
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
const FILMS = (window.FILMS || []);
const BG = (window.BG || []).filter(c => c && (c.desktop || c.mobile));
if (fine) root.classList.add('fine');

if (G) {
  if (window.CustomEase) { G.registerPlugin(CustomEase);
    CustomEase.create('travel', 'M0,0 C0.42,0 0.3,1 1,1');
    CustomEase.create('wipeFill', 'M0,0 C0.76,0 0.24,1 1,1');
    CustomEase.create('wipeReveal', 'M0,0 C0.16,1 0.3,1 1,1');
    CustomEase.create('zoomIn', 'M0,0 C0.55,0 0.75,0.35 1,1');
    CustomEase.create('io', 'M0,0 C0.76,0 0.24,1 1,1');
    CustomEase.create('bars', 'M0,0 C0.4,0 0.2,1 1,1');
  }
  if (window.SplitText) G.registerPlugin(SplitText);
  if (window.ScrollTrigger) G.registerPlugin(ScrollTrigger);
}
const ease = (n, fb) => (G && window.CustomEase && CustomEase.get(n)) ? n : fb;

/* ================= background: random start, then shuffled (same group never within 5 clips), iris + duotone switch ================= */
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
function duo(dark, light) {           // luminance -> two-colour ramp, as a 4x5 colour matrix
  const d = hex(dark), l = hex(light), w = [.2126, .7152, .0722], m = [];
  for (let c = 0; c < 3; c++) { const k = l[c] - d[c]; m.push(k * w[0], k * w[1], k * w[2], 0, d[c]); }
  return m.concat([0, 0, 0, 1, 0]);
}
const M = { navyAmber: duo('#030c3a', '#ffb43c'), amberNavy: duo('#2a1300', '#8fc3ff'), blueGold: duo('#0a3cc8', '#ffe2a6'),
            id: [1,0,0,0,0, 0,1,0,0,0, 0,0,1,0,0, 0,0,0,1,0] };
const stops = [[0, M.navyAmber], [.28, M.amberNavy], [.48, M.blueGold], [.66, M.navyAmber], [.78, M.id]];
function colorAt(p) {
  let i = 0; stops.forEach((s, k) => { if (p >= s[0]) i = k });
  const cur = stops[i], prev = stops[Math.max(0, i - 1)];
  const b = Math.min(1, (p - cur[0]) / (i === stops.length - 1 ? .2 : .12)), e = b * b * (3 - 2 * b), con = 1 + .24 * Math.sin(Math.PI * Math.min(1, p / .94));
  return cur[1].map((v, c) => { const x = prev[1][c] + (v - prev[1][c]) * e; return c >= 15 ? x : x * con + (c % 5 === 4 ? (1 - con) / 2 : 0) }).join(' ');
}
const BGP = { cur: null, next: null, i: 0, held: false, busy: false, hist: [] };
/* Playlist rules (Elad, 8.12.2026):
   1. Opening screen: the FIRST clip is random from any group except "cat-beer"; the SECOND is always a random part of "cat-beer".
   2. Spacing: after a group plays, it cannot come back until at least 30 other clips have played (GAP). If no group
      qualifies, the group played longest ago is used. Among the groups that qualify, one is picked at random.
   3. Inside a group, parts cycle: a part is not repeated before every other part of that group has played. */
const GAP = 30, FIRST_AVOID = 'cat-beer', SECOND = 'cat-beer';
const grp = i => (BG[i] && (BG[i].group || BG[i].desktop || BG[i].mobile));
const GROUPS = [...new Set(BG.map((_, i) => grp(i)))];
const rnd = a => a[Math.floor(Math.random() * a.length)];
function pickFirst() {
  const pool = BG.map((_, i) => i).filter(i => grp(i) !== FIRST_AVOID);
  return rnd(pool.length ? pool : BG.map((_, i) => i));
}
function pickNext(hist) {   // hist = indices already played, newest last (the whole session)
  let g;
  if (hist.length === 1 && GROUPS.includes(SECOND) && grp(hist[0]) !== SECOND) g = SECOND;
  else {
    const recent = new Set(hist.slice(-GAP).map(grp));
    let ok = GROUPS.filter(x => !recent.has(x));
    if (!ok.length) {        // fallback: the group played longest ago
      const last = x => { for (let k = hist.length - 1; k >= 0; k--) if (grp(hist[k]) === x) return k; return -1; };
      const best = Math.min(...GROUPS.map(last)); ok = GROUPS.filter(x => last(x) === best);
    }
    g = rnd(ok);
  }
  const parts = BG.map((_, i) => i).filter(i => grp(i) === g);
  const n = i => hist.reduce((c, h) => c + (h === i), 0), lo = Math.min(...parts.map(n));
  return rnd(parts.filter(i => n(i) === lo));   // the parts of this group played fewest times
}
window.__bgPickNext = pickNext; window.__bgPickFirst = pickFirst;   // used by the test script only
/* v37 (Elad 10.12): vertical 9:16 files ("mobile" + "mposter", hand-framed in Resolve) ONLY on a phone held upright:
   narrow (<768), portrait, touch (not a fine pointer). A small landscape screen keeps the old 16:9 720 file ("mland");
   tablets and desktop are unchanged (desktop file). */
const vert = () => small() && innerHeight > innerWidth && !fine;
const srcOf = c => (vert() ? (c.mobile || c.mland || c.desktop) : small() ? (c.mland || c.mobile || c.desktop) : (c.desktop || c.mland || c.mobile));
const posterOf = c => (vert() && c.mposter) || c.poster;
function layer(i) {
  const c = BG[i], a = document.createElement('div'), v = document.createElement('video');
  a.className = 'ap'; v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
  v.preload = 'auto'; if (posterOf(c)) v.poster = posterOf(c); v.src = srcOf(c);
  a.appendChild(v); $('#bg').appendChild(a);
  const L = { a, v, i };
  v.addEventListener('ended', () => { if (BGP.cur === L) advance() });
  if (DBG.clip) v.addEventListener('timeupdate', () => { if (BGP.cur === L && v.currentTime >= DBG.clip) advance() });
  v.addEventListener('error', () => { if (BGP.cur === L) setTimeout(advance, 400) });
  return L;
}
function playV(v) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
function startBg() {
  if (!BG.length) return;
  BGP.i = pickFirst();
  BGP.hist = [BGP.i];
  BGP.cur = layer(BGP.i); BGP.cur.a.classList.add('on'); playV(BGP.cur.v);
  if (BG.length > 1) BGP.next = layer(pickNext(BGP.hist));
  root.dataset.bg = BGP.i;
}
/* ---- clip switches: 10 slow (1.7–2 s) transitions, one picked at random per switch, never the same twice in a row.
   Debug: ?tx=4 forces variant 4 (or ?tx=2,7,9 cycles a list); ?clip=3 cuts every clip after 3 s. ---- */
const QS = new URLSearchParams(location.search);
const DBG = { tx: (QS.get('tx') || '').split(',').map(Number).filter(n => n >= 1 && n <= 10), k: 0, clip: +QS.get('clip') || 0 };
const AMBER = '#f5c337', BLUE = '#0a3cc8';
function bez(x1, y1, x2, y2) {         // cubic-bezier easing, same curves as CSS
  const A = (a, b) => 1 - 3 * b + 3 * a, B = (a, b) => 3 * b - 6 * a, C = a => 3 * a;
  const f = (t, a, b) => ((A(a, b) * t + B(a, b)) * t + C(a)) * t, d = (t, a, b) => 3 * A(a, b) * t * t + 2 * B(a, b) * t + C(a);
  return x => { if (x <= 0) return 0; if (x >= 1) return 1; let t = x;
    for (let i = 0; i < 8; i++) { const g = d(t, x1, x2); if (Math.abs(g) < 1e-6) break; t -= (f(t, x1, x2) - x) / g; }
    t = Math.min(1, Math.max(0, t)); return f(t, y1, y2); };
}
const E = { iris: bez(.65, 0, .35, 1), out3: bez(.33, 1, .68, 1), sine: bez(.42, 0, .58, 1), io: bez(.76, 0, .24, 1),
            fill: bez(.76, 0, .24, 1), reveal: bez(.16, 1, .3, 1), zoom: bez(.55, 0, .75, .35), soft: bez(.45, 0, .2, 1) };
const seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const sstep = x => x * x * (3 - 2 * x);
const lerpM = (a, b, e) => a.map((v, i) => v + (b[i] - v) * e).join(' ');
function fx(cls, css) { const d = document.createElement('div'); d.className = 'tx ' + (cls || ''); if (css) d.style.cssText = css; $('#bg').appendChild(d); return d; }
const W = () => innerWidth, H = () => innerHeight;

/* each variant: (out, inc) => { D, f(p) per frame, end() cleanup }. out sits under inc unless the variant says otherwise. */
const TX = {
  1: (out, inc) => {   // centred-rectangle iris, scale 2→1, duotone sweep (the original)
    const mtx = $('#duoM'); inc.a.style.filter = 'url(#duo)';
    return { D: 1800, f: p => { const e = E.iris(p) * 50;
      inc.a.style.clipPath = `inset(${50 - e}% ${50 - e}%)`; inc.v.style.transform = `scale(${2 - E.out3(p)})`;
      inc.a.style.opacity = p < .2 ? 0 : p > .9 ? 1 : E.sine(seg(p, .2, .9)); mtx.setAttribute('values', colorAt(p)); } };
  },
  2: (out, inc) => {   // amber bar sweeps left→right, the new clip trails behind it
    const bw = Math.max(46, W() * .085), bar = fx('', `width:${bw}px;background:${AMBER};box-shadow:${-bw * .28}px 0 0 ${BLUE}`);
    return { D: 1750, f: p => { const e = E.io(p), x = -bw * 1.3 + e * (W() + bw * 2.6);
      bar.style.transform = `translateX(${x}px)`; inc.a.style.clipPath = `inset(0 ${Math.max(0, W() - x + bw * .28)}px 0 0)`;
      inc.v.style.transform = `translateX(${-4 * (1 - e)}%) scale(${1.08 - .08 * e})`; }, end: () => bar.remove() };
  },
  3: (out, inc) => {   // hard cut, blue + amber flash frames, duotone settles off slowly
    const mtx = $('#duoM'), fl = fx(''); inc.a.style.filter = 'url(#duo)';
    return { D: 1700, f: p => { const t = p * 1700;
      fl.style.background = t < 80 ? BLUE : AMBER; fl.style.opacity = t < 80 ? 1 : t < 160 ? .92 : t < 300 ? .92 * (1 - (t - 160) / 140) : 0;
      mtx.setAttribute('values', t < 260 ? M.amberNavy.join(' ') : lerpM(M.navyAmber, M.id, sstep(seg(t, 260, 1650))));
      inc.v.style.transform = `scale(${1.07 - .07 * E.out3(p)})`; }, end: () => fl.remove() };
  },
  4: (out, inc) => {   // the new clip through big letters that zoom until they fill the screen (canvas)
    const sm = small(), dpr = sm ? 1 : Math.min(devicePixelRatio || 1, 1.5), w = W(), h = H();
    const cv = document.createElement('canvas'), mk = document.createElement('canvas');
    cv.className = 'tx'; cv.width = mk.width = Math.round(w * dpr); cv.height = mk.height = Math.round(h * dpr); $('#bg').appendChild(cv);
    const c = cv.getContext('2d'), m = mk.getContext('2d'); c.scale(dpr, dpr); m.scale(dpr, dpr);
    const lines = sm ? ['ELAD', 'ASULIN'] : ['ELAD ASULIN'];
    m.font = `900 100px ${getComputedStyle(root).getPropertyValue('--sans')}`;
    const widest = Math.max(...lines.map(l => m.measureText(l).width));
    const fs = Math.min(w * .88 / widest * 100, h * (sm ? .36 : .62)), lh = fs * .86, font = m.font.replace('100px', fs + 'px');
    const draw = (ctx, s, ox, oy) => { ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s); ctx.translate(-ox, -oy);
      ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
      lines.forEach((l, i) => ctx.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * lh)); ctx.restore(); };
    // zoom origin: a point deep inside a letter stroke, near the centre
    m.clearRect(0, 0, w, h); draw(m, 1, 0, 0);
    const id = m.getImageData(0, 0, mk.width, mk.height).data, at = (x, y) => id[((y | 0) * mk.width + (x | 0)) * 4 + 3];
    let best = [w / 2, h / 2], bd = 1e9, r = fs * .045 * dpr;
    for (let y = r; y < mk.height - r; y += 3) for (let x = r; x < mk.width - r; x += 3)
      if (at(x, y) > 250 && at(x - r, y) > 250 && at(x + r, y) > 250 && at(x, y - r) > 250 && at(x, y + r) > 250) {
        const d = (x - mk.width / 2) ** 2 + (y - mk.height / 2) ** 2; if (d < bd) { bd = d; best = [x / dpr, y / dpr]; } }
    const END = Math.min(400, 3 * Math.max(w, h) / (fs * .08)), v = inc.v;
    inc.a.style.zIndex = 1; out.a.style.zIndex = 2;
    return { D: 1900, f: p => {
      const s = p < .28 ? .86 + .14 * E.out3(seg(p, 0, .28)) : END ** E.zoom(seg(p, .28, 1)), full = seg(p, .9, 1);
      m.clearRect(0, 0, w, h); draw(m, s, best[0], best[1]); if (full) { m.globalAlpha = full; m.fillRect(0, 0, w, h); m.globalAlpha = 1; }
      c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h);
      if (v.videoWidth) { const k = Math.max(w / v.videoWidth, h / v.videoHeight), dw = v.videoWidth * k, dh = v.videoHeight * k;
        c.drawImage(v, (w - dw) / 2, (h - dh) / 2, dw, dh); }
      c.globalCompositeOperation = 'destination-in'; c.globalAlpha = Math.min(1, p / .12); c.drawImage(mk, 0, 0, w, h); c.globalAlpha = 1;
    }, end: () => cv.remove() };
  },
  5: (out, inc) => {   // zoom-through: the old clip flies past (scale up, fade, blur on desktop), the new one comes in from slightly small
    const blur = !small();
    return { D: 1800, f: p => { const e = E.iris(p);
      out.a.style.transform = `scale(${1 + .8 * e})`; out.a.style.opacity = 1 - E.sine(seg(p, .3, .95));
      if (blur) out.a.style.filter = `blur(${(12 * e).toFixed(1)}px)`;
      inc.a.style.opacity = E.sine(seg(p, .12, .78)); inc.a.style.transform = `scale(${.8 + .2 * E.out3(seg(p, .05, 1))})`; } };
  },
  6: (out, inc) => {   // staircase slats: bands wipe in bottom-up, then retract to reveal the new clip
    const N = small() ? 5 : 6, bs = [];
    for (let i = 0; i < N; i++) bs.push(fx('', `top:${i * 100 / N}%;bottom:auto;height:${100 / N + .2}%;background:${i % 2 ? BLUE : AMBER};transform:scaleX(0);transform-origin:100% 50%`));
    return { D: 2000, f: p => {
      bs.forEach((b, i) => { const k = N - 1 - i, fi = E.fill(seg(p, k * .04, k * .04 + .3)), re = E.reveal(seg(p, .52 + k * .04, .52 + k * .04 + .26));
        if (re > 0) { b.style.transformOrigin = '0 50%'; b.style.transform = `scaleX(${1 - re})`; } else b.style.transform = `scaleX(${fi})`; });
      inc.a.style.opacity = p < .51 ? 0 : 1; inc.v.style.transform = `scale(${1.1 - .1 * E.out3(seg(p, .52, 1))})`;
    }, end: () => bs.forEach(b => b.remove()) };
  },
  7: (out, inc) => {   // vertical push with an amber seam
    const ln = fx('', `top:0;bottom:auto;height:${small() ? 3 : 4}px;background:${AMBER}`);
    return { D: 1800, f: p => { const e = E.io(p);
      out.a.style.transform = `translateY(${-100 * e}%)`; inc.a.style.transform = `translateY(${100 * (1 - e)}%)`;
      ln.style.transform = `translateY(${(1 - e) * H() - 2}px)`; ln.style.opacity = 1 - seg(p, .9, 1); }, end: () => ln.remove() };
  },
  8: (out, inc) => {   // circle iris from a random off-centre point, thin amber ring on the edge
    const side = () => (Math.random() < .5 ? .1 + Math.random() * .26 : .64 + Math.random() * .26);
    const x = side() * W(), y = (Math.random() < .5 ? side() : .15 + Math.random() * .7) * H();
    const R = Math.hypot(Math.max(x, W() - x), Math.max(y, H() - y)) + 8;
    const ring = fx('', `inset:auto;left:${x}px;top:${y}px;width:0;height:0;transform:translate(-50%,-50%);box-sizing:border-box;border-radius:50%;border:${small() ? 2 : 3}px solid ${AMBER}`);
    inc.v.style.transformOrigin = `${x}px ${y}px`;
    return { D: 1800, f: p => { const r = R * E.iris(p);
      inc.a.style.clipPath = `circle(${r}px at ${x}px ${y}px)`; inc.v.style.transform = `scale(${1.25 - .25 * E.out3(p)})`;
      ring.style.width = ring.style.height = `${2 * r}px`; ring.style.opacity = r < 2 ? 0 : 1 - seg(p, .7, .95); },
      end: () => ring.remove() };
  },
  9: (out, inc) => {   // diagonal edge sweeps corner to corner; the old clip recedes slightly
    const fxl = Math.random() < .5, fyl = Math.random() < .5, w = W(), h = H(), L = w + h;
    const X = x => (fxl ? w - x : x), Y = y => (fyl ? h - y : y);
    const wrap = fx('', `transform:scale(${fxl ? -1 : 1},${fyl ? -1 : 1})`), ln = document.createElement('i');
    ln.style.cssText = `position:absolute;left:0;top:0;width:${L * 1.6}px;height:${small() ? 3 : 4}px;margin:-2px 0 0 ${-L * .8}px;background:${AMBER}`;
    const back = fx('', `z-index:0;background:${BLUE}`);   // the receding old clip shows brand blue, not black, around it
    wrap.appendChild(ln); out.a.style.transformOrigin = `${X(w)}px ${Y(h)}px`;
    return { D: 1850, f: p => { const s = E.io(p) * (L + 12);
      inc.a.style.clipPath = `polygon(${X(0)}px ${Y(0)}px, ${X(s)}px ${Y(0)}px, ${X(0)}px ${Y(s)}px)`;
      ln.style.transform = `translate(${s / 2}px,${s / 2}px) rotate(-45deg)`; ln.style.opacity = 1 - seg(p, .88, 1);
      out.a.style.transform = `scale(${1 - .07 * E.out3(p)})`; inc.v.style.transform = `scale(${1.06 - .06 * E.out3(p)})`; },
      end: () => { wrap.remove(); back.remove(); } };
  },
  10: (out, inc) => {  // amber light leak / film burn: a warm glow blooms, peaks, fades off on the new clip
    const ox = 15 + Math.random() * 70, oy = 20 + Math.random() * 60;
    const glow = fx('', `mix-blend-mode:screen;background:radial-gradient(60% 75% at ${ox}% ${oy}%,#fff3c4 0%,${AMBER} 28%,#ff8a1f 55%,rgba(255,90,20,0) 80%),radial-gradient(45% 60% at ${100 - ox}% ${100 - oy}%,rgba(255,171,46,.85) 0%,rgba(255,120,30,0) 70%)`);
    const wash = fx('', `background:#ffe3a3`);
    return { D: 2000, f: p => { const b = Math.sin(Math.PI * Math.min(1, p / .96));
      glow.style.opacity = Math.min(1, b * 1.25); glow.style.transform = `translate(${(p - .5) * -6}%,${(p - .5) * 3}%) scale(${1.1 + .25 * b})`;
      wash.style.opacity = .82 * sstep(Math.max(0, (b - .72) / .28));
      inc.a.style.opacity = sstep(seg(p, .42, .58)); inc.v.style.transform = `scale(${1.05 - .05 * E.out3(p)})`; },
      end: () => { glow.remove(); wash.remove(); } };
  }
};
const TXN = Object.keys(TX).length;
function pickTx(ready) {
  if (DBG.tx.length) return DBG.tx[DBG.k++ % DBG.tx.length];
  let n; do n = 1 + Math.floor(Math.random() * TXN);
  while (n === BGP.lastTx || (n === 4 && !ready));   // letters draw the clip on a canvas: needs a frame ready
  return n;
}
function advance() {
  if (BGP.busy || !BGP.next) { if (BGP.cur && BG.length === 1) { BGP.cur.v.currentTime = 0; playV(BGP.cur.v) } return; }
  BGP.busy = true;
  const out = BGP.cur, inc = BGP.next;
  BGP.i = inc.i; root.dataset.bg = BGP.i; BGP.hist.push(inc.i); if (BGP.hist.length > 2000) BGP.hist.shift();
  const ready = inc.v.readyState >= 2;   // before the rewind below, which briefly drops readyState
  inc.v.currentTime = 0; if (!BGP.held) playV(inc.v);
  out.a.style.zIndex = 1; inc.a.style.zIndex = 2; inc.a.classList.add('on');
  let n = pickTx(ready); if (n === 4 && (!ready || !document.createElement('canvas').getContext)) n = 2;
  BGP.lastTx = n; root.dataset.tx = n; if (DBG.tx.length || DBG.clip) root.dataset.txAt = Math.round(performance.now());
  let T = null, finished = false, safety = 0;
  const done = () => {
    if (finished) return; finished = true; clearTimeout(safety);
    try { T && T.end && T.end(); } catch (e) {}
    $$('#bg .tx').forEach(x => x.remove());
    out.v.pause(); out.a.remove();
    ['clipPath', 'opacity', 'transform', 'filter', 'transformOrigin'].forEach(k => { inc.a.style[k] = ''; inc.v.style[k] = ''; });
    inc.a.style.zIndex = 1;
    BGP.cur = inc; BGP.next = layer(pickNext(BGP.hist)); BGP.busy = false; if (BGP.held) inc.v.pause(); else playV(inc.v);
    if (inc.v.error) setTimeout(() => { if (BGP.cur === inc) advance() }, 400);   // a clip that failed while it was coming in
  };
  try { T = TX[n](out, inc); } catch (e) { done(); return; }
  const t0 = performance.now();
  safety = setTimeout(done, T.D + 1500);   // never stay mid-switch (throttled tab, stalled frame loop)
  T.f(0);
  (function tick() { if (finished) return; const p = Math.min(1, (performance.now() - t0) / T.D);
    try { T.f(p); } catch (e) { done(); return; } if (p < 1) requestAnimationFrame(tick); else done(); })();
}
function holdBg(on) {   // pause the loop while a film plays
  BGP.held = on; const v = BGP.cur && BGP.cur.v; if (!v) return;
  if (on) { document.querySelectorAll('#bg video').forEach(x => x.pause()); return; }   // all layers: a switch may be mid-iris
  if (BGP.busy && BGP.next) playV(BGP.next.v);          // mid-iris: the incoming clip resumes, done() hands over
  else if (v.ended || (v.duration && v.currentTime >= v.duration - .05)) advance();   // it ended while held
  else playV(v);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && !BGP.held && BGP.cur) playV(BGP.cur.v) });

/* ================= pages ================= */
const wl = (html, cls = '') => `<span class="wl ${cls}"><span class="ct">${html}</span><i class="mk"></i></span>`;
const ital = s => esc(s).replace(/\*([^*]+)\*/g, '<span class="it">$1</span>');
const cats = () => {
  const cs = [...new Set(FILMS.filter(f => !f.showreel).map(f => f.category))].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  const g = cs.map(c => [c, FILMS.filter(f => f.category === c && !f.showreel)]);
  const sr = FILMS.filter(f => f.showreel); if (sr.length) g.push(['Showreel', sr]);
  return g;
};
const ratio = f => { const [w, h] = (f.aspect || '16/9').split('/').map(Number); return w / h };
const slug = c => c.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const PAGES = {
  home: () => `<section class="pg dif home"><div class="stmt">${wl(esc(NAME), 'home-name')}${wl(ital(TAG.replace(/(\S+)$/, '*$1*')))}</div></section>`,
  about: () => `<section class="pg dif about"><div class="para">${ABOUT.slice(1).map(p => `<p class="sp">${esc(p)}</p>`).join('')}</div>
     <div class="stmt">${wl('Director,')}${wl('<span class="it">editor</span> and')}${wl('cinematographer.')}</div></section>`,
  contact: () => `<section class="pg dif contact"><div class="ct-grid">
     ${wl('[ Email ]', 'lb')}${wl(`<a class="v mail" href="mailto:${MAIL}" data-cursor="Write">${MAIL}</a>`)}
     <div class="acts">${wl(`<button type="button" data-copy="${MAIL}" data-cursor="Copy">[ Copy ]</button>`)}</div>
     ${wl('[ Phone ]', 'lb')}${wl(`<a class="v" href="tel:${TEL.replace(/[^+\d]/g, '')}" data-cursor="Call"><bdi dir="ltr">${TEL}</bdi></a>`)}
     <div class="acts">${wl(`<button type="button" data-copy="${TEL}" data-cursor="Copy">[ Copy ]</button>`)}${wl(`<a href="${WA}" target="_blank" rel="noopener" data-cursor="Open">[ WhatsApp ]</a>`)}</div>
     </div></section>`,
  work: () => {
    let n = 0;
    return `<section class="pg work"><div class="wstmt">${wl('Selected')}${wl('<span class="it">work</span>')}</div><div class="wpanel" id="wpanel">` +
      cats().map(([c, l]) => `<div class="wcat" id="cat-${slug(c)}"><h2>[ ${esc(c)} ]</h2>` + l.map(f => {
        n++;
        return `<a class="row" href="#film-${f.id}" data-id="${f.id}" data-cursor="Play"><span class="card"><span class="rc th${ratio(f) < 1 ? ' v' : ''}"><img src="p/${f.id}.jpg" alt="" loading="lazy" decoding="async"></span><span class="cap"><span class="rc n">[${String(n).padStart(2, '0')}]</span><span class="rc t">${esc(f.title)}</span><span class="rc c">${esc(f.client || f.year || '')}</span></span></span>${f.line ? `<span class="rc d">${esc(f.line)}</span>` : ''}<i class="m"></i></a>`
      }).join('') + `</div>`).join('') + `</div></section>`;
  },
  film: f => {
    const vids = f.videos || [], port = ratio(f) < 1;
    const meta = ['client', 'role', 'year'].filter(k => f[k]).map(k => `<small>[ ${k} ]</small><span>${esc(f[k])}</span>`).join('');
    const cat = f.showreel ? 'Showreel' : f.category;
    return `<section class="pg film"><div class="fwrap${port ? ' port' : ''}">
      <div class="screen" style="aspect-ratio:${f.aspect || '16/9'}"><video controls playsinline preload="metadata" poster="p/${f.id}.jpg" src="${esc(vids[0] ? vids[0].src : '')}" aria-label="${esc(f.title)}"></video></div>
      <div class="finfo"><a class="back" href="#work" data-back="${slug(cat)}" data-cursor="Back">[ ← ${esc(cat)} ]</a>
        ${wl(esc(f.title), 'h')}${f.line ? `<p class="d sp">${esc(f.line)}</p>` : ''}${meta}
        ${vids.length > 1 ? `<div class="eps">${vids.map((v, i) => `<button type="button" data-src="${esc(v.src)}"${i ? '' : ' aria-current="true"'}>${esc(v.title || 'Episode ' + (i + 1))}</button>`).join('')}</div>` : ''}
      </div></div></section>`;
  }
};
PAGES.film.title = 1;

function parse() {
  const h = decodeURIComponent(location.hash.slice(1));
  const m = h.match(/^film[-/](.+)$/);
  if (m) { const f = FILMS.find(x => x.id === m[1]); if (f) return { p: 'film', f }; }
  const w = h.match(/^work(?:\/(.+))?$/); if (w) return { p: 'work', cat: w[1] || null };
  return { p: ['about', 'contact'].includes(h) ? h : 'home' };
}
let page = null, lastWorkScroll = 0, lastWorkHash = null;
/* v24 mobile (Elad 8.12): on phones the whole work/film page scrolls natively (no inner box); the logo+nav block slides away while
   scrolling down and comes back on scroll up or at the top. Transform/opacity only (CSS transition), no scroll-jacking. */
const scroller = wp => (small() && wp.closest('.pg')) || wp;
function hdrOnScroll(sc) {
  root.classList.remove('hdr-off'); if (!sc || !small()) return;
  let last = sc.scrollTop, ticking = false;
  sc.addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false;
    const y = sc.scrollTop, dy = y - last; last = y;
    if (y < 40) root.classList.remove('hdr-off'); else if (dy > 4) root.classList.add('hdr-off'); else if (dy < -6) root.classList.remove('hdr-off'); }) }, { passive: true });
}
function render(r) {
  const was = page;
  const wp = $('#wpanel'); if (wp) lastWorkScroll = scroller(wp).scrollTop;
  stopFilm(); peek(null);
  if (window.ScrollTrigger) ScrollTrigger.getAll().forEach(t => t.kill());
  page = r.p; root.dataset.page = page;
  // v25: logo+nav block up top on Work / About / film (mobile CSS); the first render jumps there without the glide
  if (!was) { root.classList.add('nt'); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('nt'))); }
  root.classList.toggle('top', ['work', 'about', 'film'].includes(page));
  main.innerHTML = page === 'film' ? PAGES.film(r.f) : PAGES[page]();
  if (G && window.SplitText) $$('.sp', main).forEach(p => {   // paragraphs: one wipe bar per rendered line
    const s = new SplitText(p, { type: 'lines', linesClass: 'wl' });
    s.lines.forEach(l => { const ct = document.createElement('span'); ct.className = 'ct'; while (l.firstChild) ct.appendChild(l.firstChild); const mk = document.createElement('i'); mk.className = 'mk'; l.append(ct, mk); });
  });
  $$('.nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.p === (page === 'film' ? 'work' : page)));
  document.title = ({ home: '', work: 'Work · ', about: 'About · ', contact: 'Contact · ' }[page] ?? (r.f.title + ' · ')) + 'Elad Asulin';
  bind(r, was);
}
function bind(r, was) {
  const wp = $('#wpanel');
  if (wp) {
    const sw = scroller(wp);
    accordion(wp, r);   // v36: desktop only; before the scroll restore so the open lists already have their height
    if (r.cat) { const c = $('#cat-' + r.cat, wp); if (c) sw.scrollTop = c.offsetTop - (small() ? 0 : 60) + (small() ? wp.offsetTop - innerHeight * .12 : 0); }
    else if (was === 'film') sw.scrollTop = lastWorkScroll;
    $$('.row', wp).forEach(row => {
      row.addEventListener('mouseenter', () => { wp.classList.add('hov'); row.classList.add('hv'); peek(row.dataset.id) });
      row.addEventListener('mouseleave', () => { wp.classList.remove('hov'); row.classList.remove('hv'); peek(null) });
    });
    peekPreload();   // v35: desktop only (no-op on phones / touch)
  }
  const v = $('.pg.film video');
  if (v) {
    v.addEventListener('play', () => holdBg(true)); v.addEventListener('pause', () => holdBg(false)); v.addEventListener('ended', () => holdBg(false));
    $$('.eps button').forEach(b => b.onclick = () => { $$('.eps button').forEach(x => x.toggleAttribute('aria-current', x === b)); v.removeAttribute('poster'); v.src = b.dataset.src; playV(v) });
    const back = $('.back'); if (back) back.onclick = e => { if (lastWorkHash) { e.preventDefault(); location.hash = lastWorkHash } };
  }
  $$('[data-copy]').forEach(b => b.onclick = async () => {
    let ok = false; try { await navigator.clipboard.writeText(b.dataset.copy); ok = true } catch (e) {}
    b.textContent = ok ? '[ Copied ]' : '[ ' + b.dataset.copy + ' ]'; setTimeout(() => b.textContent = '[ Copy ]', 1600);
  });
  hdrOnScroll($('.pg.work, .pg.film', main));
  cardsIn();
  cursorBind();
}
/* v24 mobile Work (Elad 8.12 "the card is always pushed into the frame - top, bottom, side, on its axis, scale - during the scroll"):
   full-bleed film cards, each enters with a different scrubbed move tied to the scroll position (reversible). Transforms/opacity only. */
/* v28 (Elad 8.12): only moves that come IN from outside (no scale-up from the centre). v27: every move starts hidden — off-screen at the thumb's OWN edge, inside its own frame, or at opacity/scale 0 — so a
   thumb is never seen crossing the screen or on the wrong side; and it leaves at the top the same way it came in (mirror). */
const MOVES = [
  s => ({ card: { xPercent: s * 118 }, ease: 'power3.out' }),                  // slide from its own edge (fully off-screen; no overshoot past its slot)
  s => ({ card: { xPercent: s * 118, rotation: s * 7 }, ease: 'power3.out' }), // tilt + slide from its own edge
  s => ({ img: { yPercent: 100 }, cap: { opacity: 0, y: 10 } }),               // pushed up inside its frame
  s => ({ img: { yPercent: -100 }, cap: { opacity: 0, y: -6 } }),              // dropped down inside its frame
  s => ({ img: { xPercent: s * 100 }, cap: { opacity: 0 } }),                  // pushed sideways inside its frame, from its own edge
  s => ({ img: { scale: 1.9, opacity: 0 }, cap: { opacity: 0 }, ease: 'power3.out' }),  // scales down into its frame from big (never below 1)
  s => ({ card: { rotationY: s * -90, opacity: 0, transformPerspective: 2200 } }),  // flips in on its vertical axis
  s => ({ card: { rotationX: -90, opacity: 0, transformPerspective: 2200, transformOrigin: '50% 100%' } }),
  // v29 (Elad 8.12 "on its own axis, a rotation inward"): turns on its own centre into place, arriving from its own edge and from opacity 0
  s => ({ card: { rotation: s * -32, xPercent: s * 30, scale: 1.08, opacity: 0 } }),
  // swings in on its vertical axis, hinged at its OUTER edge, the inner edge turning toward the viewer and in to the screen centre
  s => ({ card: { rotationY: s * 70, opacity: 0, transformPerspective: 2000, transformOrigin: s < 0 ? '0% 50%' : '100% 50%' } })];  // flips up on its horizontal axis
const REST = { xPercent: 0, yPercent: 0, rotation: 0, rotationX: 0, rotationY: 0, scale: 1, opacity: 1, y: 0 };
function cardsIn() {
  const sc = $('.pg.work', main); if (!sc || !small() || !G || !window.ScrollTrigger) return;
  let prev = -1; const vh = innerHeight;
  $$('.wcat', sc).forEach(cat => $$('.row', cat).forEach((row, idx) => {
    const card = $('.card', row), img = $('.th img', row), cap = $('.cap', row), side = idx % 2 ? 1 : -1;   // even rows sit on the right
    let k; do { k = Math.floor(Math.random() * MOVES.length) } while (k === prev); prev = k; row.dataset.mv = k;
    const { ease = 'back.out(1.7)', ...m } = MOVES[k](side), els = { card, img, cap };
    // one timeline over the thumb's whole trip: enter (top 90% -> 45%), hold, pop, leave (top 15% -> off the top); durations in px of scroll
    const h = card.offsetHeight || vh * .3, dIn = vh * .45, dHold = vh * .30, dOut = vh * .15 + h;
    const tl = G.timeline({ scrollTrigger: { trigger: card, scroller: sc, start: 'top 90%', end: 'bottom top', scrub: 1.35 } });
    Object.entries(m).forEach(([key, from]) => tl.fromTo(els[key], { ...from }, { ...REST, duration: dIn * .82, ease }, 0));
    tl.to(card, { scale: 1.045, duration: dIn * .08, ease: 'power2.out' }, dIn * .82)
      .to(card, { scale: 1, duration: dIn * .10, ease: 'back.out(3)' }, dIn * .90)
      .to({}, { duration: dHold }, dIn);
    Object.entries(m).forEach(([key, from]) => tl.to(els[key], { ...from, duration: dOut, ease: 'power2.in' }, dIn + dHold));
  }));
  ScrollTrigger.refresh();
}
/* v36 desktop Work (Elad 10.12 "the category list 200% bigger, the list opens only when you click it and closes when you click it"):
   every category starts closed (heading only); its heading becomes a button (aria-expanded / aria-controls) that opens or closes
   its own list with a height tween (io ease, 0.6 s) and staggered rows. Several can be open. Which ones are open is remembered for
   the visit, so Back from a film returns to the same open lists and scroll; a #work/<category> link opens that category.
   Built only when peekFx() (fine pointer, >=768px): phones and touch keep the live markup untouched. */
const WOPEN = new Set();
function accordion(wp, r) {
  if (!peekFx()) return;
  if (r.cat) WOPEN.add(r.cat);
  const refresh = () => { if (window.ScrollTrigger) ScrollTrigger.refresh(); };
  $$('.wcat', wp).forEach(cat => {
    const h = $('h2', cat), key = cat.id.slice(4), rows = $$('.row', cat);
    const list = document.createElement('div'); list.className = 'wlist'; list.id = 'wl-' + key; list.append(...rows); cat.appendChild(list);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'wtog'; b.setAttribute('aria-controls', list.id);
    b.innerHTML = `<span>${h.innerHTML}</span><i class="wi" aria-hidden="true"></i>`; h.replaceChildren(b);
    const set = (open, anim) => {
      b.setAttribute('aria-expanded', String(open)); cat.classList.toggle('open', open); list.inert = !open;
      if (open) WOPEN.add(key); else WOPEN.delete(key);
      b.dataset.cursor = open ? 'Close' : 'Open';
      if (anim && b.matches(':hover') && cur) $('.lbl', cur).textContent = b.dataset.cursor;
      const D = anim && !reduced ? .6 : 0, e = ease('io', 'power3.inOut'), rcs = rows.map(x => $$('.rc', x));
      G.killTweensOf(list); rcs.forEach(x => G.killTweensOf(x));
      if (!D) { G.set(list, { height: open ? 'auto' : 0 }); rcs.forEach(x => G.set(x, { clearProps: 'opacity,transform' })); refresh(); return; }
      if (open) {
        G.fromTo(list, { height: list.offsetHeight }, { height: 'auto', duration: D, ease: e, onComplete: refresh });
        rcs.forEach((x, k) => G.fromTo(x, { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: .45, ease: 'power2.out', delay: .08 + Math.min(k, 14) * .035, clearProps: 'opacity,transform' }));
      } else {
        G.to(list, { height: 0, duration: D, ease: e, onComplete: refresh });
        rcs.forEach(x => G.to(x, { opacity: 0, duration: .3, ease: 'power1.out' }));
      }
    };
    set(WOPEN.has(key), false);
    b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true', true));
  });
}
function stopFilm() { const v = $('.pg.film video'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } holdBg(false); }
function peek(id) {
  const p = $('#peek'); if (!p) return;
  if (peekFx()) return peekDesk(p, id);   // v35: desktop only; phones / touch keep the original below
  if (!id || small()) { p.classList.remove('on'); return; }
  p.style.backgroundImage = `url(p/${id}.jpg)`; p.classList.add('on');
}
/* v35 desktop side preview (Elad 10.12): bigger, centred in height (CSS), sized per film aspect, and film -> film is never a cut:
   one of 15 transitions, random, never the same twice in a row, all inside the fixed frame (#peek is overflow:hidden).
   Old and new are both on screen: the old image (whatever state it is in, even mid-transition) is wrapped in .po, the new
   film is a .pl layer on top. A new hover kills the running timeline and starts from the frozen current state, so fast sweeps
   never pile up and never show an empty frame. The first appearance and the exit keep the original clip-path open/close. */
const PMQ = matchMedia('(min-width:768px) and (hover:hover) and (pointer:fine)');
const peekFx = () => !!(fine && G && PMQ.matches);
const PK = { id: null, tl: null, off: 0, exitT: 0, last: 0, want: null };
function peekSize(id) {   // Elad 10.12 "smaller, so it doesn't touch": the biggest box that fits between the nav (+24px) and the list (-20px),
  // 6vh above and below; the film's aspect is fitted inside it (vertical films as tall as allowed) and it is centred in that gap
  const f = FILMS.find(x => x.id === id), r = f ? ratio(f) : 16 / 9, iw = innerWidth, ih = innerHeight;
  const navR = Math.max(0, ...$$('.nav a').map(a => a.getBoundingClientRect().right)), list = $('#wpanel');
  const L = navR + 24, R = (list ? list.getBoundingClientRect().left : iw / 2) - 20, bw = Math.max(0, R - L);
  const st = $('.wstmt'), sr = st && st.getBoundingClientRect();   // and clear of the big "Selected work" title below it (24px)
  const bh = Math.min(ih * .88, sr && sr.height && sr.right > L ? 2 * (sr.top - 24 - ih / 2) : Infinity);
  const w = Math.floor(Math.min(bw, bh * r)), h = Math.floor(w / r);
  return { width: w, height: h, right: Math.round(iw - (L + R) / 2 - w / 2) };
}
const pLayer = id => { const d = document.createElement('div'); d.className = 'pl'; d.style.backgroundImage = `url(p/${id}.jpg)`; return d; };
function peekDesk(p, id) {
  clearTimeout(PK.exitT);
  if (!id) { PK.exitT = setTimeout(() => { p.classList.remove('on'); PK.off = performance.now(); }, 60); return; }
  const showing = p.classList.contains('on') || performance.now() - PK.off < 480;   // still (partly) open
  if (!showing || !PK.id) {   // first appearance: the original clip-path open, at this film's size
    if (PK.tl) PK.tl.kill(); PK.tl = null; G.killTweensOf(p);
    G.set(p, peekSize(id)); p.replaceChildren(pLayer(id)); PK.id = id; p.classList.add('on'); return;
  }
  p.classList.add('on');
  if (id === PK.id) { PK.want = null; return; }
  const im = peekImg(id); PK.want = id;   // the old film stays until the new poster is decoded: never an empty frame
  if (im.complete && im.naturalWidth) { PK.want = null; peekSwap(p, id); return; }
  im.addEventListener('load', () => { if (PK.want === id && p.classList.contains('on')) { PK.want = null; if (id !== PK.id) peekSwap(p, id); } }, { once: true });
}
const PIMG = {};
function peekImg(id) { let im = PIMG[id]; if (!im) { im = PIMG[id] = new Image(); im.decoding = 'async'; im.src = `p/${id}.jpg`; } return im; }
function peekPreload() {   // desktop Work page: all posters, one at a time in idle time, so hovers never wait
  if (!peekFx()) return;
  const ids = FILMS.map(f => f.id), idle = window.requestIdleCallback || (f => setTimeout(f, 60)); let k = 0;
  const step = () => { if (k >= ids.length) return; const im = peekImg(ids[k++]); if (im.complete) return idle(step);
    const next = () => { im.removeEventListener('load', next); im.removeEventListener('error', next); idle(step); };
    im.addEventListener('load', next); im.addEventListener('error', next); };
  setTimeout(() => idle(step), 1200);
}
addEventListener('resize', () => { const p = $('#peek'); if (p && PK.id && peekFx() && !PK.tl) G.set(p, peekSize(PK.id)); });
const cells = (N, id, rows, cols) => {   // N becomes a stack of clipped copies of the new poster (blinds / checker)
  N.style.backgroundImage = 'none'; const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const d = pLayer(id), t = r / rows * 100, b = 100 - (r + 1) / rows * 100, l = c / cols * 100, rt = 100 - (c + 1) / cols * 100;
    const cy = (r + .5) / rows * 100, cx = (c + .5) / cols * 100;
    d._from = `inset(${cy}% ${100 - cx}% ${100 - cy}% ${cx}%)`;
    d._to = `inset(${Math.max(0, t - .4)}% ${Math.max(0, rt - .4)}% ${Math.max(0, b - .4)}% ${Math.max(0, l - .4)}%)`;   // slight overlap: no seams
    N.appendChild(d); out.push(d);
  }
  return out;
};
const PTX = [null,
  (tl, O, N, D, e) => tl.fromTo(N, { xPercent: 100 }, { xPercent: 0, duration: D, ease: e }, 0).to(O, { xPercent: -100, duration: D, ease: e }, 0),    // 1 push left
  (tl, O, N, D, e) => tl.fromTo(N, { xPercent: -100 }, { xPercent: 0, duration: D, ease: e }, 0).to(O, { xPercent: 100, duration: D, ease: e }, 0),   // 2 push right
  (tl, O, N, D, e) => tl.fromTo(N, { yPercent: 100 }, { yPercent: 0, duration: D, ease: e }, 0).to(O, { yPercent: -100, duration: D, ease: e }, 0),    // 3 push up
  (tl, O, N, D, e, p) => {   // 4 duotone flash (site blue -> amber) over a blur cross-dissolve
    const fx = document.createElement('div'); fx.className = 'pfx'; fx.style.cssText = 'background:linear-gradient(120deg,#0a3cc8,#f5c337);mix-blend-mode:color;opacity:0'; p.appendChild(fx);
    tl.fromTo(N, { opacity: 0, filter: 'blur(14px)' }, { opacity: 1, filter: 'blur(0px)', duration: D, ease: 'power2.inOut' }, 0)
      .to(fx, { opacity: .85, duration: D * .45, ease: 'power2.out' }, 0).to(fx, { opacity: 0, duration: D * .55, ease: 'power2.in' }, D * .45);
  },
  (tl, O, N, D, e) => tl.fromTo(N, { xPercent: 100 }, { xPercent: 0, duration: D, ease: e }, 0).to(O, { xPercent: -30, duration: D, ease: e }, 0),     // 5 parallax slide
  (tl, O, N, D, e) => tl.fromTo(N, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: D, ease: e }, 0)                  // 6 wipe from the left
      .to(O, { scale: 1.06, duration: D, ease: e }, 0),
  (tl, O, N, D, e) => tl.fromTo(N, { clipPath: 'circle(0% at 50% 50%)', scale: 1.1 }, { clipPath: 'circle(75% at 50% 50%)', scale: 1, duration: D, ease: e }, 0),   // 7 iris
  (tl, O, N, D, e) => tl.fromTo(N, { clipPath: 'polygon(0% 0%, 0% 0%, 0% 0%)' }, { clipPath: 'polygon(0% 0%, 210% 0%, 0% 210%)', duration: D, ease: e }, 0),     // 8 diagonal wipe
  (tl, O, N, D, e, p, id) => cells(N, id, 6, 1).forEach((d, k) =>                                                                                    // 9 venetian blinds
      tl.fromTo(d, { clipPath: d._from }, { clipPath: d._to, duration: D * .7, ease: e }, k * D * .06)),
  (tl, O, N, D, e) => tl.fromTo(N, { clipPath: 'inset(0% 50% 0% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: D, ease: e }, 0)                  // 10 split from the centre
      .to(O, { scale: 1.08, duration: D, ease: e }, 0),
  (tl, O, N, D, e) => tl.fromTo(N, { scale: 1.15, opacity: 0 }, { scale: 1, opacity: 1, duration: D, ease: e }, 0)                                  // 11 zoom-through
      .to(O, { scale: 1.1, duration: D, ease: e }, 0),
  (tl, O, N, D, e, p, id) => { const cs = cells(N, id, 3, 4), order = cs.map((_, k) => k).sort(() => Math.random() - .5);                         // 12 checker
    cs.forEach((d, k) => tl.fromTo(d, { clipPath: d._from }, { clipPath: d._to, duration: D * .5, ease: e }, order[k] / cs.length * D * .5)); },
  (tl, O, N, D, e) => { const m = 'linear-gradient(90deg,#000 calc(var(--m) * 1%),transparent calc(var(--m) * 1% + 30%))';                       // 13 soft-edge wipe
    N.style.maskImage = N.style.webkitMaskImage = m;
    tl.fromTo(N, { '--m': -30 }, { '--m': 100, duration: D, ease: e }, 0).to(O, { xPercent: 0, scale: 1.04, duration: D, ease: e }, 0); },
  (tl, O, N, D, e) => tl.fromTo(N, { rotation: -14, scale: 1.5, opacity: 0 }, { rotation: 0, scale: 1, duration: D, ease: e }, 0)                  // 14 rotate-in, clipped
      .to(N, { opacity: 1, duration: D * .4, ease: 'power1.out' }, 0).to(O, { scale: 1.08, duration: D, ease: e }, 0),
  (tl, O, N, D, e) => tl.fromTo(N, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: D, ease: e }, 0)                                // 15 stretch-squeeze
      .fromTo(O, { transformOrigin: '100% 50%' }, { scaleX: 0, duration: D, ease: e }, 0)];
function peekSwap(p, id, k) {
  if (PK.tl) { PK.tl.kill(); PK.tl = null; }   // freeze where it is; that frozen picture is the outgoing image
  const O = document.createElement('div'); O.className = 'po'; O.append(...p.childNodes);
  const N = pLayer(id); p.append(O, N);
  if (!k) { do k = 1 + Math.floor(Math.random() * 15); while (k === PK.last); }
  PK.last = k; PK.id = id;
  const D = reduced ? .3 : .62, e = ease('io', 'power3.inOut');
  const tl = G.timeline({ onComplete: () => { p.replaceChildren(pLayer(id)); if (PK.tl === tl) PK.tl = null; } });
  tl.to(p, { ...peekSize(id), duration: D, ease: e }, 0);   // aspect change: the frame itself eases to the new size (right edge and centre fixed)
  PTX[k](tl, O, N, D, e, p, id);
  return PK.tl = tl;
}
window.__peekDemo = (k, id) => {   // test hook: plays transition k (1-15) to film id (default: the next film)
  const p = $('#peek'); if (!p || !peekFx()) return null;
  clearTimeout(PK.exitT);
  if (!PK.id) { PK.id = FILMS[0].id; G.set(p, peekSize(PK.id)); p.replaceChildren(pLayer(PK.id)); }
  p.classList.add('on');
  if (!id) { const i = FILMS.findIndex(f => f.id === PK.id); id = FILMS[(i + 1) % FILMS.length].id; }
  return peekSwap(p, id, k);
};

/* page enter: bar wipes in a staircase (statements) / white difference blocks per row (lists) */
function enter() {
  if (!G) return;
  const lines = $$('.wl', main), rows = $$('.row', main).filter(r => r.getBoundingClientRect().top < innerHeight + 40);
  main.classList.add('js-wipe');
  const tl = G.timeline({ onComplete: () => main.classList.remove('js-wipe') });
  lines.forEach((l, k) => {
    const mk = $(':scope>.mk', l), ct = $(':scope>.ct', l); const s = k * .065;
    tl.fromTo(mk, { scaleX: 0, transformOrigin: 'right center' }, { scaleX: 1, duration: .46, ease: ease('wipeFill', 'power3.inOut') }, s)
      .set(ct, { visibility: 'visible' }, s + .46)
      .to(mk, { scaleX: 0, transformOrigin: 'left center', duration: .4, ease: ease('wipeReveal', 'expo.out') }, s + .46);
  });
  rows.forEach((r, k) => {
    const mk = $('.m', r), cs = $$('.rc', r), s = .25 + k * .025;
    tl.fromTo(mk, { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: .24, ease: ease('io', 'power3.inOut') }, s)
      .set(cs, { visibility: 'visible' }, s + .24)
      .to(mk, { scaleX: 0, transformOrigin: 'right center', duration: .28, ease: ease('io', 'power3.inOut') }, s + .24);
  });
  if (!lines.length && !rows.length) main.classList.remove('js-wipe');
}

/* page transition: five bars in from the right, swap, out to the left */
let going = false, pending = null;
function go() {
  const r = parse();
  if (r.p === 'work') lastWorkHash = location.hash || '#work';
  if (!G) { render(r); enter(); return; }
  if (going) { pending = r; return; }
  going = true;
  root.classList.toggle('top', ['work', 'about', 'film'].includes(r.p));   // v25: the logo+nav block glides with the bars, not after them
  const bars = $$('#bars i').reverse();
  G.timeline({ onComplete: () => { going = false; if (pending) { pending = null; go(); } } })
    .fromTo(bars, { x: 0, xPercent: 101 }, { xPercent: 0, duration: 1.1, ease: ease('bars', 'power2.inOut'), stagger: .1 })
    .call(() => { render(parse()); main.scrollTop = 0 }, null, 1.55)
    .to(bars, { xPercent: -101, duration: 1.1, ease: ease('bars', 'power2.inOut'), stagger: .1 }, 1.6)
    .call(enter, null, 1.85);
}
addEventListener('hashchange', go);

/* ================= cursor ================= */
const cur = $('#cursor');
if (fine) {
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY }, { passive: true });
  (function loop() { cx += (x - cx) * .35; cy += (y - cy) * .35; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop) })();
}
function cursorBind() {
  if (!fine) return;
  $$('[data-cursor]').forEach(el => {
    if (el._cb) return; el._cb = 1;
    el.addEventListener('mouseenter', () => { $('.lbl', cur).textContent = el.dataset.cursor; cur.classList.add('big') });
    el.addEventListener('mouseleave', () => cur.classList.remove('big'));
  });
  cur.classList.remove('big');
}

/* ================= opening (once per tab session) ================= */
function credits(el, side) {
  const T = FILMS.map(f => f.title), rows = [], n = Math.max(T.length, Math.ceil(innerHeight * 1.12 / 14) + 8);
  for (let i = 0; i < n; i++) {
    const d = document.createElement('div'), c = `[${String(n - i).padStart(2, '0')}]`, t = esc(T[(i + (side === 'r' ? Math.floor(T.length / 2) : 0)) % T.length]);
    d.innerHTML = side === 'l' ? `<span>${c}</span><span>${t}</span>` : `<span>${t}</span><span>${c}</span>`; el.appendChild(d); rows.push(d);
  }
  return rows;
}
function makeCut(heading) {
  const cv = document.createElement('canvas'); cv.className = 'cut'; document.body.appendChild(cv);
  const ctx = cv.getContext('2d'), tc = document.createElement('canvas'), tctx = tc.getContext('2d');
  const tcA = document.createElement('canvas'), tcAx = tcA.getContext('2d');
  const st = { scale: 1, opening: 0, ox: 0, oy: 0, depth: 0, end: 1200, dpr: Math.min(devicePixelRatio || 1, 2), w: innerWidth, h: innerHeight };
  const bl = new Map();
  const baseline = f => { if (bl.has(f)) return bl.get(f); const pr = document.createElement('span'), mk = document.createElement('span');
    Object.assign(pr.style, { position: 'fixed', visibility: 'hidden', whiteSpace: 'nowrap', font: f }); Object.assign(mk.style, { display: 'inline-block', width: 0, height: 0, verticalAlign: 'baseline' });
    pr.append(document.createTextNode('Hg'), mk); document.body.appendChild(pr); const rg = document.createRange(); rg.selectNodeContents(pr.firstChild);
    const v = mk.getBoundingClientRect().top - rg.getBoundingClientRect().top; pr.remove(); bl.set(f, v); return v; };
  const brand = getComputedStyle(root).getPropertyValue('--brand').trim();
  // amber = white seen through 'difference' on the brand blue, so the hand-off from the DOM headline is invisible
  const inv = (() => { const m = brand.match(/^#?([0-9a-f]{6})$/i); if (!m) return '#f5c337'; const n = parseInt(m[1], 16);
    return '#' + (0xffffff ^ n).toString(16).padStart(6, '0'); })();
  // clean opening: letters fade from amber to holes; no amber halo left on the letter edges (Elad 7.12 "not clean")
  const draw = () => { if (!tc.width || !tc.height) return; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = brand; ctx.fillRect(0, 0, st.w, st.h);
    ctx.save(); ctx.translate(st.ox, st.oy); ctx.scale(st.scale, st.scale); ctx.translate(-st.ox, -st.oy);
    ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = st.opening; ctx.drawImage(tc, 0, 0, st.w, st.h);
    if (st.opening < 1) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1 - st.opening; ctx.drawImage(tcA, 0, 0, st.w, st.h); }
    ctx.restore(); };
  // v24: size the bitmap from the canvas's own CSS box, not innerWidth/innerHeight. On iPhone Safari 100vh (the canvas) is taller than innerHeight,
  // so the bitmap got stretched and the headline dropped ~17px and grew at the hand-off (Elad 8.12 jump before the dive)
  const sync = () => { const cb = cv.getBoundingClientRect(); st.w = cb.width || innerWidth; st.h = cb.height || innerHeight;
    cv.width = Math.round(st.w * st.dpr); cv.height = Math.round(st.h * st.dpr); tc.width = cv.width; tc.height = cv.height;
    tctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0); tctx.fillStyle = '#fff'; tctx.textBaseline = 'alphabetic';
    // v23: SplitText can leave an empty .it shell — use the one that really holds the word (an empty one has a 0-width rect, the old bug behind the 'fade' dive)
    const it = [...heading.querySelectorAll('.it')].find(e => e.textContent.trim() && e.getBoundingClientRect().width > 0), r = (it || heading).getBoundingClientRect();
    st.ox = r.left + r.width * (it ? .14 : .5); st.oy = r.top + r.height * (it ? .4 : .5);
    const w = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const node = w.currentNode, cs = getComputedStyle(node.parentElement);
      for (const m of node.textContent.matchAll(/\S+\s*/g)) { const rg = document.createRange(); rg.setStart(node, m.index); rg.setEnd(node, m.index + m[0].length);
        const b = rg.getBoundingClientRect(); if (!b.width) continue;
        tctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; tctx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
        tctx.fillText(cs.textTransform === 'none' ? m[0] : m[0].toUpperCase(), b.left, b.top + baseline(tctx.font)); } }
    if (it && tc.width && tc.height) {   // v23: dive origin = deepest point inside a letter stroke of the italic word (distance transform on its own mask)
      const d = st.dpr, pad = 4, x0 = Math.max(0, Math.floor(r.left * d) - pad), y0 = Math.max(0, Math.floor(r.top * d) - pad),
        W = Math.min(tc.width - x0, Math.ceil(r.width * d) + 2 * pad), H = Math.min(tc.height - y0, Math.ceil(r.height * d) + 2 * pad);
      const mc = document.createElement('canvas'); mc.width = tc.width; mc.height = tc.height; const mx = mc.getContext('2d', { willReadFrequently: true });
      mx.setTransform(d, 0, 0, d, 0, 0); mx.fillStyle = '#fff'; mx.textBaseline = 'alphabetic';
      const iw = document.createTreeWalker(it, NodeFilter.SHOW_TEXT);
      while (iw.nextNode()) { const node = iw.currentNode, cs = getComputedStyle(node.parentElement);
        for (const m of node.textContent.matchAll(/\S+\s*/g)) { const rg = document.createRange(); rg.setStart(node, m.index); rg.setEnd(node, m.index + m[0].length);
          const b = rg.getBoundingClientRect(); if (!b.width) continue;
          mx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; mx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
          mx.fillText(m[0], b.left, b.top + baseline(mx.font)); } }
      if (W > 0 && H > 0) { const px = mx.getImageData(x0, y0, W, H).data, D = new Float32Array(W * H), INF = 1e9;
        for (let k = 0; k < W * H; k++) D[k] = px[k * 4 + 3] > 200 ? INF : 0;   // only fully-inked pixels count as inside
        const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : D[y * W + x];
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y * W + x; if (!D[k]) continue;   // chamfer 3-4, forward + backward
          D[k] = Math.min(D[k], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4); }
        for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const k = y * W + x; if (!D[k]) continue;
          D[k] = Math.min(D[k], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4); }
        let best = 0, bk = -1; for (let k = 0; k < W * H; k++) if (D[k] > best) { best = D[k]; bk = k; }
        if (bk >= 0) { const bx = bk % W, by = (bk / W) | 0; st.ox = (x0 + bx + .5) / d; st.oy = (y0 + by + .5) / d;
          st.depth = best / 3 / d;   // css px from the origin to the nearest stroke edge
          const R = Math.max(Math.hypot(st.ox, st.oy), Math.hypot(st.w - st.ox, st.oy), Math.hypot(st.ox, st.h - st.oy), Math.hypot(st.w - st.ox, st.h - st.oy));
          st.end = Math.max(innerWidth < 768 ? 800 : 1200, 1.25 * R / Math.max(.5, st.depth));   // the hole must cover the whole viewport at the end of the zoom
          const a = tctx.getImageData(Math.round(st.ox * d), Math.round(st.oy * d), 1, 1).data[3];
          window.__dive = { ox: st.ox, oy: st.oy, depth: st.depth, end: st.end, R, inkAlphaAtOrigin: a }; } } }
    tcA.width = tc.width; tcA.height = tc.height; if (tc.width && tc.height) tcAx.drawImage(tc, 0, 0); tcAx.globalCompositeOperation = 'source-in'; tcAx.fillStyle = inv; tcAx.fillRect(0, 0, tcA.width, tcA.height);
    draw(); };
  sync(); addEventListener('resize', sync);   // re-measure if the window is resized (or was hidden at 0×0) mid-intro
  return { cv, sync, end: () => st.end, set: (k, v) => { st[k] = v; draw(); }, destroy: () => { removeEventListener('resize', sync); cv.remove(); } };
}
function finishIntro() {
  root.classList.remove('intro'); try { sessionStorage.setItem('ea-intro-seen', '1') } catch (e) {}
  const l = $('#loader'); if (l) l.remove();
}
function intro() {
  const loader = $('#loader'), heading = $('#heading'), listL = $('#listL'), listR = $('#listR');
  heading.innerHTML = ital(HEADLINE);
  const leftRows = credits(listL, 'l'), rightRows = credits(listR, 'r');
  const endY = el => -(Math.max(0, el.scrollHeight - innerHeight) + innerHeight * .025);
  const T = { listStart: .2, listDur: 3.4, itemStagger: .024, headStart: .75, fill: .46, reveal: .4, lineStagger: .065,
              listsFade: 2.65, texFade: 2.95, cutStart: 3.6, handoff: .2, cutScale: 4.15, zoomDur: .9, zoomFade: 5.05, done: 5.25 };   // v23: the leftover fade starts only when the zoom has ended (hole fills the screen)
  const split = new SplitText(heading, { type: 'lines', linesClass: 'line' });
  const lines = split.lines.map(line => { const ct = document.createElement('span'); ct.className = 'ct'; while (line.firstChild) ct.appendChild(line.firstChild);
    const mk = document.createElement('span'); mk.className = 'mk'; line.append(ct, mk); return { ct, mk }; });
  G.set(heading, { visibility: 'visible' });
  // v17/v18: no band. Each credit column gets the room beside the headline; the font shrinks to fit (down to 8px) and long names wrap.
  // Phones with no room: columns run full height under the headline in a quiet pale blue (v20, no shade) (Elad 8.12: names must always show)
  const band = () => { const r = heading.getBoundingClientRect(), gap = innerWidth < 768 ? 8 : 28, cap = Math.min(innerWidth * .36, 520);
    const cl = $('#loader .col.l'), cr = $('#loader .col.r'); if (!cl || !cr) return;
    const room = Math.min(r.left, innerWidth - r.right) - gap, over = room < 110;
    loader.classList.toggle('over', over);
    [[cl, r.left - gap], [cr, innerWidth - r.right - gap]].forEach(([c, w]) => {
      w = over ? innerWidth / 2 : Math.max(0, Math.min(cap, w)); c.style.setProperty('--cw', w + 'px'); c.style.removeProperty('--cfs');
      const list = c.firstElementChild, base = parseFloat(getComputedStyle(list).fontSize);
      c.classList.add('measure'); const need = Math.max(...[...list.children].map(d => d.scrollWidth)) + 20; c.classList.remove('measure');
      const fs = over ? 10.5 : Math.max(8, Math.min(base, base * w / need));
      c.style.setProperty('--cfs', fs + 'px') }) };
  band(); addEventListener('resize', band);
  const cut = makeCut(heading);
  G.set([listL, listR], { y: innerHeight + 24 });
  G.set(lines.map(l => l.mk), { scaleX: 0, transformOrigin: 'right center' });
  const tl = G.timeline({ onComplete: () => cut.destroy() });
  tl.to(listL, { y: endY(listL), duration: T.listDur, ease: 'travel' }, T.listStart)
    .to(listR, { y: endY(listR), duration: T.listDur, ease: 'travel' }, T.listStart + .05)
    .to(leftRows, { opacity: 1, duration: .28, ease: 'power1.inOut', stagger: T.itemStagger }, T.listStart + .05)
    .to(rightRows, { opacity: 1, duration: .28, ease: 'power1.inOut', stagger: T.itemStagger }, T.listStart + .12)
    .to(lines.map(l => l.mk), { scaleX: 1, transformOrigin: 'right center', duration: T.fill, ease: 'wipeFill', stagger: T.lineStagger }, T.headStart)
    .set(lines.map(l => l.ct), { visibility: 'visible', stagger: T.lineStagger }, T.headStart + T.fill)
    .to(lines.map(l => l.mk), { scaleX: 0, transformOrigin: 'left center', duration: T.reveal, ease: 'wipeReveal', stagger: T.lineStagger }, T.headStart + T.fill);
  // no tap gate: the opening runs straight through to the site on every device (Elad 7.12)
  tl.to([listL, listR], { autoAlpha: 0, duration: .95, ease: 'power2.out' }, T.listsFade)
    .to('.blob', { autoAlpha: 0, duration: .62, ease: 'power2.inOut' }, T.texFade)
    .to('#blobs', { '--vig': 0, duration: .62, ease: 'power2.inOut' }, T.texFade)
    .call(() => cut.sync(), null, T.cutStart)
    .to(cut.cv, { autoAlpha: 1, duration: T.handoff, ease: 'none' }, T.cutStart)
    .set([heading, loader], { autoAlpha: 0 }, T.cutStart + T.handoff)
    .call(() => { root.classList.remove('intro'); $('#header').style.visibility = 'hidden'; main.style.visibility = 'hidden' }, null, T.cutStart + T.handoff)
    .to({ v: 0 }, { v: 1, duration: T.cutScale - T.cutStart - T.handoff, ease: 'power2.inOut', onUpdate() { cut.set('opening', this.targets()[0].v) } }, T.cutStart + T.handoff)
    .to({ v: 0 }, { v: 1, duration: T.zoomDur, ease: 'zoomIn', onUpdate() { cut.set('scale', Math.pow(cut.end(), this.targets()[0].v)) } }, T.cutScale)
    .to(cut.cv, { autoAlpha: 0, duration: T.done - T.zoomFade, ease: 'power2.inOut' }, T.zoomFade)
    .call(() => { finishIntro(); $('#header').style.visibility = ''; main.style.visibility = ''; enter(); }, null, T.zoomFade);
}

/* ================= boot ================= */
startBg();
// v25 (Elad 9.12 "the Work page opens by itself"): a reload or Back/Forward brings back the last hash the visitor was on (#work,
// a film...), so the opening dived straight into Work. Only a real link / typed URL (navigation type 'navigate') keeps its hash;
// any other load starts at Home. Same for a page restored from the back/forward cache.
const navType = () => { try { const e = performance.getEntriesByType('navigation')[0]; if (e && e.type) return e.type; } catch (e) {}
  const t = performance.navigation && performance.navigation.type; return t === 1 ? 'reload' : t === 2 ? 'back_forward' : 'navigate'; };
const dropHash = () => history.replaceState(history.state, '', location.pathname + location.search);
if (location.hash && navType() !== 'navigate') dropHash();
addEventListener('pageshow', e => { if (e.persisted && location.hash) { dropHash(); lastWorkHash = null; render(parse()); enter(); } });
if (parse().p === 'work') lastWorkHash = location.hash;
const boot = () => {
  render(parse());
  if (root.classList.contains('intro') && G && window.SplitText && window.CustomEase) intro();
  else { finishIntro(); enter(); }
};
const fontsIn = document.fonts ? Promise.all(['900 40px "Inter Tight"', '800 20px "Inter Tight"', '700 12px "Inter Tight"', 'italic 400 40px "Instrument Serif"']
  .map(f => document.fonts.load(f).catch(() => {}))).then(() => document.fonts.ready) : Promise.resolve();
Promise.race([fontsIn, new Promise(r => setTimeout(r, 3000))]).then(boot);
