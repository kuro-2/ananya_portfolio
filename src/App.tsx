import { ComponentType, useCallback, useEffect, useLayoutEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import Lenis from "lenis";
import { BackToTop } from "./components/BackToTop";
import { Curtain } from "./components/Curtain";
import { NextChapter } from "./components/NextChapter";
import { LightboxProvider } from "./components/ImageLightbox";
import { Loader } from "./components/Loader";
import { Navigation } from "./components/Navigation";
import { ScrollProgress } from "./components/ScrollProgress";
import { chapters } from "./data/sections";
import { Link, navigate, scrollToId, scrollToY, takePendingScroll, usePath } from "./lib/router";
import { getLenis, setLenis } from "./lib/scroll";
import { About } from "./sections/About";
import { Contact } from "./sections/Contact";
import { Hero } from "./sections/Hero";
import { Logofolio } from "./sections/Logofolio";
import { Packaging } from "./sections/Packaging";
import { Posters } from "./sections/Posters";
import { PrintMedia } from "./sections/PrintMedia";
import { SocialMedia } from "./sections/SocialMedia";
import { TableOfContents } from "./sections/TableOfContents";
import { Typography } from "./sections/Typography";

const pages: Record<string, ComponentType> = {
  typography: Typography,
  logofolio: Logofolio,
  "social-media": SocialMedia,
  posters: Posters,
  "print-media": PrintMedia,
  packaging: Packaging,
  contact: Contact,
};

const SITE = "Ananya Singha — Design Portfolio 2026";

export default function App() {
  const [ready, setReady] = useState(false);
  const path = usePath();
  const chapter = chapters.find((c) => c.path === path);
  const Chapter = chapter ? pages[chapter.id] : undefined;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
    setLenis(lenis);
    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  // honour deep links such as /#about once the intro has finished; old /#posters links move to their own page
  useEffect(() => {
    if (!ready || !location.hash) return;
    const id = location.hash.slice(1);
    const moved = chapters.find((c) => c.id === id);
    if (path === "/" && moved) {
      history.replaceState(null, "", "/");
      navigate(moved.path);
      return;
    }
    setTimeout(() => scrollToId(id, true), 50);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // a typed / pasted /#posters while the site is already open
  useEffect(() => {
    const onHash = () => {
      const moved = chapters.find((c) => c.id === location.hash.slice(1));
      if (moved) {
        history.replaceState(null, "", location.pathname);
        navigate(moved.path);
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // put each newly shown page at the right place (top, an anchor, or where Back left it)
  useLayoutEffect(() => {
    const p = takePendingScroll();
    if (p && "id" in p) scrollToId(p.id, true);
    else if (p) scrollToY(p.y);
    document.title = chapter ? `${chapter.num ? `${chapter.num} · ` : ""}${chapter.label} — Ananya Singha` : SITE;
  }, [path, chapter]);

  const onLightbox = useCallback((open: boolean) => {
    const l = getLenis();
    if (!l) return;
    if (open) l.stop();
    else l.start();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <LightboxProvider onToggle={onLightbox}>
        <Loader onDone={() => setReady(true)} />
        <ScrollProgress />
        <a className="skip" href="#main">Skip to content</a>
        <Navigation path={path} />
        <main className="pages" id="main" key={path}>
          {path === "/" ? (
            <>
              <Hero ready={ready} />
              <About />
              <TableOfContents />
            </>
          ) : Chapter && chapter ? (
            <>
              <Chapter />
              {chapter.id !== "contact" && <NextChapter current={chapter.id} />}
            </>
          ) : (
            <NotFound />
          )}
        </main>
        <Curtain />
        <BackToTop />
      </LightboxProvider>
    </MotionConfig>
  );
}

function NotFound() {
  useEffect(() => {
    document.title = "Page not found — Ananya Singha";
  }, []);
  return (
    <section className="notfound" aria-label="Page not found">
      <span className="next__pill">404</span>
      <h1>This page wandered off.</h1>
      <Link to="/#contents" className="next__small next__all">See all work</Link>
    </section>
  );
}
