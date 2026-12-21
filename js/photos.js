// แก้ชื่อไฟล์และคำบรรยายได้ที่นี่
const allItems = [
  { file: 'images/photo1.jpg',   title: 'รอยยิ้มของคุณกานต์ชนา' },
  { file: 'videos/video2.mp4', title: 'คลิปจากลูกสาว', hint: 'ใส่คลิปจากลูกสาว' },
  { file: 'images/photo2.jpg',   title: 'วันพิเศษกับลูกๆ' },
  { file: 'videos/video3.mp4', title: 'คลิปจากลูกสาว', hint: 'ใส่คลิปจากลูกสาว' },
  { file: 'images/photo3.png',   title: 'ทริปเที่ยวด้วยกัน' },
  { file: 'videos/video5.mp4',      title: 'คลิปจากลูกชาย', hint: 'ใส่คลิปจากลูกชาย' },
  { file: 'videos/video4.mp4', title: 'คลิปจากลูกสาว', hint: 'ใส่คลิปจากลูกสาว' },
  { file: 'images/photo4.png',   title: 'มื้ออาหารแสนอร่อย' },
  { file: 'videos/video6.mp4',      title: 'คลิปจากลูกชาย', hint: 'ใส่คลิปจากลูกชาย' },
  { file: 'images/photo5.png',   title: 'มื้ออาหารแสนอร่อย' },
  { file: 'videos/video1.mp4',   title: 'คลิปอวยพรจากครอบครัว', hint: 'ใส่คลิปวิดีโอรวมครอบครัว' },
];

// รายการที่ใช้จริง = เฉพาะไฟล์ที่มีอยู่และเปิดได้ (ไฟล์ที่ไม่มีจะถูกข้าม ไม่โชว์กรอบว่าง)
let items = [], total = 0, stepDeg = 0, radius = 0, ready = false;
// รัศมีวงล้อ: คำนวณจากจำนวนการ์ด ให้การ์ดข้างเคียงมีช่องว่าง ไม่เกยกัน (ปรับตัวคูณ 1.2 ให้ห่างมากขึ้นหรือน้อยลงได้)
const CARD_WIDTH = 240;
const ring = document.getElementById('ring');
const stage = document.getElementById('stage');
const dotsWrap = document.getElementById('dots');
let step = 0;

const activeIndex = () => ((step % total) + total) % total;

// สร้างการ์ดและจุดบอกตำแหน่ง
function buildCard(item, i) {
  const isVideo = item.file.endsWith('.mp4');
  const card = document.createElement('article');
  card.className = 'card panel';
  card.style.transform = `rotateY(${i * stepDeg}deg) translateZ(${radius}px)`;
  card.innerHTML = `
    <div class="media frame">
      <span class="material-symbols-outlined icon-lg icon-primary">${isVideo ? 'play_circle' : 'photo_camera'}</span>
      <span>${item.hint || 'เพิ่มรูปภาพ'}</span>
      <span class="tag">${isVideo ? 'วิดีโอ' : 'รูปภาพ'}</span>
    </div>
    <div class="caption">${item.title}</div>`;

  const box = card.querySelector('.media');
  const media = document.createElement(isVideo ? 'video' : 'img');
  media.className = 'cover';
  media.draggable = false;

  if (isVideo) {
    media.muted = true;       // ไม่มีเสียงในคลิป ให้ได้ยินแต่เพลงปกติ
    media.loop = true;        // เล่นวน
    media.playsInline = true;
    media.preload = 'auto';
    media.disablePictureInPicture = true;
  } else {
    media.alt = item.title;
  }

  // ถ้ายังไม่มีไฟล์ จะแสดงกรอบว่างแทน
  media.addEventListener('error', () => media.remove());
  media.src = isVideo ? item.file + '#t=0.1' : item.file;
  box.append(media);

  card.addEventListener('click', () => {
    if (swiped) return;
    if (i !== activeIndex()) goTo(i);
  });
  ring.append(card);

  const dot = document.createElement('button');
  dot.type = 'button';
  dot.setAttribute('aria-label', item.title);
  dot.addEventListener('click', () => goTo(i));
  dotsWrap.append(dot);
}

function render(angle = step * stepDeg) {
  if (!ready) return;
  ring.style.transform = `translateZ(-${radius}px) rotateY(${-angle}deg)`;
  const active = activeIndex();
  [...ring.children].forEach((card, i) => {
    const diff = Math.min(Math.abs(i - active), total - Math.abs(i - active));
    card.style.opacity = diff <= 1 ? '1' : '0';
    card.style.pointerEvents = diff <= 1 ? 'auto' : 'none';
  });
  [...dotsWrap.children].forEach((dot, i) => {
    dot.className = i === active ? 'dot active' : 'dot';
    dot.setAttribute('aria-current', i === active);
  });
  syncVideos();
}

// คลิปที่อยู่ตรงกลางและข้างเคียงเล่นวนอัตโนมัติ (ไม่มีเสียง) ส่วนที่ไกลออกไปหรืออยู่คนละหน้าจะหยุด
function syncVideos() {
  const onPage = window.currentScreen === 'photos';
  const active = activeIndex();
  [...ring.children].forEach((card, i) => {
    const v = card.querySelector('video');
    if (!v) return;
    const diff = Math.min(Math.abs(i - active), total - Math.abs(i - active));
    if (onPage && diff <= 1) { if (v.paused) v.play().catch(() => {}); }
    else if (!v.paused) v.pause();
  });
}
window.addEventListener('hashchange', syncVideos);

function rotateBy(delta) { if (ready) { step += delta; render(); } }

function goTo(index) {
  let diff = index - activeIndex();
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  rotateBy(diff);
}

document.getElementById('prev-btn').addEventListener('click', () => rotateBy(-1));
document.getElementById('next-btn').addEventListener('click', () => rotateBy(1));

// ปัดเพื่อหมุน
let dragging = false, swiped = false, startX = 0, deltaX = 0;

stage.addEventListener('pointerdown', (e) => {
  dragging = true;
  swiped = false;
  startX = e.clientX;
  deltaX = 0;
  ring.classList.add('is-dragging');
});

window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  deltaX = e.clientX - startX;
  if (Math.abs(deltaX) > 8) swiped = true; // กันไม่ให้การปัดนับเป็นการแตะ
  render(step * stepDeg - (deltaX / 240) * stepDeg);
});

function endDrag() {
  if (!dragging) return;
  dragging = false;
  ring.classList.remove('is-dragging');
  if (deltaX <= -36) rotateBy(1);
  else if (deltaX >= 36) rotateBy(-1);
  else render();
}
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);

// ตรวจว่าไฟล์เปิดได้จริงก่อนสร้างการ์ด
function probe(item) {
  return new Promise((resolve) => {
    const isVideo = item.file.endsWith('.mp4');
    const el = document.createElement(isVideo ? 'video' : 'img');
    const done = (ok) => { el.removeAttribute('src'); resolve(ok ? item : null); };
    if (isVideo) {
      el.preload = 'metadata';
      el.muted = true;
      el.onloadedmetadata = () => done(el.videoWidth > 0); // มีแต่เสียง/ถอดรหัสภาพไม่ได้ = ข้าม
      el.onerror = () => done(false);
    } else {
      el.onload = () => done(true);
      el.onerror = () => done(false);
    }
    setTimeout(() => resolve(item), 8000); // เน็ตช้ามาก: เก็บไว้ก่อน
    el.src = item.file;
  });
}

async function init() {
  items = (await Promise.all(allItems.map(probe))).filter(Boolean);
  total = items.length;
  if (!total) {
    stage.innerHTML = '<p class="subtitle" style="text-align:center;padding:0 24px">ยังไม่มีรูปหรือวิดีโอในอัลบั้ม วางไฟล์ในโฟลเดอร์ images และ videos</p>';
    return;
  }
  stepDeg = 360 / total;
  radius = Math.round((CARD_WIDTH / 2) / Math.tan(Math.PI / Math.max(total, 3)) * 1.2);
  items.forEach(buildCard);
  ready = true;
  render();
}
init();