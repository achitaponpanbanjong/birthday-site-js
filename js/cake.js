// ===== เค้กวันเกิด: เทียนลอย แตะเป่าทีละเล่ม =====
(() => {
const WISH = 'เย้! ขอให้คำอธิษฐานของคุณกานต์ชนาเป็นจริงทุกประการจ้าาา';
const INVITE = 'หลับตาอธิษฐานสิ่งดีๆ แล้วแตะเทียนแต่ละเล่มเพื่อเป่า';

// ตำแหน่งเทียนแต่ละเล่ม: x คือเปอร์เซ็นต์ซ้าย-ขวา, lift คือความสูงที่ลอย (px)
const CANDLES = [
  { x: 16, lift: 46, color: '#F7C6CF' },
  { x: 33, lift: 12, color: '#BFE3F2' },
  { x: 50, lift: 56, color: '#FFE2A8' },
  { x: 67, lift: 20, color: '#CDEBC5' },
  { x: 84, lift: 50, color: '#E3C9F2' },
];
const CONFETTI_COLORS = ['#6E2131', '#C08437', '#FDB966', '#F7C6CF', '#9ED8C6', '#BFE3F2', '#FFD27A', '#D63A55'];

const stage = document.getElementById('cake-stage');
const candleBox = document.getElementById('candles');
const statusEl = document.getElementById('cake-status');
const blowBtn = document.getElementById('blow-btn');
const badge = document.getElementById('blown-badge');
const cakeSvg = document.getElementById('cake-svg');

/* ---------- สร้างเทียน ---------- */
const candleEls = CANDLES.map((c, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'bc';
  b.style.cssText = `left:${c.x}%; --lift:${c.lift}px; --delay:${(i * 0.45).toFixed(2)}s`;
  b.setAttribute('aria-label', `เทียนเล่มที่ ${i + 1} แตะเพื่อเป่า`);
  b.innerHTML = `
    <svg viewBox="0 0 34 92" class="bc-svg" aria-hidden="true">
      <g class="bc-fire">
        <circle class="bc-glow" cx="17" cy="20" r="22" fill="url(#cglow)"/>
        <path class="bc-flame" d="M17 3c6 8 9 13 9 18a9 9 0 0 1-18 0c0-5 3-10 9-18z" fill="#FFB02E"/>
        <path class="bc-flame-in" d="M17 12c3 4 4.500 7 4.500 9.500a4.500 4.500 0 0 1-9 0c0-2.500 1.500-5.500 4.500-9.500z" fill="#FFF3B0"/>
      </g>
      <g class="bc-smoke" fill="#B9AFAA"><circle cx="17" cy="30" r="3.500"/><circle cx="13" cy="30" r="2.500"/><circle cx="21" cy="30" r="2.500"/></g>
      <rect x="15.500" y="30" width="3" height="9" rx="1.500" fill="#5A3A2A"/>
      <rect x="9" y="38" width="16" height="52" rx="4" fill="${c.color}"/>
      <path d="M9 50h16M9 62h16M9 74h16" stroke="#FFFFFF" stroke-width="4" stroke-opacity=".55" stroke-dasharray="5 4"/>
      <rect x="11" y="38" width="3" height="52" rx="1.500" fill="#FFFFFF" opacity=".35"/>
    </svg>`;
  b.addEventListener('click', () => blow(i));
  candleBox.append(b);
  return b;
});

// ประกายระยิบรอบเค้ก
const sparkStar = '<svg viewBox="0 0 24 24"><path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.800-11.400-12-12C6.200 11.400 11.400 6.200 12 0z"/></svg>';
document.getElementById('sparks').innerHTML = Array.from({ length: 12 }, (_, i) => {
  const size = 8 + (i * 7) % 12;
  return `<span class="spark" style="left:${(i * 37 + 8) % 92}%; top:${(i * 53 + 6) % 80}%; width:${size}px; height:${size}px; animation-delay:${(i * 0.37).toFixed(2)}s">${sparkStar}</span>`;
}).join('');

/* ---------- สถานะ ---------- */
const lit = () => candleEls.filter(c => !c.classList.contains('out')).length;

function refresh() {
  const left = lit();
  stage.style.setProperty('--glow', left / CANDLES.length);
  stage.classList.toggle('all-out', left === 0);
  if (left === CANDLES.length) {
    statusEl.textContent = INVITE;
    blowBtn.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">air</span><span>เป่าเทียนทุกเล่ม</span>';
  } else if (left > 0) {
    statusEl.textContent = `เหลืออีก ${left} เล่ม แตะเป่าต่อได้เลย`;
    blowBtn.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">air</span><span>เป่าเทียนที่เหลือ</span>';
  } else {
    statusEl.textContent = WISH;
    blowBtn.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">local_fire_department</span><span>จุดเทียนอีกครั้ง</span>';
  }
}

/* ---------- เป่าเทียน ---------- */
function blow(i, quiet) {
  const el = candleEls[i];
  if (el.classList.contains('out')) return;
  el.classList.remove('relight');
  el.classList.add('out');
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + 24, 26, { power: 7, gravity: 0.16, angle: -Math.PI / 2, spread: Math.PI * 1.2 });
  pop(380 + i * 70);
  if (navigator.vibrate) navigator.vibrate(25);
  refresh();
  if (lit() === 0 && !quiet) finale();
}

function blowAll() {
  candleEls.forEach((el, i) => {
    if (!el.classList.contains('out')) setTimeout(() => blow(i), i * 160);
  });
}

function relight() {
  candleEls.forEach((el, i) => setTimeout(() => {
    el.classList.remove('out');
    el.classList.add('relight');
    pop(900 + i * 60, 0.05);
  }, i * 120));
  badge.hidden = true;
  setTimeout(refresh, CANDLES.length * 120 + 50);
}

blowBtn.addEventListener('click', () => (lit() === 0 ? relight() : blowAll()));

/* ---------- ฉากจบสุดอลังการ ---------- */
function finale() {
  badge.hidden = false;
  cakeSvg.classList.remove('cheer'); void cakeSvg.offsetWidth; cakeSvg.classList.add('cheer');
  const W = innerWidth, H = innerHeight;
  // ปืนกระดาษจากมุมล่างสองข้าง
  burst(0, H, 90, { power: 20, angle: -Math.PI / 3, spread: Math.PI / 4, gravity: 0.25 });
  burst(W, H, 90, { power: 20, angle: (-2 * Math.PI) / 3, spread: Math.PI / 4, gravity: 0.25 });
  // ฝนกระดาษจากด้านบน
  for (let k = 0; k < 4; k++) setTimeout(() => burst(Math.random() * W, -10, 40, { power: 4, angle: Math.PI / 2, spread: Math.PI / 2, gravity: 0.12 }), 300 + k * 350);
  // พลุดาว
  for (let k = 0; k < 7; k++) {
    setTimeout(() => {
      burst(W * (0.15 + Math.random() * 0.7), H * (0.12 + Math.random() * 0.35), 46, { power: 8, gravity: 0.1, shapes: ['star', 'circle'], life: 70 });
      pop(300 + Math.random() * 500, 0.04);
    }, 200 + k * 260);
  }
}

/* ---------- เสียงป๊อป ---------- */
let sfx = null;
function pop(freq, vol = 0.07) {
  try {
    sfx = sfx || new (window.AudioContext || window.webkitAudioContext)();
    const t = sfx.currentTime, o = sfx.createOscillator(), g = sfx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * 2, t);
    o.frequency.exponentialRampToValueAtTime(freq / 2, t + 0.12);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    o.connect(g).connect(sfx.destination);
    o.start(t); o.stop(t + 0.15);
  } catch (_) {}
}

/* ---------- กระดาษและพลุ ---------- */
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');
let parts = [], raf = null;

function burst(x, y, n, o = {}) {
  const { power = 8, angle = -Math.PI / 2, spread = Math.PI * 2, gravity = 0.2, shapes = ['rect', 'rect', 'star', 'circle'], life = 140 } = o;
  for (let i = 0; i < n; i++) {
    const a = angle + (Math.random() - 0.5) * spread;
    const v = power * (0.45 + Math.random() * 0.65);
    parts.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: gravity,
      rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
      w: 6 + Math.random() * 7, h: 9 + Math.random() * 7,
      color: CONFETTI_COLORS[(Math.random() * CONFETTI_COLORS.length) | 0],
      shape: shapes[(Math.random() * shapes.length) | 0], life: life + Math.random() * 40,
    });
  }
  if (!raf) { canvas.width = innerWidth; canvas.height = innerHeight; raf = requestAnimationFrame(tick); }
}

function drawStar(r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 ? r * 0.4 : r;
    const a = (i * Math.PI) / 4;
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
}

function tick() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  parts = parts.filter(p => p.life > 0 && p.y < canvas.height + 30);
  for (const p of parts) {
    p.vx *= 0.985; p.vy = p.vy * 0.985 + p.g;
    p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.globalAlpha = Math.min(1, p.life / 30);
    ctx.fillStyle = p.color;
    if (p.shape === 'rect') ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    else if (p.shape === 'circle') { ctx.beginPath(); ctx.arc(0, 0, p.w / 2.2, 0, 7); ctx.fill(); }
    else drawStar(p.w);
    ctx.restore();
  }
  if (parts.length) raf = requestAnimationFrame(tick);
  else { ctx.clearRect(0, 0, canvas.width, canvas.height); raf = null; }
}

// เปลี่ยนหน้าแล้วกลับมา ให้เทียนกลับมาติดใหม่
window.addEventListener('hashchange', () => {
  if (location.hash === '#cake' && lit() < CANDLES.length) relight();
});
refresh();
})();