"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Maximize2, X } from "lucide-react";
export default function Gallery({ files }) {
  const [position, setIndex] = useState(0),
    [paused, setPaused] = useState(true),
    [open, setOpen] = useState(false);
  const dialog = useRef(null),
    start = useRef(null);
  const count = files.length;
  const index = ((position % count) + count) % count;
  const url = (f) => "/certificates/" + encodeURIComponent(f);
  const titles = {
    "4SO22CS021_Certificate.pdf": "Certificate of Completion",
    "Certificate GenAI academy.pdf": "Generative AI Academy Certificate",
    "Salesforce developer.jpg":
      "Salesforce Developer with Agentblazer Champion Program",
    "Screenshot 2026-12-20 170305.png":
      "Foundational C# with Microsoft Developer Certification",
    "VcgCNi-rust-VQz9c3 (1).pdf": "Rust Programming Certificate",
  };
  const title = (f) =>
    titles[f] || f.replace(/\.[^.]+$/, "").replaceAll("_", " ");
  const file = files[index];
  const pdf = (f) => /\.pdf$/i.test(f);
  useEffect(
    () => setPaused(matchMedia("(prefers-reduced-motion: reduce)").matches),
    [],
  );
  useEffect(() => {
    if (paused || open || count < 2) return;
    const timer = setTimeout(() => setIndex((i) => i + 1), 5500);
    return () => clearTimeout(timer);
  }, [paused, open, count, position]);
  function select(i) {
    setIndex(i);
  }
  return (
    <>
      <div className="controls">
        <small>
          {index + 1} / {count}
        </small>
        {count > 1 && (
          <>
            <button
              aria-label="Previous certificate"
              onClick={() => select(position - 1)}
            >
              <ArrowLeft />
            </button>
            <button
              aria-label="Next certificate"
              onClick={() => select(position + 1)}
            >
              <ArrowRight />
            </button>
          </>
        )}
      </div>
      <div
        className="carousel"
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = start.current - e.changedTouches[0].clientX;
          if (Math.abs(dx) > 50) select(position + (dx > 0 ? -1 : 1));
        }}
      >
        {(count === 1 ? [0] : [-2, -1, 0, 1, 2]).map((offset) => {
          const f = files[(index + offset + count) % count];
          return (
            <button
              key={position + offset}
              className={offset === 0 ? "slide" : "neighbor"}
              style={{ "--offset": offset }}
              aria-label={
                offset === 0 ? "Enlarge " + title(f) : "Select " + title(f)
              }
              tabIndex={offset === 0 ? 0 : -1}
              aria-hidden={offset !== 0}
              onClick={() => {
                if (offset) return select(position + offset);
                setOpen(true);
                dialog.current.showModal();
              }}
            >
              {pdf(f) ? (
                <iframe
                  title={title(f)}
                  src={`${url(f)}#toolbar=0&navpanes=0&scrollbar=0`}
                  tabIndex="-1"
                  aria-hidden="true"
                />
              ) : (
                <img src={url(f)} alt={title(f)} />
              )}
              {offset === 0 && <Maximize2 />}
            </button>
          );
        })}
      </div>
      <h3>{title(file)}</h3>
      <dialog
        ref={dialog}
        aria-label={title(file)}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div>
          <a href={url(file)} target="_blank" rel="noreferrer">
            Open original ↗
          </a>
          <button aria-label="Close" onClick={() => dialog.current.close()}>
            <X />
          </button>
        </div>
        {open &&
          (pdf(file) ? (
            <iframe title={title(file)} src={url(file)} />
          ) : (
            <img src={url(file)} alt={title(file)} />
          ))}
      </dialog>
    </>
  );
}
