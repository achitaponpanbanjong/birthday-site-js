/* ผีเสื้อและหิ้งห้อย บินมาเกาะตัวหนังสือแล้วบินออก วนไปเรื่อยๆ */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const BUTTERFLIES = 3;   // จำนวนผีเสื้อ
  const FIREFLIES = 9;     // จำนวนหิ้งห้อย
  const COLORS = [['#F29BB0', '#FFD3DC'], ['#E9A23B', '#FFE09A'], ['#A98BD8', '#DCCBF5']];

  const css = document.createElement('style');
  css.textContent = `
    .fly-layer { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 40; }
    .fly-layer > * { position: absolute; left: 0; top: 0; }
    .butterfly { width: 34px; height: 28px; margin: -24px 0 0 -17px; filter: drop-shadow(0 3px 3px rgba(110,33,49,.25)); }
    .butterfly .wing { transform-origin: 20px 16px; animation: flap .22s ease-in-out infinite alternate; }
    .butterfly.rest .wing { animation-duration: .9s; }
    @keyframes flap { to { transform: scaleX(.25); } }
    .firefly { width: 6px; height: 6px; margin: -3px; border-radius: 50%; background: #FFC93C;
      box-shadow: 0 0 6px 3px rgba(255,201,60,.8), 0 0 16px 7px rgba(255,190,40,.35); }
  `;
  document.head.append(css);

  const layer = document.createElement('div');
  layer.className = 'fly-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);

  const rand = (a, b) => a + Math.random() * (b - a);

  // สุ่มจุดเกาะบนขอบบนของตัวหนังสือในหน้าที่เปิดอยู่
  function pickSpot() {
    const words = [...document.querySelectorAll('.screen:not([hidden]) :is(.title, .subtitle, .name-en)')]
      .filter(el => el.textContent.trim());
    if (!words.length) return null;
    const el = words[Math.floor(Math.random() * words.length)];
    const range = document.createRange();
    range.selectNodeContents(el);
    const lines = [...range.getClientRects()].filter(r => r.width > 20);
    if (!lines.length) return null;
    const i = Math.floor(Math.random() * lines.length);
    const fx = rand(.05, .95);
    // คืนฟังก์ชัน เพื่อให้ผีเสื้อเกาะติดคำแม้เลื่อนหน้าจอ
    return () => {
      const r = [...range.getClientRects()].filter(r => r.width > 20)[i];
      return r ? { x: r.left + r.width * fx, y: r.top + r.height * .2 } : null;
    };
  }

  const outside = () => ({ x: Math.random() < .5 ? -50 : innerWidth + 50, y: rand(0, innerHeight * .7) });

  const butterflies = Array.from({ length: BUTTERFLIES }, (_, n) => {
    const [main, light] = COLORS[n % COLORS.length];
    const el = document.createElement('div');
    el.className = 'butterfly';
    const half = `<path d="M20 15C15 2 2 0 2 9c0 7 9 9 18 8C11 17 6 22 8 27c3 6 11 1 12-8z" fill="${main}"/><circle cx="9" cy="9" r="3.5" fill="${light}"/><circle cx="12" cy="23" r="2" fill="${light}"/>`;
    el.innerHTML = `<svg viewBox="0 0 40 32" width="34" height="28"><g class="wing">${half}</g><g transform="matrix(-1 0 0 1 40 0)"><g class="wing">${half}</g></g><path d="M20 9v16M20 10q-2-6-5-7M20 10q2-6 5-7" stroke="#4A2A30" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
    layer.append(el);
    const start = outside();
    return { el, state: 'wait', t: 0, dur: n * 1.5 + .5, from: start, pos: start };
  });

  function step(b, dt) {
    b.t += dt;
    const done = b.t >= b.dur;
    if (b.state === 'wait') {
      if (!done) return;
      b.spot = pickSpot();
      if (!b.spot) { b.t = 0; return; }
      Object.assign(b, { state: 'in', t: 0, dur: rand(3, 4.5), from: outside() });
    }
    if (b.state === 'in' || b.state === 'out') {
      const to = b.state === 'in' ? b.spot() : b.to;
      if (!to) { Object.assign(b, { state: 'out', t: 0, dur: 2.5, from: b.pos, to: outside() }); return; }
      const p = Math.min(b.t / b.dur, 1);
      const e = p * p * (3 - 2 * p);
      const sway = Math.sin(p * Math.PI);
      const x = b.from.x + (to.x - b.from.x) * e + Math.sin(p * 11) * 26 * sway;
      const y = b.from.y + (to.y - b.from.y) * e + Math.cos(p * 9) * 34 * sway - 60 * sway;
      const tilt = Math.max(-25, Math.min(25, (x - b.pos.x) * 8));
      b.pos = { x, y };
      b.el.style.transform = `translate(${x}px, ${y}px) rotate(${tilt}deg)`;
      if (p === 1) {
        if (b.state === 'in') Object.assign(b, { state: 'rest', t: 0, dur: rand(2.5, 5) });
        else Object.assign(b, { state: 'wait', t: 0, dur: rand(.5, 2.5) });
      }
    } else if (b.state === 'rest') {
      const to = b.spot();
      if (to) { b.pos = to; b.el.style.transform = `translate(${to.x}px, ${to.y}px)`; }
      if (done || !to) Object.assign(b, { state: 'out', t: 0, dur: rand(2.5, 3.5), from: b.pos, to: outside() });
    }
    b.el.classList.toggle('rest', b.state === 'rest');
    b.el.style.visibility = b.state === 'wait' ? 'hidden' : 'visible';
  }

  const fireflies = Array.from({ length: FIREFLIES }, () => {
    const el = document.createElement('div');
    el.className = 'firefly';
    layer.append(el);
    return { el, x: rand(.08, .92), y: rand(.08, .85), a: rand(0, 6), s: rand(.25, .6) };
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, .05);
    last = now;
    butterflies.forEach(b => step(b, dt));
    const s = now / 1000;
    fireflies.forEach(f => {
      const x = f.x * innerWidth + Math.sin(s * f.s + f.a) * 45 + Math.sin(s * f.s * 2.3) * 15;
      const y = f.y * innerHeight + Math.cos(s * f.s * 1.4 + f.a) * 38;
      f.el.style.transform = `translate(${x}px, ${y}px)`;
      f.el.style.opacity = .25 + .75 * Math.abs(Math.sin(s * f.s * 2 + f.a));
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();