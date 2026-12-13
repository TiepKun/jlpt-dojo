import type {Vocab} from './types';

/** Bộ 2500 từ N2: dữ liệu ở public/data/n2-2500, chỉ tải khi cần (scripts/build-n2-2500.mjs). */
export type N2bSection = {id: string; name: string; ja: string; image?: string; ids: string[]; main: number};
export type N2bIndex = {total: number; chapters: {id: string; name: string; ja: string; sections: N2bSection[]}[]};
/** [id, từ, cách đọc, nghĩa, Hán Việt, mã bài] */
export type N2bHit = [string, string, string, string, string, string];

/** Bộ từ theo sách của từng cấp: N2 2500 (build-n2-2500.mjs), N3 2000 và N1 3000 (build-book-vocab.mjs). */
export const BOOK_SETS = {
  N3: {dir: 'n3-2000', title: '2000 từ vựng N3', label: '2000 từ theo bài'},
  N2: {dir: 'n2-2500', title: '2500 từ vựng N2', label: '2500 từ theo bài'},
  N1: {dir: 'n1-3000', title: '3000 từ vựng N1', label: '3000 từ theo bài'},
} as const;
export type BookLevel = keyof typeof BOOK_SETS;

const cache = new Map<string, Promise<unknown>>();
function load<T>(file: string): Promise<T> {
  let p = cache.get(file);
  if (!p) {
    p = fetch('/data/' + file).then(r => {
      if (!r.ok) throw new Error(`${file}: ${r.status}`);
      return r.json();
    });
    p.catch(() => cache.delete(file));
    cache.set(file, p);
  }
  return p as Promise<T>;
}

const dir = (lv: BookLevel) => BOOK_SETS[lv].dir + '/';
export const loadN2bIndex = (lv: BookLevel = 'N2') => load<N2bIndex>(dir(lv) + 'index.json');
export const loadN2bSection = (id: string, lv: BookLevel = 'N2') => load<Vocab[]>(dir(lv) + `${id}.json`);
export const loadN2bSearch = (lv: BookLevel = 'N2') => load<N2bHit[]>(dir(lv) + 'search.json');
