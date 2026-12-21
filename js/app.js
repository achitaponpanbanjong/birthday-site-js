// สลับหน้าด้วย #welcome, #photos, #cake, #wishes โดยเพลงไม่หยุด
const screens = [...document.querySelectorAll('.screen')];
const intro = document.getElementById('intro');
const playingVideos = new Set(); // วิดีโอที่กำลังเล่นอยู่

function show() {
  const id = screens.some(s => s.id === location.hash.slice(1)) ? location.hash.slice(1) : 'welcome';
  screens.forEach(s => { s.hidden = s.id !== id; });
  document.querySelectorAll('video').forEach(v => v.pause());
  window.scrollTo(0, 0);
  setSoft(playingVideos.size > 0);
  window.currentScreen = id;
}
window.addEventListener('hashchange', show);

// คลิปอวยพรหน้าสุดท้าย (#video): เพลงหลักหยุด เปิดเพลงคลอเบาๆ แทน
// วิดีโออื่น (ในอัลบั้ม): ลดเสียงเพลงหลักลงเบาๆ คลอๆ
// พอวิดีโอหยุดหรือจบ ทุกอย่างกลับมาเป็นเพลงหลักปกติ
const isWishClip = (el) => el.id === 'video' && CLIP_YOUTUBE_ID && YOUTUBE_ID;

document.addEventListener('play', (e) => {
  if (e.target.tagName !== 'VIDEO') return;
  if (isWishClip(e.target)) { clipMusicOn(); return; }
  if (e.target.muted) return; // คลิปไม่มีเสียง (ในอัลบั้ม) ไม่ต้องลดเสียงเพลง
  playingVideos.add(e.target);
  setSoft(true);
}, true);
['pause', 'ended'].forEach(type => document.addEventListener(type, (e) => {
  if (e.target.tagName !== 'VIDEO') return;
  if (isWishClip(e.target)) { clipMusicOff(type === 'ended'); return; }
  playingVideos.delete(e.target);
  setSoft(playingVideos.size > 0);
}, true));

// หน้าปก: แตะแล้วเริ่มเพลงทันที
document.getElementById('intro-btn').addEventListener('click', () => {
  if (!playing) startMusic(); // ถ้ากดปุ่มเพลงไปก่อนแล้ว จะไม่เริ่มซ้ำ
  intro.hidden = true;
});

if (YOUTUBE_ID) loadYouTube(); // เตรียมเพลงไว้ล่วงหน้า จะได้เริ่มเร็วเมื่อแตะ
show();