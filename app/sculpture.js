import { useRef, useEffect, useState } from "react";

export default function Sculpture() {
  const ref = useRef(null);
  const motion = useRef(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const canvas = ref.current,
      gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!gl) return;
    let orbit,
      cancelled = false;
    import("./chrome")
      .then(({ createOrbit }) => {
        if (cancelled) return;
        orbit = createOrbit(canvas, gl);
        draw();
        setReady(true);
        resume();
      })
      .catch(() => setReady(false));
    let phase = 1.32,
      tilt = -0.42,
      last = 0,
      frame,
      visible = false,
      drag = null;
    motion.current = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    function draw() {
      orbit?.draw(phase, tilt);
    }
    function tick(now) {
      if (!orbit || !visible || !motion.current || drag) return;
      if (now - last > 40) {
        phase += Math.min(60, now - last) * 0.00014;
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    function resume() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      resume();
    });
    observer.observe(canvas);
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, start: tilt, phase };
    };
    canvas.onpointermove = (e) => {
      if (!drag) return;
      const delta = (e.clientX - drag.x) / canvas.clientWidth;
      tilt = drag.start + delta * 1.2;
      phase = drag.phase + delta * 5;
      draw();
    };
    canvas.onlostpointercapture = () => {
      drag = null;
      resume();
    };
    canvas.onkeydown = (e) => {
      if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        const d = e.key === "ArrowRight" ? 1 : -1;
        phase += 0.25 * d;
        tilt += 0.08 * d;
        draw();
      }
    };
    canvas.addEventListener("motionchange", resume);
    draw();
    return () => {
      cancelled = true;
      orbit?.dispose();
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener("motionchange", resume);
    };
  }, []);
  return (
    <div className="scene">
      <canvas
        width="960"
        height="960"
        ref={ref}
        className={ready ? "live" : "poster"}
        tabIndex={ready ? 0 : -1}
        aria-label="Chrome orbit. Drag or use the arrow keys to tilt its orbit."
      />
      {ready && null}
    </div>
  );
}
