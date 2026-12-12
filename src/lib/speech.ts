'use client';

import {useCallback, useEffect, useId, useRef, useState} from 'react';

const hasTts = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Chỉ một trình phát chạy tại một thời điểm: trình phát mới báo cho trình cũ dừng. */
let owner: string | null = null;
const listeners = new Set<(id: string | null) => void>();
function claim(id: string | null) {
  owner = id;
  listeners.forEach(f => f(id));
}

/** Đọc nhanh vài câu (phát âm từ, ví dụ). Dừng mọi trình phát đang chạy. */
export function speakJa(lines: string[], rate = 0.95) {
  if (!hasTts()) return;
  claim(null);
  window.speechSynthesis.cancel();
  for (const t of lines) {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'ja-JP';
    u.rate = rate;
    window.speechSynthesis.speak(u);
  }
}

export type PlayerState = 'idle' | 'playing' | 'paused';

/**
 * Trình phát hội thoại theo từng câu: phát, tạm dừng / tiếp tục, dừng hẳn.
 * Phát từng câu một để biết đang ở câu nào và để tạm dừng ổn định trên mọi trình duyệt.
 */
export function useSpeechPlayer(lines: string[], rate = 1) {
  const id = useId();
  const [state, setState] = useState<PlayerState>('idle');
  const [index, setIndex] = useState(0);
  const [supported, setSupported] = useState(true);
  useEffect(() => setSupported(hasTts()), []);
  const run = useRef(0); // đổi số này để bỏ các callback của lượt phát cũ
  const pos = useRef(0);
  const rateRef = useRef(rate);
  rateRef.current = rate;
  const linesRef = useRef(lines);
  linesRef.current = lines;

  const speakFrom = useCallback((i: number) => {
    const my = ++run.current;
    window.speechSynthesis.cancel();
    const next = (k: number) => {
      if (my !== run.current) return;
      if (k >= linesRef.current.length) {
        pos.current = 0;
        setIndex(0);
        setState('idle');
        claim(null);
        return;
      }
      pos.current = k;
      setIndex(k);
      const u = new SpeechSynthesisUtterance(linesRef.current[k]);
      u.lang = 'ja-JP';
      u.rate = rateRef.current;
      u.onend = () => next(k + 1);
      u.onerror = e => {
        if (e.error !== 'interrupted' && e.error !== 'canceled') next(k + 1);
      };
      window.speechSynthesis.speak(u);
    };
    next(i);
  }, []);

  const stop = useCallback(() => {
    run.current++;
    if (hasTts() && owner === id) {
      window.speechSynthesis.cancel();
      claim(null);
    }
    pos.current = 0;
    setIndex(0);
    setState('idle');
  }, [id]);

  const play = useCallback(() => {
    if (!hasTts()) return;
    claim(id);
    setState('playing');
    speakFrom(state === 'paused' ? pos.current : 0);
  }, [id, speakFrom, state]);

  // Tạm dừng: hủy câu đang đọc, nhớ vị trí; "Tiếp tục" đọc lại từ đầu câu đó.
  const pause = useCallback(() => {
    run.current++;
    if (hasTts()) window.speechSynthesis.cancel();
    setState('paused');
  }, []);

  const seek = useCallback(
    (i: number) => {
      pos.current = Math.max(0, Math.min(i, linesRef.current.length - 1));
      setIndex(pos.current);
      if (state === 'playing') speakFrom(pos.current);
      else setState(s => (s === 'idle' ? 'paused' : s));
    },
    [speakFrom, state],
  );

  useEffect(() => {
    const f = (who: string | null) => {
      if (who !== id) {
        run.current++;
        setState(s => (s === 'playing' ? 'paused' : s));
      }
    };
    listeners.add(f);
    return () => {
      listeners.delete(f);
      run.current++;
      if (owner === id && hasTts()) {
        window.speechSynthesis.cancel();
        owner = null;
      }
    };
  }, [id]);

  return {state, index, total: lines.length, play, pause, stop, seek, supported};
}
