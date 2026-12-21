// ===== ตั้งค่าเพลง =====
// ใส่รหัสวิดีโอ YouTube เช่น ลิงก์ https://www.youtube.com/watch?v=dQw4w9WgXcQ  ->  'dQw4w9WgXcQ'
// ถ้าเว้นว่าง จะเล่นทำนอง Happy Birthday แบบเสียงโน้ตแทน
const YOUTUBE_ID = '5EvsXd_NG8g';
const START_SECOND = 1;  // เริ่มเล่นวินาทีที่เท่าไร
const VOLUME_NORMAL = 70; // ความดังปกติ (0-100)
const VOLUME_SOFT = 10;   // ความดังตอนเบาๆ คลอๆ เฉพาะช่วงที่กำลังเล่นวิดีโอในอัลบั้ม

// เพลงคลอตอนเล่นคลิปอวยพร (หน้าสุดท้าย): เพลงหลักจะหยุด แล้วเล่นเพลงนี้เบาๆ แทน
// พอคลิปหยุดหรือจบ เพลงนี้หยุด และเพลงหลักเล่นต่อ
const CLIP_YOUTUBE_ID = 'tm5Y0vtnx0w';
const CLIP_START = 1980;   // เริ่มที่วินาทีที่เท่าไร (1 นาที 30 วินาที = 90)
const CLIP_VOLUME = 12;  // ความดังเพลงคลอ (0-100)

const bgmButton = document.getElementById('bgm-toggle');
const bgmIcon = document.getElementById('bgm-icon');
let playing = false;
let soft = false;

function updateMusicButton() {
  bgmButton.setAttribute('aria-pressed', playing);
  bgmIcon.textContent = playing ? 'music_note' : 'music_off';
  bgmButton.classList.toggle('is-on', playing);
}

function currentVolume() { return soft ? VOLUME_SOFT : VOLUME_NORMAL; }

/* ---------- เพลงจาก YouTube ---------- */
let ytPlayer = null, ytReady = false;
let clipPlayer = null, clipReady = false;
let clipActive = false; // กำลังอยู่ในช่วงเล่นคลิปอวยพร
let clipFresh = true;   // true = เล่นเพลงคลอใหม่จากวินาทีเริ่มต้น

function makeHolder(id) {
  const holder = document.createElement('div');
  holder.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-10px;top:-10px';
  holder.innerHTML = `<div id="${id}"></div>`;
  document.body.append(holder);
}

function loadYouTube() {
  if (window.YT || document.getElementById('yt-player')) return;
  makeHolder('yt-player');
  if (CLIP_YOUTUBE_ID) makeHolder('yt-clip');

  window.onYouTubeIframeAPIReady = () => {
    ytPlayer = new YT.Player('yt-player', {
      videoId: YOUTUBE_ID,
      playerVars: { playsinline: 1, loop: 1, playlist: YOUTUBE_ID, start: START_SECOND },
      events: {
        onReady: () => { ytReady = true; ytPlayer.setVolume(currentVolume()); if (playing && !clipActive) ytPlayer.playVideo(); },
        onError: () => { stopMusic(); alert('เล่นเพลงจาก YouTube ไม่ได้ (ลิงก์อาจไม่อนุญาตให้ฝัง)'); },
      },
    });
    if (CLIP_YOUTUBE_ID) {
      clipPlayer = new YT.Player('yt-clip', {
        videoId: CLIP_YOUTUBE_ID,
        playerVars: { playsinline: 1, start: CLIP_START },
        events: {
          onReady: () => { clipReady = true; clipPlayer.setVolume(CLIP_VOLUME); if (clipActive && playing) playClip(); },
        },
      });
    }
  };
  const tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  document.head.append(tag);
}

function playClip() {
  if (!clipReady) return;
  clipPlayer.setVolume(CLIP_VOLUME);
  if (clipFresh) { clipPlayer.seekTo(CLIP_START, true); clipFresh = false; }
  clipPlayer.playVideo();
}

// เรียกจาก app.js เมื่อคลิปอวยพรเริ่มเล่น: เพลงหลักหยุด เพลงคลอเริ่ม
function clipMusicOn() {
  clipActive = true;
  if (!playing) return; // ผู้ใช้ปิดเพลงไว้ ก็เงียบทั้งหมด
  if (ytReady) ytPlayer.pauseVideo();
  playClip();
}

// เรียกเมื่อคลิปหยุดหรือจบ: เพลงคลอหยุด เพลงหลักเล่นต่อ (ถ้าคลิปจบ รอบหน้าเพลงคลอเริ่มใหม่)
function clipMusicOff(ended) {
  if (ended) clipFresh = true; // 'pause' มักมาก่อน 'ended' จึงต้องจำก่อนตรวจสถานะ
  if (!clipActive) return;
  clipActive = false;
  if (clipReady) clipPlayer.pauseVideo();
  if (playing && ytReady) { ytPlayer.setVolume(currentVolume()); ytPlayer.playVideo(); }
}

/* ---------- ทำนองโน้ต (สำรอง) ---------- */
const notes = [
  [261.63, .35], [261.63, .25], [293.66, .55], [261.63, .55], [349.23, .55], [329.63, 1],
  [261.63, .35], [261.63, .25], [293.66, .55], [261.63, .55], [392, .55], [349.23, 1],
  [261.63, .35], [261.63, .25], [523.25, .55], [440, .55], [349.23, .55], [329.63, .55], [293.66, .9],
  [466.16, .35], [466.16, .25], [440, .55], [349.23, .55], [392, .55], [349.23, 1.15],
  [0, 1]
];
let audio = null, master = null, timer = null;

function playNote(n) {
  const [freq, duration] = notes[n % notes.length];
  if (freq) {
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.92);
    osc.connect(gain).connect(master);
    osc.start(now);
    osc.stop(now + duration);
  }
  timer = setTimeout(() => playNote(n + 1), duration * 1000);
}

/* ---------- ควบคุม ---------- */
// เรียกเมื่อเปลี่ยนหน้าหรือวิดีโอเริ่ม/หยุด เพื่อปรับความดังเพลง
function setSoft(value) {
  soft = value;
  if (ytReady) ytPlayer.setVolume(currentVolume());
  if (master) master.gain.value = currentVolume() / VOLUME_NORMAL;
}

function stopMusic() {
  playing = false;
  if (ytReady) ytPlayer.pauseVideo();
  if (clipReady) clipPlayer.pauseVideo();
  clearTimeout(timer);
  if (audio) { audio.close(); audio = null; master = null; }
  updateMusicButton();
}

function startMusic() {
  playing = true;
  updateMusicButton();
  if (YOUTUBE_ID) {
    if (!ytPlayer) loadYouTube();
    else if (clipActive) playClip(); // กดเปิดเพลงระหว่างดูคลิปอวยพร ให้เล่นเพลงคลอ
    else if (ytReady) { ytPlayer.setVolume(currentVolume()); ytPlayer.playVideo(); }
  } else {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audio = new AudioContextClass();
    master = audio.createGain();
    master.gain.value = currentVolume() / VOLUME_NORMAL;
    master.connect(audio.destination);
    playNote(0);
  }
}

bgmButton.addEventListener('click', () => (playing ? stopMusic() : startMusic()));