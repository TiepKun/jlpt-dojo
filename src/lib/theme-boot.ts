export const THEME_KEY = 'jlpt-dojo:theme';

/** Chạy trước khi trang hiện ra để không nháy sai màu. */
export const THEME_BOOT = `try{var m=localStorage.getItem('${THEME_KEY}');if(m==='light'||m==='dark')document.documentElement.dataset.theme=m}catch(e){}`;
