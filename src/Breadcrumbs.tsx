import { Link, useLocation } from "@tanstack/react-router";
import { Fragment, useEffect, useState } from "react";
import { activeSection } from "./navigation";
import { useShell } from "./store";

export function Breadcrumbs() {
  const route = useLocation({ select: (l) => l.pathname });
  const path = useShell((s) => s.session.path);
  const [section, setSection] = useState<string>();
  const gui = route === "/" || route === "/gui";
  useEffect(() => {
    if (!gui) return;
    let frame = 0;
    function update() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setSection(activeSection());
      });
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [gui]);
  const cli = route === "/cli";
  const parts = cli
    ? path.split("/").slice(1)
    : gui
      ? [section ?? "home"]
      : route.split("/").filter(Boolean);
  function cd(index: number) {
    const { save, session } = useShell.getState();
    save({ ...session, path: ["~", ...parts.slice(0, index)].join("/") });
    document.querySelector<HTMLInputElement>("#cmd")?.focus();
  }
  return (
    <nav className="wrap crumbs" aria-label="Breadcrumb">
      <span aria-hidden="true">❯</span>
      {cli ? (
        <button onClick={() => cd(0)} aria-label="Shell home">
          ~
        </button>
      ) : (
        <Link to="/gui" hash="top" aria-label="Portfolio home">
          ~
        </Link>
      )}
      {parts.map((part, i) => (
        <Fragment key={part + i}>
          <span aria-hidden="true">/</span>
          {i === parts.length - 1 ? (
            <span aria-current="page">{part}</span>
          ) : cli ? (
            <button onClick={() => cd(i + 1)}>{part}</button>
          ) : (
            <Link to="/gui" hash="projects">
              {part}
            </Link>
          )}
        </Fragment>
      ))}
      <i aria-hidden="true" />
    </nav>
  );
}
