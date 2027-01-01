import { portfolio } from "./content";
import { defaultFilters } from "./archive";
import { ModeScan } from "./Portrait";
import { Breadcrumbs } from "./Breadcrumbs";
import { studies } from "./studies";
import { useState, useEffect, useRef } from "react";
import {
  Link,
  Outlet,
  useRouterState,
  useNavigate,
  getRouteApi,
} from "@tanstack/react-router";
import { palette as themePalette } from "./contrast";
import { themes } from "./allThemes";
import Logo from "./logo";
import { useMode } from "./navigation";
import { usePreferences } from "./store";

// Animate six layers instead of assigning a compositor layer to every particle.
const dustLayers = Array.from({ length: 6 }, (_, layer) =>
  Array.from({ length: 15 }, (_, n) => 6 * n + layer)
    .filter((i) => i < 86)
    .map(
      (i) =>
        ((i * 73.17) % 100).toFixed(2) +
        "vw " +
        ((i * i * 1.61) % 100).toFixed(2) +
        "vh var(--" +
        (i % 3 === 2 ? "mint" : "gold") +
        ")",
    )
    .join(","),
);
const sections = ["About", "Experience", "Projects", "Contact"];
export default function Portfolio() {
  const { cli, go } = useMode();
  const { theme, changeTheme } = usePreferences();
  const loading = useRouterState({ select: (s) => s.isLoading });
  const [boot, setBoot] = useState(true);
  const { projects } = portfolio;
  const [filter, setFilter] = useState("");
  const matches = (text: string) =>
    text.toLowerCase().includes(filter.trim().toLowerCase());
  const palette = useRef<HTMLDialogElement>(null);
  const { theme: sharedTheme } = getRouteApi("__root__").useSearch();
  const navigate = useNavigate();

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (sharedTheme && Object.hasOwn(themes, sharedTheme))
      changeTheme(sharedTheme);
    else if (saved) changeTheme(saved);
  }, [sharedTheme, changeTheme]);
  useEffect(() => {
    if (
      location.pathname === "/" &&
      !location.hash &&
      localStorage.mode === "cli"
    )
      void navigate({ to: "/cli", replace: true });
  }, [navigate]);
  useEffect(() => {
    if (
      sessionStorage.booted ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      setBoot(false);
    sessionStorage.booted = "yes";
    const timer = setTimeout(() => setBoot(false), 950);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "Escape") setBoot(false);
      if (e.ctrlKey || e.metaKey) {
        if (e.key.toLowerCase() === "k") {
          e.preventDefault();
          palette.current?.showModal();
        }
        if (e.shiftKey && e.key.toLowerCase() === "l") {
          e.preventDefault();
          go(!cli);
        }
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [cli, go]);
  const style = {
    ...themePalette(themes[theme]),
    "--peach": theme === "laserwave" ? themes[theme].color_04 : "var(--gold)",
  } as React.CSSProperties;
  return (
    <div className="os" style={style}>
      <div className="dust" aria-hidden="true">
        {dustLayers.map((boxShadow, i) => (
          <i key={i} style={{ boxShadow, animationDelay: -i * 1.9 + "s" }} />
        ))}
      </div>
      {boot && (
        <button className="boot" onClick={() => setBoot(false)}>
          <Logo width={72} />
          <span>will@willos ~ $ {cli ? "start shell" : "startx"}</span>
          <span className="boot-steps" aria-hidden="true">
            <span>{cli ? "~ / mounting home" : "~ / loading palette"}</span>
            <span>{cli ? "~ / restoring shell" : "~ / opening desktop"}</span>
          </span>
          <b />
          <small>Click or press Esc to skip</small>
        </button>
      )}
      {loading && (
        <div role="status" className="route-loading">
          Loading…
        </div>
      )}
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById(cli ? "cmd" : "content")?.focus();
        }}
      >
        Skip to {cli ? "terminal" : "content"}
      </a>
      <header>
        <div className="wrap bar">
          <Link className="brand" to="/gui">
            <Logo width={38} />
            <b className="sr-only">William Newton home</b>{" "}
            <span>
              will<em>@</em>
              {cli ? "willos" : "newton"}
            </span>
          </Link>
          <nav aria-label="Portfolio sections">
            {sections.map((s, i) => (
              <a
                key={s}
                href={"/gui#" + s.toLowerCase()}
                onClick={(e) => {
                  e.preventDefault();
                  go(false, s.toLowerCase());
                }}
              >
                <em>0{i + 1}.</em> {s}
              </a>
            ))}
          </nav>
          <button
            className="keys"
            aria-haspopup="dialog"
            aria-keyshortcuts="Control+k Meta+k"
            onClick={() => palette.current?.showModal()}
          >
            <span className="shortcut">
              <span className="sr-only">Command menu </span>⌘ K
            </span>
            <span className="menu-label">
              ☰ <span className="sr-only">Command </span>Menu
            </span>
          </button>
          <div className="switch">
            <button aria-pressed={!cli} onClick={() => cli && go(false)}>
              ⊞ GUI
            </button>
            <button aria-pressed={cli} onClick={() => !cli && go(true)}>
              <span className="terminal-icon" aria-hidden="true" /> CLI
            </button>
          </div>
        </div>
        <Breadcrumbs />
      </header>
      <ModeScan cli={cli} />
      <dialog
        aria-label="Command menu"
        ref={palette}
        onClose={() => setFilter("")}
      >
        <button onClick={() => palette.current?.close()}>Close ×</button>
        <h2>Go to</h2>
        {[...sections, cli ? "GUI" : "Terminal"].map((s, i) => (
          <button
            className="item"
            key={s}
            onClick={() => {
              palette.current?.close();
              go(s === "Terminal", i < 4 ? s.toLowerCase() : "");
            }}
          >
            {s} ↗
          </button>
        ))}
        <Link
          className="item"
          to="/uses"
          onClick={() => palette.current?.close()}
        >
          Tools I use ↗
        </Link>
        <Link
          className="item"
          to="/diagrams"
          onClick={() => palette.current?.close()}
        >
          Architecture diagrams ↗
        </Link>
        <Link
          className="item"
          to="/journal"
          onClick={() => palette.current?.close()}
        >
          Engineering journal ↗
        </Link>
        <Link
          className="item"
          to="/talk"
          onClick={() => palette.current?.close()}
        >
          Billing talk ↗
        </Link>
        <input
          type="search"
          placeholder="Find a project…"
          aria-label="Find a project"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <div className="results">
          {studies
            .filter((s) => matches([s.name, s.title, ...s.tech].join(" ")))
            .map((s) => (
              <Link
                className="item"
                key={s.id}
                to="/projects/$slug"
                params={{ slug: s.id }}
                onClick={() => palette.current?.close()}
              >
                {s.title} →
              </Link>
            ))}
          {projects
            .filter((p) => matches([p.name, ...p.tech].join(" ")))
            .map((p) => (
              <button
                key={p.name}
                className="item"
                onClick={() => {
                  usePreferences.setState({
                    query: p.name,
                    filters: defaultFilters,
                  });
                  palette.current?.close();
                  go(false, "projects");
                }}
              >
                {p.name} ↗
              </button>
            ))}
        </div>
        <label>
          Theme{" "}
          <select value={theme} onChange={(e) => changeTheme(e.target.value)}>
            {Object.entries(themes).map(([k, v]) => (
              <option value={k} key={k}>
                {v.name}
              </option>
            ))}
          </select>
        </label>
      </dialog>
      <main id="content" tabIndex={-1} className="wrap" key={String(cli)}>
        <Outlet />
      </main>
    </div>
  );
}
