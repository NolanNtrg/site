import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, RotateCw, ZoomOut } from "lucide-react";
import { label } from "./record";
import { paginate, readingFrame } from "./reading";
import copy from "./locales/fr.json";

function viewport() {
  return { width: window.innerWidth, height: window.innerHeight };
}

function layout(width: number, height: number, text: string) {
  const { top, radius } = readingFrame(width, height);
  const short = height <= 540;
  const font = short ? 16 : width < 600 ? 18 : 21;
  const heading = short ? 26 : width < 600 ? 36 : 50;
  const titleY = top + (short ? 62 : heading + 60);
  const first = titleY + (short ? 34 : heading + 18);
  const spacing = Math.ceil(font * 1.65);
  const reserve = short ? 84 : 94 + height * 0.05;
  const rows = Math.max(1, Math.floor((height - first - reserve) / spacing));
  const widths = Array.from({ length: rows }, (_, i) => {
    const r = radius + top - (first + spacing * i);
    // Limit both the line length and the drop at the ends of the arc.
    return Math.min(width * 0.88, 600, r * 1.1, 2 * Math.sqrt(2 * r * (short ? 20 : 49)));
  });
  const context = document.createElement("canvas").getContext("2d")!;
  context.font = "500 " + font + 'px "Inter Variable", sans-serif';
  const pages = paginate(text, widths, (value) => context.measureText(value).width);
  function arc(y: number, length: number) {
    const r = radius + top - y;
    const angle = Math.min(length / (2 * r), 0.68);
    const x = r * Math.sin(angle);
    const end = y + r * (1 - Math.cos(angle));
    return `M ${width / 2 - x} ${end} A ${r} ${r} 0 0 1 ${width / 2 + x} ${end}`;
  }
  return { top, arc, heading, titleY, first, spacing, font, pages, short };
}

type ReaderProps = {
  info: ReturnType<typeof label>;
  sector: number;
  advance: (direction: number) => void;
  exit: () => void;
};

export function Reader({ info, sector, advance, exit }: ReaderProps) {
  const id = useId();
  const [{ width, height }, resize] = useState(viewport);
  const [page, setPage] = useState(0);
  const lastWheel = useRef(-Infinity);
  const start = useRef<number | null>(null);
  const { title, text } = info.sections[sector];
  const { top, arc, heading, titleY, first, spacing, font, pages, short } = useMemo(
    () => layout(width, height, text),
    [width, height, text],
  );
  const current = Math.min(page, pages.length - 1);
  function changePage(direction: number) {
    setPage(Math.max(0, Math.min(pages.length - 1, current + direction)));
  }
  useEffect(() => {
    function onResize() {
      resize(viewport());
    }
    function keys(e: KeyboardEvent) {
      if (e.key === "PageDown" || e.key === "PageUp") {
        e.preventDefault();
        setPage(Math.max(0, Math.min(pages.length - 1, current + (e.key === "PageDown" ? 1 : -1))));
      }
    }
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", keys);
    };
  }, [pages.length, current]);

  function line(name: string, value: string, y: number, size: number, color = "#fff") {
    const path = id + name;
    return (
      <g key={path}>
        <path id={path} d={arc(y, Math.min(width * 0.98, 760))} fill="none" />
        <text fontSize={size} textAnchor="middle" fill={color}>
          <textPath href={"#" + path} startOffset="50%">
            {value}
          </textPath>
        </text>
      </g>
    );
  }
  return (
    <div className="reader" aria-label={title} role="region">
      <svg
        width={width}
        height={height}
        onWheel={(e) => {
          if (e.ctrlKey || !e.deltaY) return;
          const now = performance.now();
          if (now - lastWheel.current > 240) changePage(Math.sign(e.deltaY));
          lastWheel.current = now;
        }}
        onPointerDown={(e) => {
          if (e.isPrimary && e.pointerType === "touch") start.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (start.current === null || !e.isPrimary) return;
          const distance = start.current - e.clientX;
          start.current = null;
          if (Math.abs(distance) > 40) changePage(Math.sign(distance));
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
      >
        <path
          d={arc(top + 12, Math.min(width * 0.77, 720))}
          stroke={info.color}
          fill="none"
          strokeWidth="1.5"
        />
        <g className="edition">
          {line(
            "edition",
            [info.side, "0" + (sector + 1) + " / 03", copy.demo].join("   ·   ").toUpperCase(),
            top + (short ? 34 : 48),
            12,
            info.color,
          )}
        </g>
        <g className="heading">{line("title", title, titleY, heading)}</g>
        {text ? (
          <g aria-live="polite">
            {pages[current].map((value, i) => line("row" + i, value, first + spacing * i, font))}
          </g>
        ) : (
          info.links.map((link, i) => (
            <a
              key={link.url.href}
              href={link.url.href}
              target="_blank"
              rel="noreferrer"
              aria-label={link.title}
            >
              {line("link" + i, link.title + " ↗", first + i * (short ? 39 : 60), font + 3)}
            </a>
          ))
        )}
      </svg>
      <section>
        <button aria-label={copy.previousSector} onClick={() => advance(-1)}>
          <RotateCw />
        </button>
        <button className="zoom-out" onClick={exit}>
          <ZoomOut />
          {copy.zoomOut}
        </button>
        <button aria-label={copy.nextSector} onClick={() => advance(1)}>
          <RotateCcw />
        </button>
        {pages.length > 1 && (
          <div className="pages">
            <button
              disabled={!current}
              aria-label={copy.previousPage}
              onClick={() => changePage(-1)}
            >
              <ChevronLeft />
            </button>
            <span aria-live="polite">
              {current + 1} / {pages.length}
            </span>
            <button
              disabled={current === pages.length - 1}
              aria-label={copy.nextPage}
              onClick={() => changePage(1)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
