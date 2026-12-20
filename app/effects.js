"use client";
import { useEffect, useRef } from "react";

export function Gyroscope() {
  const ref = useRef(null);
  useEffect(() => {
    const cursor = ref.current;
    const enabled = matchMedia(
      "(pointer:fine) and (hover:hover) and (prefers-reduced-motion:no-preference)",
    );
    function hide() {
      cursor.hidden = true;
    }
    function move(e) {
      if (!enabled.matches || e.pointerType !== "mouse") return hide();
      cursor.hidden = false;
      cursor.style.transform =
        "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
      cursor.classList.toggle("focus", !!e.target.closest("button,a,canvas"));
      cursor.style.setProperty(
        "--tilt",
        Math.max(-36, Math.min(36, e.movementX * 2)) + "deg",
      );
    }
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
    };
  }, []);
  return (
    <div ref={ref} hidden className="gyro" aria-hidden>
      <i />
      <i />
      <i />
    </div>
  );
}

const glyphs = "01.:+*#~/<>   ";
function column(n) {
  let seed = 17 + n;
  return Array.from({ length: 42 }, () => {
    seed = (seed * 16807) % 2147483647;
    return glyphs[seed % glyphs.length];
  }).join("\n");
}
export function AsciiStream() {
  return (
    <div className="ascii" aria-hidden>
      {Array.from({ length: 84 }, (_, i) => (
        <div
          key={i}
          style={{
            animationDuration: 15 + ((i * 13) % 27) + "s",
            animationDelay: -i * 7.31 + "s",
          }}
        >
          {column(i)}
        </div>
      ))}
    </div>
  );
}
