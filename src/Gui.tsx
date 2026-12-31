import { studies } from "./studies";
import { Link, getRouteApi } from "@tanstack/react-router";
import { heroASCII } from "./ascii";
import {
  background,
  bio,
  email,
  github,
  intro,
  linkedin,
  notes,
  review,
  skills,
} from "./content";
import { useMode } from "./navigation";
import { usePreferences, useWorkspace, setExpanded } from "./store";

export default function Gui() {
  const data = getRouteApi("__root__").useLoaderData();
  const { go } = useMode();
  const expanded = useWorkspace((s) => s.expanded);
  function disclosure(id: string) {
    return {
      open: expanded[id] ?? false,
      onToggle: (e: React.SyntheticEvent<HTMLDetailsElement>) =>
        setExpanded(id, e.currentTarget.open),
    };
  }
  const { query, search, ascii, toggle } = usePreferences();
  return (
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
          <p>{intro}</p>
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
            <img
              src="/images/heroimage.webp"
              alt="William Newton"
              width={3816}
              height={3816}
              fetchPriority="high"
            />
            <pre aria-hidden="true">{heroASCII}</pre>
          </span>
          <span className="caption">
            <span>{ascii ? "[ IMG ]" : "[ ASCII ]"}</span> Click to switch ↻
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
        <p>{background}</p>
        <details className="note" {...disclosure("toolbox")}>
          <summary>What’s in my toolbox?</summary>
          <dl className="toolbox">
            {Object.entries(skills).map(([group, tools]) => (
              <div key={group}>
                <dt>{group}</dt>
                <dd>{tools.join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </details>
      </section>
      <section id="experience">
        <h2>
          <em>02.</em> Experience
        </h2>
        <div className="timeline">
          {data.jobs.map((j, i) => {
            const key = j.company + j.title;
            const promoted =
              data.jobs[i + 1]?.company === j.company &&
              j.title === "Senior Software Engineer" &&
              data.jobs[i + 1]?.title === "Software Engineer";
            const open = expanded[key] ?? false;
            return (
              <article key={key}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={"role-" + i}
                    onClick={() => setExpanded(key, !open)}
                  >
                    {j.image && (
                      <img
                        loading="lazy"
                        src={j.image}
                        width={44}
                        height={44}
                        alt=""
                      />
                    )}
                    <span>
                      {j.title}
                      <strong>{j.company}</strong>
                    </span>
                    {j.period && <small>{j.period}</small>}
                    {promoted && (
                      <small className="promotion">↑ Promotion</small>
                    )}
                    <em aria-hidden="true">{open ? "−" : "+"}</em>
                  </button>
                </h3>
                <div id={"role-" + i} hidden={!open}>
                  {j.detail && <p>{j.detail}</p>}
                  <button
                    type="button"
                    className="history-link"
                    onClick={() => go(true, "experience")}
                  >
                    View career history in willos →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        <p>{review}</p>
        <h3 className="notes-heading">A few rabbit holes</h3>
        {notes.map(({ id, title, text }) => (
          <details className="note" key={id} {...disclosure(id)}>
            <summary>{title}</summary>
            <p>{text}</p>
            {studies.some((s) => s.id === id) && (
              <Link to="/projects/$slug" params={{ slug: id }}>
                Read the case study →
              </Link>
            )}
          </details>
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
        <div className="featured">
          <h3>Case studies</h3>
          {studies
            .filter((s) =>
              [s.title, s.name, ...s.tech]
                .join(" ")
                .toLowerCase()
                .includes(query.trim().toLowerCase()),
            )
            .map((s) => (
              <Link to="/projects/$slug" params={{ slug: s.id }} key={s.id}>
                <small>~/{s.id}</small>
                <div>
                  <h4>{s.title}</h4>
                  <p>{s.description}</p>
                </div>
                <em>↗</em>
              </Link>
            ))}
        </div>
        <div className="projects">
          {data.projects
            .filter((p) =>
              [p.name, ...p.tech]
                .join(" ")
                .toLowerCase()
                .includes(query.trim().toLowerCase()),
            )
            .map((p) => (
              <article key={p.name}>
                {p.image && (
                  <img
                    loading="lazy"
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
        <p>Have a project in mind or a favorite Linux distro to defend?</p>
        <a className="primary" href={"mailto:" + email}>
          Say hello ↗
        </a>
      </section>
    </>
  );
}
