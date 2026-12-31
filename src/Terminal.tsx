import { studies, studyPath } from "./studies";
import { useEffect, useRef } from "react";
import {
  background,
  bio,
  intro,
  notes,
  review,
  email,
  github,
  linkedin,
  skills,
  slug,
  type Portfolio,
} from "./content";
import { useShell } from "./store";
import { themes } from "./allThemes";
import { heroASCII, nameASCII, willosASCII } from "./ascii";
const commands =
  "help about skills experience notes projects project contact github gui theme clear history echo banner whoami ls cd pwd cat tree neofetch".split(
    " ",
  );
export default function Terminal({
  data,
  initialCommand,
  theme,
  changeTheme,
  gui,
}: {
  data: Portfolio;
  initialCommand?: string;
  theme: string;
  changeTheme: (key: string) => void;
  gui: (s?: string) => void;
}) {
  const { session, restore, ready, save } = useShell();
  const { lines, path, history } = session;
  const field = useRef<HTMLInputElement>(null),
    index = useRef(0);
  useEffect(() => {
    restore();
    index.current = useShell.getState().session.history.length;
    if (matchMedia("(pointer:fine)").matches) field.current?.focus();
  }, []);
  useEffect(() => {
    field.current?.scrollIntoView({ block: "nearest" });
  }, [lines]);
  const files: Record<string, string> = {
    "about.txt": [intro, bio, background].join("\n\n"),
    "notes.txt":
      notes.map((n) => n.id + " — " + n.title).join("\n") +
      "\nTry notes billing",
    "skills.txt": Object.entries(skills)
      .map(([group, tools]) => group + "\n" + tools.join(" · "))
      .join("\n\n"),
    "experience.txt":
      data.jobs
        .map((j) =>
          [j.title + " @ " + j.company, j.detail].filter(Boolean).join("\n"),
        )
        .join("\n\n") +
      "\n\n" +
      review +
      "\n\nTry notes for a few rabbit holes.",
    "contact.txt": ["mailto:" + email, github, linkedin].join("\n"),
  };
  for (const note of notes)
    files["notes/" + note.id + ".txt"] = note.title + "\n" + note.text;
  const projects = [
    ...studies.map((s) => ({ ...s, link: studyPath(s.id) })),
    ...data.projects,
  ];
  const names = projects.map((p) => slug(p.name));
  projects.forEach((p, i) => {
    files["projects/" + names[i] + "/README.md"] = [
      p.name,
      p.description,
      p.tech.join(" · "),
      p.repo,
      p.link,
    ]
      .filter(Boolean)
      .join("\n");
  });
  const dirs = ["", "notes", "projects", ...names.map((n) => "projects/" + n)];
  function resolve(arg: string) {
    const parts =
      arg.startsWith("/") || arg.startsWith("~")
        ? []
        : path.split("/").slice(1);
    for (const bit of arg.split("/")) {
      if (bit === "..") parts.pop();
      else if (bit && bit !== "." && bit !== "~") parts.push(bit);
    }
    return parts.join("/");
  }
  function run(raw: string) {
    const command = raw.trim();
    if (!command) return;
    const [cmd, ...args] = command.split(/\s+/),
      arg = args.join(" ");
    let next = path;
    function output(): string {
      switch (cmd) {
        case "help":
          return (
            commands.join("   ") +
            "\n\nTab completes commands. ↑ ↓ recall history. Try “coffee”."
          );
        case "about":
          return (
            heroASCII + "\nHello, fellow coffee drinker!\n" + files["about.txt"]
          );
        case "whoami":
          return "guest — curious human with excellent taste in terminals.";
        case "neofetch":
          return (
            heroASCII +
            "\nOS: willos\nWilliam Newton • Texas • " +
            themes[theme].name
          );
        case "notes":
          return files["notes/" + arg + ".txt"] ?? files["notes.txt"];
        case "skills":
        case "experience":
        case "contact":
          return files[cmd + ".txt"];
        case "github":
          return github;
        case "projects":
          return (
            (arg === "--featured"
              ? projects.slice(0, studies.length)
              : projects
            )
              .map(
                (p, i) =>
                  names[i] +
                  " — " +
                  p.description +
                  "\n" +
                  (p.link || p.repo || ""),
              )
              .join("\n") + "\nTry project <name> or projects --featured"
          );
        case "project":
          return (
            files["projects/" + slug(arg) + "/README.md"] ??
            "Choose from " + names.join(", ")
          );
        case "gui":
          if (
            arg &&
            !["projects", "experience", "contact", "about"].includes(arg)
          )
            return "Unknown section";
          gui(arg);
          return "Opening GUI…";
        case "pwd":
          return path.replace("~", "/home/will");
        case "tree":
          return Object.keys(files).join("\n");
        case "cat":
          return files[resolve(arg)] ?? "File not found. Try tree.";
        case "cd": {
          const dir = resolve(arg || "~");
          if (!dirs.includes(dir)) return "No such directory";
          next = "~" + (dir ? "/" + dir : "");
          return "";
        }
        case "ls": {
          const dir = resolve(arg);
          if (!dirs.includes(dir)) return "No such directory";
          const prefix = dir ? dir + "/" : "";
          return [...dirs.slice(1), ...Object.keys(files)]
            .filter(
              (x) =>
                x.startsWith(prefix) && !x.slice(prefix.length).includes("/"),
            )
            .map((x) => x.slice(prefix.length) + (dirs.includes(x) ? "/" : ""))
            .join("   ");
        }
        case "banner":
          return arg === "name" ? nameASCII : willosASCII;
        case "history":
          return history.join("\n");
        case "echo":
          return arg;
        case "theme": {
          const key = args[0] === "set" ? args[1] : arg;
          if (key && Object.hasOwn(themes, key)) {
            changeTheme(key);
            return "Theme set to " + key;
          }
          return (
            "Current theme: " +
            theme +
            "\nUse theme set <name>\n" +
            Object.keys(themes).join("  ")
          );
        }
        case "coffee":
          return "    ( (\n     ) )\n  ┌─────┐_\n  │  W  │ )\n  └─────┘\nCaffeine installed successfully.";
        case "vim":
          return "You escaped Vim on the first try. Nobody will believe you.";
        case "sudo":
          return arg === "hire will"
            ? "Excellent decision.\nmailto:" + email
            : "Nice try. This is a portfolio.";
        case "cowsay":
          return (
            "< " +
            (arg || "Howdy, Texas!") +
            " >\n     \\  ^__^\n      \\ (oo)_______\n        (__)       )\n           ||----||"
          );
        case "clear":
          return "";
        default:
          return "Command not found. Try help.";
      }
    }
    const out = output();
    const saved = {
      lines:
        cmd === "clear" ? [] : [...lines, { command, path, out }].slice(-50),
      path: next,
      history: [...history, command].slice(-100),
    };
    save(saved);
    index.current = saved.history.length;

    if (field.current) {
      field.current.value = "";
      field.current.focus({ preventScroll: true });
    }
  }
  const handled = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!ready || handled.current === initialCommand) return;
    handled.current = initialCommand;
    if (initialCommand && lines.at(-1)?.command !== initialCommand)
      run(initialCommand);
  }, [ready, initialCommand]);
  return (
    <div className="shell">
      <pre className="banner" role="img" aria-label="willos">
        {willosASCII}
      </pre>
      <p>
        Welcome to willos. Type <em>help</em> or choose a command.
      </p>
      <div className="tags">
        {[
          "help",
          "about",
          "experience",
          "notes",
          "projects",
          "contact",
          "theme",
          "clear",
          "gui",
        ].map((c) => (
          <button key={c} onClick={() => run(c)}>
            {c}
          </button>
        ))}
      </div>
      <div role="log">
        {lines.map((l, i) => (
          <div key={i}>
            <strong>will@willos {l.path} ❯ </strong>
            {l.command}
            {l.out.startsWith(heroASCII) && (
              <pre
                className="art"
                aria-label="ASCII portrait of William Newton"
              >
                {heroASCII}
              </pre>
            )}
            <pre
              className={
                l.out === nameASCII || l.out === willosASCII ? "art" : ""
              }
            >
              {(l.out.startsWith(heroASCII)
                ? l.out.slice(heroASCII.length).trimStart()
                : l.out
              )
                .split(/((?:https:\/\/|mailto:)[^\s]+|^\/projects\/[a-z-]+$)/m)
                .map((piece, j) =>
                  j % 2 ? (
                    <a key={j} href={piece}>
                      {piece}
                    </a>
                  ) : (
                    piece
                  ),
                )}
            </pre>
          </div>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(field.current!.value);
        }}
      >
        <label htmlFor="cmd">
          will@willos <em>{path}</em> ❯
        </label>
        <input
          id="cmd"
          ref={field}
          maxLength={300}
          autoCapitalize="off"
          autoComplete="off"
          spellCheck={false}
          aria-label="Terminal command"
          onKeyDown={(e) => {
            const f = e.currentTarget;
            if (e.key === "Tab" && f.value && !e.shiftKey) {
              const match = commands.find(
                (c) => c.startsWith(f.value) && c !== f.value,
              );
              if (match) {
                e.preventDefault();
                f.value = match + " ";
              }
            }
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              index.current = Math.max(
                0,
                Math.min(
                  history.length,
                  index.current + (e.key === "ArrowUp" ? -1 : 1),
                ),
              );
              f.value = history[index.current] || "";
            }
          }}
        />
      </form>
    </div>
  );
}
