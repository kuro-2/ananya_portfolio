import { useEffect } from "react";
import { ArrowLeft, ArrowRight, LayoutGrid } from "lucide-react";
import { chapters } from "../data/sections";
import { asset, srcSet } from "../lib/assets";
import { Link, navigate } from "../lib/router";

/** The end of every chapter: a big banner into the next one, plus back / all-work links. ← → keys also flip chapters. */
export function NextChapter({ current }: { current: string }) {
  const i = chapters.findIndex((c) => c.id === current);
  const prev = i > 0 ? chapters[i - 1] : undefined;
  const next = chapters[i + 1];
  const total = chapters.filter((c) => c.num).length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (document.querySelector(".lb, .menu")) return; // lightbox / menu own the arrow keys
      const t = e.target;
      if (t instanceof Element && t.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowRight" && next) navigate(next.path);
      else if (e.key === "ArrowLeft") navigate(prev ? prev.path : "/#contents");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const img = next?.preview ? asset(next.preview) : undefined;

  return (
    <nav className="next" aria-label="Chapter navigation">
      {next && (
        <Link to={next.path} className="next__band" style={{ background: next.color }} rel="next">
          <span className="next__text">
            <span className="next__pill">
              {next.num ? `NEXT CHAPTER · ${next.num} / 0${total}` : "UP NEXT"}
            </span>
            <span className="next__title">{next.label}</span>
            <span className="next__go">
              {next.num ? "View chapter" : "Say hello"} <ArrowRight aria-hidden="true" />
            </span>
          </span>
          {img && (
            <span className="next__art">
              <img src={img.sm ?? img.src} srcSet={srcSet(img)} sizes="(min-width: 900px) 34vw, 80vw" alt={next.previewAlt ?? ""} loading="lazy" decoding="async" />
            </span>
          )}
        </Link>
      )}
      <div className="next__row">
        {prev ? (
          <Link to={prev.path} className="next__small" rel="prev">
            <ArrowLeft aria-hidden="true" /> {prev.num ? `${prev.num} · ` : ""}{prev.label}
          </Link>
        ) : (
          <Link to="/#about" className="next__small">
            <ArrowLeft aria-hidden="true" /> About Me
          </Link>
        )}
        <Link to="/#contents" className="next__small next__all">
          <LayoutGrid aria-hidden="true" /> All work
        </Link>
      </div>
    </nav>
  );
}
