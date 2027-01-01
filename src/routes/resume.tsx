import { pageHead } from "../seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { email, github, linkedin, skills } from "../content";
import {
  earlier,
  summary,
  employer,
  roles,
  highlights,
  builds,
} from "../resume";

export const Route = createFileRoute("/resume")({
  head: () => pageHead("/resume"),
  component: Resume,
});

function Resume() {
  return (
    <div className="resume">
      <div className="resume-actions">
        <Link to="/gui" hash="contact">
          ← Get in touch
        </Link>
        <a
          href="/resume.pdf"
          download="William-Newton-Resume.pdf"
          className="primary"
        >
          Download PDF ↓
        </a>
      </div>
      <h1>
        William <em>Newton</em>
      </h1>
      <strong>Senior Software Engineer</strong>
      <div className="resume-links">
        <a href={"mailto:" + email}>{email}</a>
        <a href={github}>GitHub</a>
        <a href={linkedin}>LinkedIn</a>
      </div>
      <p>{summary}</p>
      <h2>Experience</h2>
      <h3>{employer}</h3>
      <div>{roles}</div>
      <ul>
        {highlights.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      {earlier.map((j) => (
        <div key={j.title} className="prior-role">
          <h3>
            {j.company} · {j.title}
          </h3>
          <strong>{j.period}</strong>
          <p>{j.detail}</p>
        </div>
      ))}
      <h2>Selected projects</h2>
      {builds.map(([title, body]) => (
        <div key={title}>
          <h3>{title}</h3>
          <p>{body}</p>
        </div>
      ))}
      <h2>Technical skills</h2>
      <dl>
        {Object.entries(skills).map(([name, items]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
