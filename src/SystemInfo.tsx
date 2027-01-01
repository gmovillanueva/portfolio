import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { heroASCII } from "./ascii";
import { themes } from "./allThemes";

function elapsed() {
  const seconds = Math.floor(performance.now() / 1000);
  return (
    Math.floor(seconds / 60) +
    "m " +
    String(seconds % 60).padStart(2, "0") +
    "s"
  );
}
export function SystemInfo({
  theme,
  path,
  font,
}: {
  theme: string;
  path: string;
  font?: number;
}) {
  const [time, setTime] = useState(elapsed);
  useEffect(() => {
    const timer = setInterval(() => setTime(elapsed()), 1000);
    return () => clearInterval(timer);
  }, []);
  const rows = [
    ["Shell", "willos · browser session"],
    ["Runtime", "React · TanStack Start"],
    ["State", "Zustand"],
    ["Directory", path],
    ["Theme", themes[theme].name],
    ["Font", "JetBrains Mono" + (font ? " · " + font + "px" : "")],
    ["Page uptime", time],
  ];
  return (
    <div
      className="system-info"
      role="group"
      aria-label="Live willos system information"
    >
      <pre className="art" aria-hidden="true">
        {heroASCII}
      </pre>
      <div>
        <strong>will@willos</strong>
        <dl>
          {rows.map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="swatches" aria-hidden="true">
          {["mint", "gold", "pink", "fg", "muted"].map((color) => (
            <i key={color} style={{ background: "var(--" + color + ")" }} />
          ))}
        </div>
        <Link to="/uses">Explore my tools →</Link>
      </div>
    </div>
  );
}
