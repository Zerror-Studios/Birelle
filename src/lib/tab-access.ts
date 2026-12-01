// Per-tab half of the pre-launch gate. The access cookie is shared by every tab, so each tab also keeps its own
// unlock in sessionStorage, which a new tab starts without: opening the site in a new tab asks for the password
// again. Client safe — no password here (that stays in lib/site-access).
//
// The gate is the home hero (PRD-055): a locked tab on any other page goes to "/" (with that page as ?next=); on
// "/" itself the hero shows the password card. "Locked" is one attribute on <html>, set before the first paint for
// a locked tab and by the hero when the server rendered it locked; CSS hides everything but the hero while it's on.

export const GATE_PATH = "/";
const TAB_ACCESS_KEY = "birelle_tab_access";
const LOCKED_ATTR = "data-site-locked";

// Where a locked tab goes: the home hero, with the current page as ?next= (as the proxy does)
const gatePath = () => {
  const { pathname, search } = window.location;
  return pathname === GATE_PATH ? GATE_PATH : `${GATE_PATH}?next=${encodeURIComponent(pathname + search)}`;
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

// The locked state, as a tiny store over the <html> attribute (useSiteLocked in hooks/useSiteLocked)
const listeners = new Set<() => void>();

export const isSiteLocked = () => typeof document !== "undefined" && document.documentElement.hasAttribute(LOCKED_ATTR);

export const setSiteLocked = (locked: boolean) => {
  if (locked === isSiteLocked()) return;
  document.documentElement.toggleAttribute(LOCKED_ATTR, locked);
  listeners.forEach((listener) => listener());
};

export const subscribeSiteLocked = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

// Locks this tab once its hour is up. Returns the time left in ms (0 when locked, Infinity while the hero is
// already asking). Elsewhere it leaves for the hero; on the hero it reloads, so the server renders it locked
// again (the cookie runs out with the tab) — never while the card is showing, or a locked tab would loop.
export const checkTabAccess = () => {
  if (isSiteLocked()) return Infinity;
  const left = tabExpiry() - Date.now();
  if (left > 0) return left;
  window.location.replace(gatePath());
  return 0;
};

// Runs in <head> before the first paint. A locked tab on the home page marks <html> locked (the hero shows the
// card, nothing else paints); on any other page it goes to the hero without flashing the page first.
// Same check as checkTabAccess, inlined since it can't import.
export const TAB_ACCESS_SCRIPT = `(function(){try{var e=Number(sessionStorage.getItem(${JSON.stringify(TAB_ACCESS_KEY)}))||0;if(e>Date.now())return;var p=location.pathname,d=document.documentElement;if(p===${JSON.stringify(GATE_PATH)}){d.setAttribute(${JSON.stringify(LOCKED_ATTR)},"");return}d.style.visibility="hidden";location.replace(${JSON.stringify(GATE_PATH)}+"?next="+encodeURIComponent(p+location.search))}catch(_){}})();`;
