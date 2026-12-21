(() => {
  const video = document.getElementById('video');
  const frame = document.getElementById('video-frame');
  const cover = document.getElementById('video-cover');
  const meta = document.getElementById('video-meta');

  // โหลดเฟรมแรกเป็นภาพปก ปรับกรอบตามสัดส่วนคลิปจริง (แนวตั้งหรือแนวนอน) และแสดงความยาว
  video.addEventListener('loadedmetadata', () => {
    if (video.videoWidth) {
      const ratio = video.videoWidth / video.videoHeight;
      frame.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
      frame.style.width = `min(100%, ${Math.round(60 * ratio)}vh)`; // ไม่ให้คลิปแนวตั้งสูงเกินจอ
    }
    const sec = Math.round(video.duration);
    meta.textContent = `คลิปอวยพร • ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  });

  cover.addEventListener('click', () => {
    video.controls = true;
    cover.hidden = true;
    video.play().catch(showMissing);
  });

  // คลิปจบหรือหยุด: ถ้าจบให้กลับมาแสดงปุ่มเล่นซ้ำ
  video.addEventListener('ended', () => {
    video.controls = false;
    video.currentTime = 0;
    cover.hidden = false;
  });

  function showMissing() {
    if (!video.error) return;
    cover.hidden = false;
    meta.textContent = 'ยังไม่มีไฟล์วิดีโอ หรือเปิดไฟล์นี้ไม่ได้ (ลองแปลงเป็น .mp4)';
  }
  video.addEventListener('error', showMissing);
})();