import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { email } from "./content";
import { useWorkspace } from "./store";

export function Contact() {
  const subject = useWorkspace((s) => s.subject);
  const [status, setStatus] = useState("");
  const mail =
    "mailto:" +
    email +
    (subject.trim() ? "?subject=" + encodeURIComponent(subject.trim()) : "");
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Email copied.");
    } catch {
      setStatus("Select the address above to copy it.");
    }
  }
  return (
    <section id="contact">
      <h2>
        <em>04.</em> Get in touch
      </h2>
      <p>Have a project in mind or a favorite Linux distro to defend?</p>
      <div className="mailbox">
        <div className="titlebar">
          <i />
          <i />
          <i />
          willos / mail
        </div>
        <div className="mail-body">
          <div className="mail-row">
            <a href={"mailto:" + email}>{email}</a>
            <button onClick={copy}>Copy email</button>
            <span role="status">{status}</span>
          </div>
          <label htmlFor="subject">Subject (optional)</label>
          <div className="mail-row mail-prompt">
            <em aria-hidden="true">❯</em>
            <input
              id="subject"
              maxLength={150}
              placeholder="Hear me out about Arch Linux…"
              value={subject}
              onChange={(e) =>
                useWorkspace.setState({ subject: e.target.value })
              }
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  window.location.href = mail;
                }
              }}
            />
          </div>
          <div className="mail-row">
            <a className="primary" href={mail}>
              Open email draft ↗
            </a>
            <Link to="/resume">View résumé →</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
