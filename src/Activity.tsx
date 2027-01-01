import { createServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { github } from "./content";

const readActivity = createServerFn({ method: "GET" }).handler(async () => {
  const { loadActivity } = await import("./activity.server");
  return loadActivity();
});
const highlights = [
  [
    "Interactive diagrams and PostgreSQL benchmark",
    "de87bdeee932dd20f5de2375aa9463445a9723938ffb07c6e01e26ec9074b84c",
  ],
  [
    "Project showcase and willos system panel",
    "42a48467799476cb0191f4c3a983a1f062de02ad9c0a21e840c25b5055bd55ec",
  ],
  [
    "Contact prompt and résumé downloads",
    "3333f47f3d1a2aedf7c1d94f8998d62caeec75ad6e63606ac777250fecaec106",
  ],
].map(([label, sha]) => ({
  label,
  url: github + "/portfolio/commit/" + sha,
  repo: "gmovillanueva/portfolio",
  date: "",
}));

export function Activity() {
  const [feed, setFeed] = useState<Awaited<ReturnType<typeof readActivity>>>();
  useEffect(() => {
    let active = true;
    readActivity()
      .catch(() => ({ items: [], stale: true }))
      .then((data) => {
        if (active) setFeed(data);
      });
    return () => {
      active = false;
    };
  }, []);
  const items = feed?.items.length ? feed.items : highlights;
  const status = !feed
    ? "Loading public activity…"
    : !feed.items.length
      ? feed.stale
        ? "GitHub unavailable · Selected portfolio commits"
        : "No recent public changes · Selected portfolio commits"
      : feed.stale
        ? "Last available GitHub activity"
        : "Public activity · UTC";
  return (
    <div className="activity" id="activity">
      <div className="activity-title">
        <h3>GitHub activity</h3>
        <a href={github}>@gmovillanueva ↗</a>
      </div>
      <small role="status">{status}</small>
      {feed && (
        <ul>
          {items.map((item) => (
            <li key={item.url}>
              <a href={item.url}>
                <strong>{item.repo}</strong>
                <span>{item.label} ↗</span>
                {item.date && (
                  <time dateTime={item.date}>
                    {item.date.slice(0, 16).replace("T", " ")}
                  </time>
                )}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
