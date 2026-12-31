"use client";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import portrait from "../public/images/heroimage.webp";
import { heroASCII } from "./ascii";
import { themes, DEFAULT_THEME } from "./allThemes";
import Logo from "./logo";
import {
  type Portfolio as Data,
  bio,
  email,
  github,
  linkedin,
  stack,
} from "./content";
import Terminal from "./Terminal";
const sections = ["About", "Experience", "Projects", "Contact"];
export default function Portfolio({
  data,
  initial,
}: {
  data: Data;
  initial: string;
}) {
  const [cli, setCli] = useState(initial === "cli"),
    [theme, setTheme] = useState(DEFAULT_THEME),
    [ascii, toggle] = useState(false),
    [boot, setBoot] = useState(true),
    [query, search] = useState("");
  useEffect(() => {
    document.title = cli
      ? "willos • William Newton"
      : "William Newton • Software Engineer";
  }, [cli]);
  const palette = useRef<HTMLDialogElement>(null);
  function changeTheme(key: string) {
    if (Object.hasOwn(themes, key)) {
      setTheme(key);
      localStorage.setItem("theme", key);
    }
  }
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved) changeTheme(saved);
    if (initial === "home" && !location.hash)
      setCli(localStorage.getItem("mode") === "cli");
    const back = () => setCli(location.pathname === "/cli");
    window.addEventListener("popstate", back);
    if (
      sessionStorage.booted ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      setBoot(false);
    sessionStorage.booted = "yes";
    const timer = setTimeout(() => setBoot(false), 950);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("popstate", back);
    };
  }, [initial]);
  function go(terminal: boolean, section = "") {
    if (!cli && terminal) sessionStorage.guiY = scrollY;
    const mode = terminal ? "cli" : "gui";
    localStorage.mode = mode;
    history.pushState(null, "", "/" + mode + (section ? "#" + section : ""));
    setCli(terminal);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (section) document.getElementById(section)?.scrollIntoView();
        else
          window.scrollTo({
            top: terminal ? 0 : Number(sessionStorage.guiY || 0),
            behavior: "instant",
          });
      }),
    );
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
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
  }, [cli]);
  const t = themes[theme];
  const style = {
    "--bg": t.background,
    "--fg": t.foreground,
    "--gold": t.color_12,
    "--pink": t.color_02,
    "--mint": t.color_13,
    "--green": t.color_03,
    "--white": t.color_16,
  } as React.CSSProperties;
  return (
    <div className="os" style={style}>
      <div className="dust" aria-hidden="true">
        {Array.from({ length: 86 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 73.17) % 100) + "%",
              top: ((i * i * 1.61) % 100) + "%",
              animationDelay: -i * 0.37 + "s",
            }}
          />
        ))}
      </div>
      {boot && (
        <button className="boot" onClick={() => setBoot(false)}>
          <Logo width={72} />
          <span>will@willos ~ $ {cli ? "start shell" : "startx"}</span>
          <b />
          <small>Click or press Esc to skip</small>
        </button>
      )}
      <header>
        <div className="wrap bar">
          <a className="brand" href="/gui" aria-label="William Newton home">
            <Logo width={38} />{" "}
            <span>
              will<em>@</em>
              {cli ? "willos" : "newton"}
            </span>
          </a>
          <nav>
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
            aria-label="Command menu"
            onClick={() => palette.current?.showModal()}
          >
            ⌘ K
          </button>
          <div className="switch">
            <button aria-pressed={!cli} onClick={() => cli && go(false)}>
              ⊞ GUI
            </button>
            <button aria-pressed={cli} onClick={() => !cli && go(true)}>
              &gt;_ CLI
            </button>
          </div>
        </div>
      </header>
      <dialog ref={palette}>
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
      <main className="wrap" key={String(cli)}>
        {cli ? (
          <Terminal
            data={data}
            theme={theme}
            changeTheme={changeTheme}
            gui={(s) => go(false, s)}
          />
        ) : (
          <>
            <div className="hero">
              <div className="intro">
                <div className="prompt">
                  <b>❯</b> whoami
                </div>
                <h1>
                  William
                  <br />
                  <em>
                    Newton<span className="cursor">_</span>
                  </em>
                </h1>
                <h2>Senior Software Engineer</h2>
                <p>
                  Full-stack developer, Linux enthusiast, and lifelong tinkerer
                  from Texas.
                </p>
                <div className="actions">
                  <a href="#projects" className="primary">
                    View projects ↓
                  </a>
                  <button onClick={() => go(true)}>&gt;_ Open terminal</button>
                </div>
              </div>
              <button
                className="photo"
                aria-label="Toggle ASCII portrait"
                aria-pressed={ascii}
                onClick={() => toggle(!ascii)}
              >
                <span className="titlebar">
                  <i />
                  <i />
                  <i />
                  <span>{ascii ? "will.txt" : "will.webp"}</span>
                </span>
                <span className="picture">
                  <Image
                    src={portrait}
                    alt="William Newton"
                    sizes="(max-width: 760px) 80vw, 400px"
                    priority
                  />
                  <pre aria-hidden="true">{heroASCII}</pre>
                </span>
                <span className="caption">
                  <span>{ascii ? "[ IMG ]" : "[ ASCII ]"}</span> Click to switch
                  ↻
                </span>
              </button>
              <div className="social">
                <a href={github}>GitHub ↗</a>
                <a href={linkedin}>LinkedIn ↗</a>
                <a href={"mailto:" + email}>Email ↗</a>
                <span />
                <a href="#about">Scroll ↓</a>
              </div>
            </div>
            <section id="about">
              <h2>
                <em>01.</em> About me
              </h2>
              <p>{bio}</p>
              <div className="tags">
                {stack.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
            </section>
            <section id="experience">
              <h2>
                <em>02.</em> Experience
              </h2>
              {data.jobs.map((j) => (
                <article key={j.title + j.company}>
                  {j.image && (
                    <Image src={j.image} width={52} height={52} alt="" />
                  )}
                  <h3>{j.title}</h3>
                  <strong>{j.company}</strong>
                  <p>{j.detail}</p>
                </article>
              ))}
            </section>
            <section id="projects">
              <h2>
                <em>03.</em> Projects
              </h2>
              <input
                type="search"
                placeholder="Filter by project or technology"
                aria-label="Filter projects"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
              <div className="projects">
                {data.projects
                  .filter((p) =>
                    [p.name, ...p.tech]
                      .join(" ")
                      .toLowerCase()
                      .includes(query.toLowerCase()),
                  )
                  .map((p) => (
                    <article key={p.name}>
                      {p.image && (
                        <Image
                          src={p.image}
                          alt={p.name}
                          width={700}
                          height={360}
                        />
                      )}
                      <h3>{p.name}</h3>
                      <p>{p.description}</p>
                      <small>{p.tech.join(" · ")}</small>
                      <div>
                        {p.repo && <a href={p.repo}>Source ↗</a>}{" "}
                        {p.link && <a href={p.link}>Website ↗</a>}
                      </div>
                    </article>
                  ))}
                <p className="empty">No matching projects.</p>
              </div>
            </section>
            <section id="contact">
              <h2>
                <em>04.</em> Get in touch
              </h2>
              <p>
                Have a project in mind or a favorite Linux distro to defend?
              </p>
              <a className="primary" href={"mailto:" + email}>
                Say hello ↗
              </a>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
