export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "care4me-theme";

// Runs in <head> before first paint so the stored/system theme applies without a flash.
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="dark"}})();`;
