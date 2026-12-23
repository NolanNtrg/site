import { useEffect, useRef, useState } from "react";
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
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Grid2X2, X } from "lucide-react";
import { collection, clamp, wrap, navigation, zoomDelta } from "./collection";
import copy from "./locales/fr.json";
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

function Home() {
  const lastHorizontal = useRef(-Infinity);
  const viewport = useRef<HTMLElement>(null);
  const [atShelf, setAtShelf] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(0),
    [index, setIndex] = useState(0);
  const [info, setInfo] = useState(false),
    [fallback, fail] = useState(false);
  const scene = useRef<ReturnType<typeof mount> | null>(null);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const open = path !== "/";
  const focused = zoom === 1;
  const entry = collection[index];
  function discover() {
    viewport.current?.scrollTo({ top: viewport.current.scrollHeight });
  }
  function home() {
    back();
    viewport.current?.scrollTo({ top: 0 });
  }
  function select(i: number) {
    viewport.current?.scrollTo({ top: viewport.current.scrollHeight, behavior: "instant" });
    setIndex(wrap(i));
    setZoom(1);
    setInfo(false);
  }
  function back() {
    setInfo(false);
    setZoom(0);
  }
  useEffect(() => {
    try {
      scene.current = mount(canvas.current!, select, (delta) => setZoom((z) => clamp(z + delta)));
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
  useEffect(() => scene.current?.update(zoom, index), [zoom, index]);
  useEffect(() => {
    if (open) {
      function close(e: KeyboardEvent) {
        if (e.key === "Escape") void navigate({ to: "/" });
      }
      window.addEventListener("keydown", close);
      return () => window.removeEventListener("keydown", close);
    }
    function scroll(e: WheelEvent) {
      if (e.ctrlKey || info) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        const now = performance.now();
        if (focused && now - lastHorizontal.current > 180 && Math.abs(e.deltaX) > 3)
          select(index + Math.sign(e.deltaX));
        lastHorizontal.current = now;
        return;
      }
      const element = viewport.current!;
      const remaining = element.scrollHeight - element.clientHeight - element.scrollTop;
      const pixels = e.deltaY * (e.deltaMode ? 20 : 1);
      const delta = zoomDelta(pixels, remaining, zoom);
      if (!delta) return;
      e.preventDefault();
      if (remaining > 0) element.scrollTo({ top: element.scrollHeight, behavior: "instant" });
      setZoom((z) => clamp(z + delta));
    }
    function keys(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (info) {
        if (e.key === "Escape") setInfo(false);
        return;
      }
      const action = navigation(e.key, atShelf, zoom);
      if (action) {
        e.preventDefault();
        if (e.repeat) return;
        if (action === "home") home();
        if (action === "shelf") {
          back();
          discover();
        }
        if (action === "record") select(index);
      }
      if (e.key === "ArrowRight") select(index + 1);
      if (e.key === "ArrowLeft") select(index - 1);
    }
    window.addEventListener("wheel", scroll, { passive: false });
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("wheel", scroll);
      window.removeEventListener("keydown", keys);
    };
  }, [open, focused, index, info, zoom, atShelf, navigate]);
  return (
    <>
      <header inert={open || info}>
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
      <main ref={viewport} inert={open || info}>
        <Hero discover={discover} hidden={atShelf} />
        <div className="shelf">
          <canvas
            ref={canvas}
            aria-label={copy.shelf}
            className={zoom > 0 ? "zoomed" : atShelf ? "overview" : undefined}
          />
          {fallback && (
            <div className="fallback" inert={focused}>
              {collection.map(({ cover, sleeve, title }, i) => (
                <button key={title} onClick={() => select(i)}>
                  <img alt={title} src={sleeve ?? cover} />
                </button>
              ))}
            </div>
          )}
          {fallback && focused && (
            <div className="focus">
              <img alt="" src={entry.cover} />
            </div>
          )}
        </div>
      </main>
      {!open && (
        <footer inert={info} className={atShelf ? undefined : "intro-footer"}>
          {zoom > 0 && (
            <button onClick={back}>
              <ArrowLeft />
              {copy.collection}
            </button>
          )}
          {focused ? (
            <section aria-live="polite">
              <button aria-label={copy.previous} onClick={() => select(index - 1)}>
                <ArrowLeft />
              </button>
              <button onClick={() => setInfo(true)}>
                {String(index + 1).padStart(2, "0")} / {collection.length}{" "}
                <span>{entry.title}</span>
                <ArrowUpRight />
              </button>
              <button aria-label={copy.next} onClick={() => select(index + 1)}>
                <ArrowRight />
              </button>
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
      {info && (
        <article>
          <button
            autoFocus
            className="close"
            onClick={() => setInfo(false)}
            aria-label={copy.close}
          >
            <X />
          </button>
          <small>
            {entry.artist} · {copy[entry.kind].label}
          </small>
          <h1>{entry.title}</h1>
          <p>{copy[entry.kind].description}</p>
        </article>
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
