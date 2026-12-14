import { useEffect, useState } from "react";
import { motion, useAnimate } from "motion/react";
import { NavSection, sectionForUrl } from "../data/sections";
import { setTransition } from "../lib/router";
import { Sparkle } from "./Decor";

const ease = [0.76, 0, 0.24, 1] as const;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const isLight = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 200;
};

/** Page transition: a panel in the destination chapter's colour wipes over, titles it, and lifts away. */
export function Curtain() {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const [info, setInfo] = useState<NavSection | null>(null);

  useEffect(() => {
    let busy = false;
    setTransition(async (to, commit) => {
      if (busy || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !scope.current) {
        commit();
        return;
      }
      busy = true;
      setInfo(sectionForUrl(to) ?? null);
      await animate(scope.current, { y: ["100%", "0%"] }, { duration: 0.6, ease });
      commit();
      await wait(320);
      await animate(scope.current, { y: "-100%" }, { duration: 0.65, ease });
      setInfo(null);
      busy = false;
    });
    return () => {
      setTransition(null);
    };
  }, [animate, scope]);

  const dark = info ? !isLight(info.color) : true;
  return (
    <motion.div
      ref={scope}
      className={`curtain ${dark ? "" : "curtain--light"}`}
      initial={{ y: "100%" }}
      style={{ background: info?.color, visibility: info ? "visible" : "hidden" }}
      aria-hidden="true"
    >
      {info && (
        <div className="curtain__inner">
          <motion.span className="curtain__pill" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.4 }}>
            {info.num ? `CHAPTER ${info.num}` : "★ ANANYA SINGHA"}
          </motion.span>
          <motion.span className="curtain__title" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.36, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            {info.label}
          </motion.span>
          <Sparkle className="curtain__spark" />
        </div>
      )}
    </motion.div>
  );
}
