import { AnchorHTMLAttributes, MouseEvent, useSyncExternalStore } from "react";
import { getLenis } from "./scroll";

/**
 * Tiny client-side router. Each chapter has a real URL; page changes go through an
 * optional transition (the colour curtain) and remember scroll positions for Back.
 */

const normalize = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p) || "/";
const currentPath = () => normalize(location.pathname);

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

type PendingScroll = { y: number } | { id: string } | null;
let pending: PendingScroll = null;
let lastPath = typeof location === "undefined" ? "/" : currentPath();

if (typeof window !== "undefined") {
  history.scrollRestoration = "manual";
  window.addEventListener("popstate", () => {
    const p = currentPath();
    if (p === lastPath) return; // hash-only change on the same page: let the browser handle it
    lastPath = p;
    pending = { y: (history.state as { scroll?: number } | null)?.scroll ?? 0 };
    emit();
  });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function usePath() {
  return useSyncExternalStore(subscribe, currentPath);
}

/** Read (once) where the newly shown page should be scrolled to. */
export function takePendingScroll(): PendingScroll {
  const p = pending;
  pending = null;
  return p;
}

type Transition = (to: string, commit: () => void) => void;
let transition: Transition | null = null;
export const setTransition = (t: Transition | null) => (transition = t);

export function navigate(to: string) {
  const url = new URL(to, location.origin);
  const path = normalize(url.pathname);
  const hash = url.hash.slice(1);

  if (path === currentPath()) {
    if (hash) scrollToId(hash);
    else scrollToTop(true);
    history.replaceState(history.state, "", path + url.hash);
    return;
  }

  const commit = () => {
    history.replaceState({ ...(history.state ?? {}), scroll: window.scrollY }, "");
    history.pushState({ scroll: 0 }, "", path + url.hash);
    lastPath = path;
    pending = hash ? { id: hash } : { y: 0 };
    emit();
  };
  if (transition) transition(path + url.hash, commit);
  else commit();
}

export function scrollToTop(smooth = false) {
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(0, smooth ? { duration: 1.2 } : { immediate: true, force: true });
  else window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
}

export function scrollToId(id: string, immediate = false) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = getLenis();
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(el, immediate ? { immediate: true, force: true } : { duration: 1.4 });
  } else el.scrollIntoView({ behavior: immediate ? "auto" : "smooth", block: "start" });
}

export function scrollToY(y: number) {
  const lenis = getLenis();
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(y, { immediate: true, force: true });
  } else window.scrollTo(0, y);
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };

/** A real link (middle-click, copy link and new tab all work) that navigates in-app on a plain click. */
export function Link({ to, onClick, ...rest }: LinkProps) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  };
  return <a href={to} onClick={handle} {...rest} />;
}
