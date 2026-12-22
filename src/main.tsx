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
import { collection, clamp, wrap } from "./collection";
import { mount } from "./scene";
import "@fontsource-variable/inter";
import "./style.css";

function Clock() {
  const format = () =>
    new Date().toLocaleTimeString("fr-FR", {
      timeZone: "Europe/Paris",
      hour: "2-digit",
      minute: "2-digit",
    });
  const [time, set] = useState(format);
  useEffect(() => {
    const timer = setInterval(() => set(format()), 10000);
    return () => clearInterval(timer);
  }, []);
  return (
    <span className="clock">
      <i />
      Paris, FR <span>{time}</span>
    </span>
  );
}

function Home() {
  const last = useRef(-Infinity);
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
  function select(i: number) {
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
    return () => scene.current?.dispose();
  }, []);
  useEffect(() => scene.current?.update(zoom, index), [zoom, index]);
  useEffect(() => {
    if (open) return;
    function scroll(e: WheelEvent) {
      if (e.ctrlKey || info) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        const now = performance.now();
        if (focused && now - last.current > 180 && Math.abs(e.deltaX) > 3)
          select(index + Math.sign(e.deltaX));
        last.current = now;
      } else setZoom((z) => clamp(z + (e.deltaY * (e.deltaMode ? 20 : 1)) / 450));
    }
    function keys(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (info) setInfo(false);
        else back();
      }
      if (info) return;
      if (e.key === "ArrowDown") select(index);
      if (e.key === "ArrowUp") back();
      if (e.key === "ArrowRight") select(index + 1);
      if (e.key === "ArrowLeft") select(index - 1);
    }
    window.addEventListener("wheel", scroll);
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("wheel", scroll);
      window.removeEventListener("keydown", keys);
    };
  }, [open, focused, index, info]);
  return (
    <>
      <canvas ref={canvas} aria-label="Étagère de vinyles" />
      {fallback && (
        <div className="fallback">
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
      <header>
        <Link to="/" onClick={back}>
          <b className="disc" />
          Nolan Notargiacomo
        </Link>
        <nav>
          <Link to="/index">
            <Grid2X2 size={16} />
            Index
          </Link>
          <Link to="/a-propos">
            À propos
            <ArrowUpRight size={17} />
          </Link>
        </nav>
      </header>
      {!open && (
        <footer>
          {zoom === 0 ? (
            <Clock />
          ) : (
            <button onClick={back}>
              <ArrowLeft />
              Collection
            </button>
          )}
          {focused ? (
            <section aria-live="polite">
              <button aria-label="Précédent" onClick={() => select(index - 1)}>
                <ArrowLeft />
              </button>
              <button onClick={() => setInfo(true)}>
                {String(index + 1).padStart(2, "0")} / {collection.length}{" "}
                <span>{entry.title}</span>
                <ArrowUpRight />
              </button>
              <button aria-label="Suivant" onClick={() => select(index + 1)}>
                <ArrowRight />
              </button>
            </section>
          ) : (
            <button className="explore" onClick={() => select(index)}>
              <ArrowDown />
              Défiler pour explorer
            </button>
          )}
          <a href="https://github.com/NolanNtrg" target="_blank" rel="noreferrer">
            GitHub
            <ArrowUpRight />
          </a>
        </footer>
      )}
      {info && (
        <article>
          <button className="close" onClick={() => setInfo(false)} aria-label="Fermer">
            <X />
          </button>
          <small>
            {entry.artist} · {entry.kind}
          </small>
          <h1>{entry.title}</h1>
          <p>{entry.description}</p>
        </article>
      )}
      {open && (
        <article
          onKeyDown={(e) => {
            if (e.key === "Escape") void navigate({ to: "/" });
          }}
        >
          <Link autoFocus className="close" to="/" aria-label="Fermer">
            <X />
          </Link>
          {path === "/index" ? (
            <>
              <h1>Index</h1>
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
              <h1>À propos</h1>
              <p>
                Je suis Nolan Notargiacomo. Cette étagère rassemble mes projets et mon journal.
                Chaque pochette ouvre une nouvelle page de la collection.
              </p>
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
    (["/", "/index", "/a-propos"] as const).map((path) =>
      createRoute({ getParentRoute: () => root, path, component: () => null }),
    ),
  ),
});
createRoot(document.getElementById("root")!).render(<RouterProvider router={router} />);
