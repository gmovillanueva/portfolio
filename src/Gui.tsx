import { useState } from "react";

import { Activity } from "./Activity";
import { choices, matches, keys, defaultFilters } from "./archive";
import { ProjectArt } from "./ProjectArt";
import { Contact } from "./Contact";
import { studies } from "./studies";
import { Link } from "@tanstack/react-router";
import { Portrait } from "./Portrait";
import {
  portfolio as data,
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
  const { go } = useMode();
  const [failed, setFailed] = useState<string[]>([]);
  function recover(url: string) {
    return (img: HTMLImageElement | null) => {
      if (img?.complete && !img.naturalWidth)
        setFailed((old) => (old.includes(url) ? old : [...old, url]));
    };
  }
  function imageHandlers(url: string) {
    const check = recover(url);
    return {
      ref: check,
      onError: (e: React.SyntheticEvent<HTMLImageElement>) =>
        check(e.currentTarget),
    };
  }
  function available<T extends { image?: string }>(item: T) {
    return item.image && failed.includes(item.image)
      ? { ...item, image: undefined }
      : item;
  }
  const jobs = data.jobs.map(available);
  const gallery = data.projects.map(available);
  const expanded = useWorkspace((s) => s.expanded);
  function disclosure(id: string) {
    return {
      open: expanded[id] ?? false,
      onToggle: (e: React.SyntheticEvent<HTMLDetailsElement>) =>
        setExpanded(id, e.currentTarget.open),
    };
  }
  const { query, search, filters } = usePreferences();
  const options = choices([...studies, ...data.projects]);
  const featured = studies.filter((p) => matches(p, filters, query));
  const projects = gallery.filter((p) => matches(p, filters, query));
  const count = featured.length + projects.length;
  const total = studies.length + data.projects.length;
  return (
    <>
      <div className="hero" id="top">
        <div className="intro" id="hero">
          <div className="prompt">
            <b>❯</b> whoami <span className="greeting"># Hello, I’m</span>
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
        <Portrait />
        <div className="social">
          <a href={github}>GitHub ↗</a>
          <a href={linkedin}>LinkedIn ↗</a>
          <a href={"mailto:" + email}>Email ↗</a>
          <Link to="/resume">Résumé ↗</Link>
          <span />
          <a href="#about">Scroll ↓</a>
        </div>
      </div>
      <section tabIndex={-1} id="about">
        <h2>
          <em>01.</em> About me
        </h2>
        <p>{bio}</p>
        <p>{background}</p>
        <Link className="uses-link" to="/uses">
          Tools I use and what I’m exploring →
        </Link>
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
      <section tabIndex={-1} id="experience">
        <h2>
          <em>02.</em> Experience
        </h2>
        <div className="timeline">
          {jobs.map((j, i) => {
            const key = j.company + j.title;
            const promoted =
              data.jobs[i + 1]?.company === j.company &&
              j.title.startsWith("Senior ") &&
              !data.jobs[i + 1]?.title.startsWith("Senior ");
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
                        {...imageHandlers(j.image)}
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
        <Link className="uses-link" to="/journal">
          Read my engineering journal →
        </Link>
        <h3 className="notes-heading">Engineering decisions</h3>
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
      <section tabIndex={-1} id="projects">
        <h2>
          <em>03.</em> Projects
        </h2>
        <Link className="diagram-entry" to="/diagrams">
          <span aria-hidden="true">{"┌─◇─┐\n□   □"}</span>
          <div>
            <strong>Explore architecture diagrams →</strong>
            <br />
            Follow a build, a query or a release step by step.
          </div>
        </Link>
        <div className="archive-tools">
          <label>
            Search
            <input
              type="search"
              placeholder="Filter by project or technology"
              aria-label="Filter projects"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          {keys.map((key) => (
            <label key={key}>
              {key[0].toUpperCase() + key.slice(1)}
              <select
                value={filters[key]}
                onChange={(e) =>
                  usePreferences.setState({
                    filters: { ...filters, [key]: e.target.value },
                  })
                }
              >
                <option value="">All</option>
                {options[key].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="archive-status">
          <span role="status">
            {count} of {total} projects
          </span>
          <button
            disabled={!query && !keys.some((k) => filters[k])}
            onClick={() =>
              usePreferences.setState({ query: "", filters: defaultFilters })
            }
          >
            Clear filters ×
          </button>
        </div>
        <div className="featured">
          <h3>Case studies</h3>
          {featured.map((s) => (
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
        {[true, false].map((personal) => {
          const group = projects.filter(
            (p) => Boolean(p.personal) === personal,
          );
          if (!group.length) return null;
          return (
            <div
              key={String(personal)}
              id={personal ? "personal" : undefined}
              className="collection"
            >
              <h3>
                {personal
                  ? "Personal projects"
                  : "Collaborations and earlier work"}
              </h3>
              <div className="projects">
                {group.map((p) => (
                  <article key={p.name}>
                    {personal && !p.image && <ProjectArt name={p.name} />}
                    {p.image && (
                      <figure className="archive-shot">
                        <a
                          href={p.image}
                          aria-label={"Open full image of " + p.name}
                        >
                          <img
                            loading="lazy"
                            {...imageHandlers(p.image)}
                            src={p.image}
                            alt={p.caption ?? p.name}
                            width={1200}
                            height={800}
                          />
                        </a>
                        {p.caption && (
                          <figcaption>
                            {p.caption} ·{" "}
                            <a
                              href={p.image}
                              aria-label={"Full size image of " + p.name}
                            >
                              Full size ↗
                            </a>
                          </figcaption>
                        )}
                      </figure>
                    )}
                    <h3>{p.name}</h3>
                    <p>{p.description}</p>
                    <small>{p.tech.join(" · ")}</small>
                    <div>
                      {p.repo && (
                        <a href={p.repo} aria-label={"Source for " + p.name}>
                          Source ↗
                        </a>
                      )}{" "}
                      {p.link && (
                        <a href={p.link} aria-label={"Website for " + p.name}>
                          Website ↗
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          );
        })}
        <p
          className="empty"
          hidden={Boolean(projects.length || featured.length)}
        >
          No matching projects. Try removing a filter.
        </p>
        <Activity />
      </section>
      <Contact />
    </>
  );
}
