/** Đọc tiếng Nhật bằng giọng của trình duyệt. Bản chính thức sẽ phát file MP3. */
export function speakJa(lines: string[]) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  for (const t of lines) {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'ja-JP';
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }
}
