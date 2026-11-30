// Per-tab half of the pre-launch gate. The access cookie is shared by every tab, so each tab also keeps its own
// unlock in sessionStorage, which a new tab starts without: opening the site in a new tab asks for the password
// again. Client safe — no password here (that stays in lib/site-access).

export const COMING_SOON_PATH = "/coming-soon";
const TAB_ACCESS_KEY = "birelle_tab_access";

// Where a locked tab goes: the password page, with the current page as ?next= (as the proxy does)
const gatePath = () => {
  const { pathname, search } = window.location;
  return pathname === "/" ? COMING_SOON_PATH : `${COMING_SOON_PATH}?next=${encodeURIComponent(pathname + search)}`;
};

const tabExpiry = () => {
  try {
    return Number(window.sessionStorage.getItem(TAB_ACCESS_KEY)) || 0;
  } catch {
    // Storage blocked: fall back to the cookie alone rather than lock the visitor out
    return Infinity;
  }
};

export const unlockTab = (maxAgeSeconds: number) => {
  try {
    window.sessionStorage.setItem(TAB_ACCESS_KEY, String(Date.now() + maxAgeSeconds * 1000));
  } catch {}
};

// Sends the tab back to the password page once its hour is up. Returns the time left in ms (0 when locked).
export const checkTabAccess = () => {
  if (window.location.pathname === COMING_SOON_PATH) return Infinity;
  const left = tabExpiry() - Date.now();
  if (left > 0) return left;
  window.location.replace(gatePath());
  return 0;
};

// Runs in <head> before the first paint, so a new tab never flashes the site before the password page.
// Same check as checkTabAccess, inlined since it can't import.
export const TAB_ACCESS_SCRIPT = `(function(){try{var p=location.pathname;if(p===${JSON.stringify(COMING_SOON_PATH)})return;var e=Number(sessionStorage.getItem(${JSON.stringify(TAB_ACCESS_KEY)}))||0;if(e>Date.now())return;document.documentElement.style.visibility="hidden";location.replace(${JSON.stringify(COMING_SOON_PATH)}+(p==="/"?"":"?next="+encodeURIComponent(p+location.search)))}catch(_){}})();`;
