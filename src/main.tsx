import { type PointerEvent, useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  Link,
  Outlet,
  createHashHistory,
  useRouterState,
  useNavigate,
} from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Disc3,
  RotateCw,
  RotateCcw,
  FlipHorizontal2,
  ZoomIn,
  Grid2X2,
  X,
} from "lucide-react";
import {
  collection,
  clamp,
  zoomDelta,
  navigation,
  initialView,
  navigateCollection,
  sectorAngle,
  sectorIndex,
} from "./collection";
import copy from "./locales/fr.json";
import { label, linkPaths, printRecord } from "./record";
import { Reader } from "./Reader";
import { mount } from "./scene";
import "@fontsource-variable/inter";
import "./style.css";

function Hero({ discover, hidden }: { discover: () => void; hidden: boolean }) {
  return (
    <div className="hero" inert={hidden}>
      <div className="identity">
        <h1>
          <span className="first-name">
            {copy.firstName[0]}
            <span className="vinyl">{copy.firstName[1]}</span>
            {copy.firstName.slice(2)}
          </span>{" "}
          {copy.lastName}
        </h1>
        <p>
          <span className="role">
            {copy.role}
            <svg viewBox="0 0 220 15" preserveAspectRatio="none" aria-hidden="true">
              <path d="M2 12Q96 -1 217 5Q160 4 91 13" />
            </svg>
          </span>{" "}
          <span className="studies">{copy.school}</span>
          <span className="goal">{copy.goal}</span>
        </p>
      </div>
      <button className="discover" onClick={discover}>
        <ArrowDown size={18} />
        {copy.discover}
      </button>
    </div>
  );
}

function FallbackRecord({ index, flipped, step, reading }: typeof initialView) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(
    () => printRecord(ref.current!, index, flipped, reading),
    [index, flipped, reading],
  );
  useLayoutEffect(() => {
    ref.current!.style.transform = "rotate(" + -step * sectorAngle + "rad)";
  }, [step]);
  return <canvas className="flat-record" ref={ref} aria-hidden="true" />;
}

function Home() {
  const last = useRef(-Infinity);
  const viewport = useRef<HTMLElement>(null);
  const [atShelf, setAtShelf] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    angle: number;
    position: number;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);
  const [view, dispatch] = useReducer(navigateCollection, initialView);
  const { zoom, index, extracted, flipped, step, reading } = view;
  const [fallback, fail] = useState(false);
  const scene = useRef<ReturnType<typeof mount> | null>(null);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const open = path !== "/";
  const focused = zoom === 1;
  const entry = collection[index];
  const info = label(index, flipped);
  const sector = sectorIndex(step);
  const active = info.sections[sector];
  function discover() {
    viewport.current?.scrollTo({ top: viewport.current.scrollHeight });
  }
  function home() {
    back();
    viewport.current?.scrollTo({ top: 0 });
  }
  function spin(step: number) {
    dispatch({ type: "spin", step });
  }
  function advance(direction: number) {
    dispatch({ type: "advance", direction });
  }
  function polar(e: PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2,
      y = e.clientY - rect.top - rect.height / 2;
    return { angle: Math.atan2(x, -y), center: Math.hypot(x, y) < rect.width * 0.1 };
  }
  function startDrag(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0 || (e.target instanceof Element && e.target.closest("a")))
      return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      angle: polar(e).angle,
      position: step,
      x: e.clientX,
      y: e.clientY,
      moved: false,
    };
  }
  function moveDrag(e: PointerEvent<HTMLDivElement>) {
    const held = drag.current;
    if (!held || !e.isPrimary) return;
    if (!held.moved && Math.hypot(e.clientX - held.x, e.clientY - held.y) < 5) return;
    const { angle, center } = polar(e);
    held.moved = true;
    const delta = angle - held.angle;
    if (!center) held.position -= Math.atan2(Math.sin(delta), Math.cos(delta)) / sectorAngle;
    held.angle = angle;
    spin(held.position);
  }
  function endDrag(e: PointerEvent<HTMLDivElement>) {
    const held = drag.current;
    if (!held || !e.isPrimary) return;
    drag.current = null;
    const { angle, center } = polar(e);
    if (held.moved || e.type !== "pointerup") spin(Math.round(held.position));
    else if (center) flip();
    else if (Math.abs(angle) < sectorAngle / 2) read();
    else spin(Math.round(held.position + angle / sectorAngle));
  }
  function select(index: number) {
    viewport.current?.scrollTo({ top: viewport.current.scrollHeight, behavior: "instant" });
    dispatch({ type: "select", index });
  }
  function back() {
    dispatch({ type: "shelf" });
  }
  function read() {
    dispatch({ type: "read" });
  }
  function flip() {
    dispatch({ type: "flip" });
  }
  function toggle() {
    dispatch({ type: "toggle" });
  }
  useEffect(() => {
    try {
      scene.current = mount(
        canvas.current!,
        dial.current!,
        select,
        (delta) => dispatch({ type: "zoom", delta }),
        toggle,
      );
    } catch (error) {
      console.error(error);
      queueMicrotask(() => fail(true));
    }
    const element = viewport.current!;
    let onShelf = false;
    function reveal() {
      const height = element.scrollHeight - element.clientHeight;
      const intro = height - element.scrollTop <= 1 ? 0 : clamp(1 - element.scrollTop / height);
      onShelf = intro === 0;
      setAtShelf(onShelf);
      element.style.setProperty("--intro", String(intro));
      scene.current?.reveal(intro);
    }
    function resize() {
      if (onShelf) element.scrollTo({ top: element.scrollHeight, behavior: "instant" });
      reveal();
    }
    reveal();
    element.addEventListener("scroll", reveal);
    window.addEventListener("resize", resize);
    return () => {
      element.removeEventListener("scroll", reveal);
      window.removeEventListener("resize", resize);
      scene.current?.dispose();
    };
  }, []);
  useLayoutEffect(() => scene.current?.update(view), [view]);
  useEffect(() => {
    if (open) {
      function close(e: KeyboardEvent) {
        if (e.key === "Escape") void navigate({ to: "/" });
      }
      window.addEventListener("keydown", close);
      return () => window.removeEventListener("keydown", close);
    }
    function scroll(e: WheelEvent) {
      if (e.ctrlKey || reading) return;
      if (extracted) {
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        const now = performance.now();
        if (Math.abs(delta) > 3 && now - last.current > 220) advance(Math.sign(delta));
        last.current = now;
        return;
      }
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        const now = performance.now();
        if (focused && now - last.current > 180 && Math.abs(e.deltaX) > 3)
          select(index + Math.sign(e.deltaX));
        last.current = now;
        return;
      }
      const element = viewport.current!;
      const remaining = element.scrollHeight - element.clientHeight - element.scrollTop;
      const pixels = e.deltaY * (e.deltaMode ? 20 : 1);
      const delta = zoomDelta(pixels, remaining, zoom);
      if (!delta) return;
      e.preventDefault();
      if (remaining > 0) element.scrollTo({ top: element.scrollHeight, behavior: "instant" });
      dispatch({ type: "zoom", delta });
    }
    function keys(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const action = navigation(e.key, atShelf, zoom);
      if (action) {
        e.preventDefault();
        if (e.repeat) return;
        if (action === "home") home();
        else if (action === "shelf") {
          if (extracted) dispatch({ type: "back" });
          else {
            back();
            discover();
          }
        } else if (!focused) select(index);
        else if (!extracted) toggle();
        else if (!reading) read();
      }
      if (e.key === "Enter" && e.target === document.body && !e.repeat) {
        if (reading) read();
        else if (extracted) flip();
        else toggle();
      }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const direction = e.key === "ArrowRight" ? 1 : -1;
        if (extracted) advance(direction);
        else select(index + direction);
      }
    }
    window.addEventListener("wheel", scroll, { passive: false });
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("wheel", scroll);
      window.removeEventListener("keydown", keys);
    };
  }, [open, focused, index, zoom, atShelf, extracted, reading, navigate]);
  return (
    <>
      <main ref={viewport} inert={open}>
        <Hero discover={discover} hidden={atShelf} />
        <div className="shelf">
          <canvas
            ref={canvas}
            aria-label={copy.shelf}
            className={zoom > 0 ? "zoomed" : atShelf ? "overview" : undefined}
          />
          {fallback && (
            <div className="fallback" inert={focused || open}>
              {collection.map(({ cover, sleeve, title }, i) => (
                <button key={title} onClick={() => select(i)}>
                  <img alt={title} src={sleeve ?? cover} />
                </button>
              ))}
            </div>
          )}
          {fallback && focused && (
            <div className="focus" inert={open}>
              {extracted ? (
                <FallbackRecord {...view} />
              ) : (
                <img className="sleeve" alt={entry.title} src={entry.cover} />
              )}
              <button
                className="fallback-toggle"
                tabIndex={-1}
                aria-label={extracted ? copy.flip : copy.extract}
                onClick={extracted ? flip : toggle}
              />
            </div>
          )}
          <div
            ref={dial}
            className="dial"
            inert={!extracted || reading || open}
            title={copy.spinHint}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onLostPointerCapture={endDrag}
          >
            {extracted && !reading && flipped && sector === 1 && Number.isInteger(step) && (
              <svg viewBox="-768 -768 1536 1536">
                {info.links.map((link, i) => (
                  <a
                    key={link.url.href}
                    aria-label={link.title}
                    href={link.url.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <path d={linkPaths[i]} />
                  </a>
                ))}
              </svg>
            )}
          </div>
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            {focused &&
              [
                entry.title,
                entry.artist,
                ...(extracted
                  ? [
                      info.side,
                      copy.demo,
                      active.title,
                      active.text.split("\n", 1)[0] ||
                        info.links.map((link) => link.title).join(", "),
                    ]
                  : []),
              ].join(" · ")}
          </span>
          {reading && !open && (
            <Reader key={sector} info={info} sector={sector} advance={advance} exit={read} />
          )}
        </div>
      </main>
      <header inert={open}>
        <button className="brand" onClick={home} aria-label={copy.home}>
          <img width="61" height="32" src="/nn.svg" alt="" />
        </button>
        <nav>
          <Link to="/index">
            <Grid2X2 size={16} />
            {copy.index}
          </Link>
          <Link to={copy.aboutPath}>
            {copy.about}
            <ArrowUpRight size={17} />
          </Link>
        </nav>
      </header>
      {!open && !reading && (
        <footer className={atShelf ? undefined : "intro-footer"}>
          {zoom > 0 && (
            <button onClick={back}>
              <ArrowLeft />
              {copy.collection}
            </button>
          )}
          {focused ? (
            <section>
              {extracted ? (
                <div className="spin" title={copy.spinHint}>
                  <button aria-label={copy.previousSector} onClick={() => advance(-1)}>
                    <RotateCw />
                  </button>
                  <button aria-label={copy.nextSector} onClick={() => advance(1)}>
                    {copy.rotate}
                    <RotateCcw />
                  </button>
                </div>
              ) : (
                <button aria-label={copy.previous} onClick={() => select(index - 1)}>
                  <ArrowLeft />
                </button>
              )}
              {extracted && (
                <button className="read" onClick={read}>
                  <ZoomIn />
                  {copy.read}
                </button>
              )}
              <button className="toggle" onClick={extracted ? flip : toggle}>
                {extracted ? (
                  <span className="action">
                    <FlipHorizontal2 />
                    {copy.flip}
                  </span>
                ) : (
                  <>
                    <span className="album">
                      {String(index + 1).padStart(2, "0")} / {collection.length} · {entry.title}
                    </span>
                    <span className="action">
                      <Disc3 />
                      {copy.extract}
                    </span>
                  </>
                )}
              </button>
              {extracted && (
                <button className="store" onClick={toggle} aria-label={copy.insert}>
                  <Disc3 />
                  {copy.store}
                </button>
              )}
              {!extracted && (
                <button aria-label={copy.next} onClick={() => select(index + 1)}>
                  <ArrowRight />
                </button>
              )}
            </section>
          ) : (
            atShelf && (
              <button className="explore" onClick={() => select(index)}>
                <ArrowDown />
                {copy.explore}
              </button>
            )
          )}
          <a href="https://github.com/NolanNtrg" target="_blank" rel="noreferrer">
            GitHub
            <ArrowUpRight />
          </a>
        </footer>
      )}
      {open && (
        <article>
          <Link autoFocus className="close" to="/" aria-label={copy.close}>
            <X />
          </Link>
          {path === "/index" ? (
            <>
              <h1>{copy.index}</h1>
              {collection.map(({ cover, title, artist }, i) => (
                <Link className="row" key={title} to="/" onClick={() => select(i)}>
                  <img src={cover} alt="" />
                  <span>
                    {title}
                    <small>{artist}</small>
                  </span>
                  <ArrowUpRight />
                </Link>
              ))}
            </>
          ) : (
            <>
              <h1>{copy.about}</h1>
              {copy.introduction.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <a href="https://github.com/NolanNtrg">
                GitHub <ArrowUpRight />
              </a>
            </>
          )}
        </article>
      )}
      <Outlet />
    </>
  );
}
const root = createRootRoute({ component: Home });
const router = createRouter({
  history: createHashHistory(),
  routeTree: root.addChildren(
    (["/", "/index", copy.aboutPath] as const).map((path) =>
      createRoute({ getParentRoute: () => root, path, component: () => null }),
    ),
  ),
});
createRoot(document.getElementById("root")!).render(<RouterProvider router={router} />);
