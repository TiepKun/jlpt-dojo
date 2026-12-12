import type {Vocab} from './types';

/** Bộ 2500 từ N2: dữ liệu ở public/data/n2-2500, chỉ tải khi cần (scripts/build-n2-2500.mjs). */
export type N2bSection = {id: string; name: string; ja: string; image?: string; ids: string[]; main: number};
export type N2bIndex = {total: number; chapters: {id: string; name: string; ja: string; sections: N2bSection[]}[]};
/** [id, từ, cách đọc, nghĩa, Hán Việt, mã bài] */
export type N2bHit = [string, string, string, string, string, string];

const BASE = '/data/n2-2500/';
const cache = new Map<string, Promise<unknown>>();
function load<T>(file: string): Promise<T> {
  let p = cache.get(file);
  if (!p) {
    p = fetch(BASE + file).then(r => {
      if (!r.ok) throw new Error(`${file}: ${r.status}`);
      return r.json();
    });
    p.catch(() => cache.delete(file));
    cache.set(file, p);
  }
  return p as Promise<T>;
}

export const loadN2bIndex = () => load<N2bIndex>('index.json');
export const loadN2bSection = (id: string) => load<Vocab[]>(`${id}.json`);
export const loadN2bSearch = () => load<N2bHit[]>('search.json');
