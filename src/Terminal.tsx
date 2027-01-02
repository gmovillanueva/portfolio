import { MailDialog } from "./Contact";
import { Activity } from "./Activity";
import {
  choices as archiveChoices,
  keys,
  matches,
  parseFilters,
  token,
} from "./archive";
import { usePreferences } from "./store";
import { SystemInfo } from "./SystemInfo";
import { entries } from "./journal";
import { usesText } from "./uses";
import { resumeText } from "./resume";
import Snake from "./Snake";
import { studies, studyPath } from "./studies";
import { ShellEffect, type Effect } from "./ShellEffect";
import { useCallback, useEffect, useRef, useState } from "react";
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
import { useShell, useWorkspace, setDraft } from "./store";
import { mapThemeInfo } from "./themeInterface";
import { themes } from "./allThemes";
import { heroASCII, nameASCII, willosASCII } from "./ascii";
import {
  parseCommand,
  commands,
  manual,
  complete,
  resolvePath,
  suggest,
} from "./shell";
import { sections } from "./navigation";

export default function Terminal({
  data,
  initialCommand,
  game,
  closeGame,
  theme,
  changeTheme,
  gui,
}: {
  data: Portfolio;
  initialCommand?: string;
  game?: "snake";
  closeGame: () => void;
  theme: string;
  changeTheme: (key: string) => void;
  gui: (s?: string) => void;
}) {
  const [composing, setComposing] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [effect, setEffect] = useState<Effect>();
  const dismiss = useCallback(() => setEffect(undefined), []);
  const draft = useWorkspace((s) => s.draft);
  const [font, setFont] = useState<number>();
  const [choices, setChoices] = useState<string[]>([]);
  function type(value: string) {
    setDraft(value);
    setChoices([]);
  }
  const { session, restore, ready, save } = useShell();
  const { lines, path, history } = session;
  const field = useRef<HTMLInputElement>(null),
    index = useRef(0);
  useEffect(() => {
    restore();
    const size = Number(localStorage.getItem("font"));
    if (Number.isInteger(size) && size >= 12 && size <= 22) setFont(size);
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
          [j.title + " @ " + j.company, j.period, j.detail]
            .filter(Boolean)
            .join("\n"),
        )
        .join("\n\n") +
      "\n\n" +
      review +
      "\n\nRun notes to explore the engineering decisions.",
    "uses.txt": usesText,
    "resume.txt": resumeText,
    "resume.pdf": "/resume.pdf",
    "contact.txt": ["mailto:" + email, github, linkedin, "/resume"].join("\n"),
  };
  data.jobs.forEach((j) => {
    files["experience/" + slug(j.company + "-" + j.title) + ".txt"] = [
      j.title + " @ " + j.company,
      j.period,
      j.detail,
    ]
      .filter(Boolean)
      .join("\n");
  });
  for (const note of notes)
    files["notes/" + note.id + ".txt"] = note.title + "\n" + note.text;
  const projects = [
    ...studies.map((s) => ({ ...s, link: studyPath(s.id) })),
    ...data.projects,
  ];
  const options = archiveChoices(projects);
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
  const dirs = [
    "",
    "notes",
    "experience",
    "projects",
    ...names.map((n) => "projects/" + n),
  ];
  const resolve = (arg: string) => resolvePath(path, arg);
  function autocomplete() {
    const items = complete(draft, path, dirs, Object.keys(files), {
      gui: [...sections],
      open: [...sections],
      project: names,
      projects: [
        "--featured",
        "--personal",
        "--category ",
        "--tech ",
        "--language ",
      ],
      "projects --category": options.category.map(token),
      "projects --tech": options.technology.map(token),
      "projects --language": options.language.map(token),
      resume: ["--download"],
      journal: entries.map((e) => e.id),
      diagrams: studies.map((s) => s.id),
      notes: notes.map((n) => n.id),
      man: commands,
      which: commands,
      theme: ["ls", "info ", "set "],
      "theme info": Object.keys(themes),
      "theme set": Object.keys(themes),
      banner: ["name"],
    });
    if (items.length === 1) type(items[0]);
    else setChoices(items);
    return items.length > 0;
  }
  function run(raw: string, automatic = false, keepDraft = false) {
    const { command, cmd, args, arg } = parseCommand(raw);
    if (!command) return;
    let next = path;
    function output(): string {
      switch (cmd) {
        case "help":
          return (
            commands.map((c) => manual[c]).join("\n") +
            "\n\nTab completes names and paths. ↑ ↓ recall history. Ctrl+L clears output. Ctrl+C cancels a draft. Use man <command> for help. Try “coffee”."
          );
        case "about":
          return (
            heroASCII + "\nHello, fellow coffee drinker!\n" + files["about.txt"]
          );
        case "whoami":
          return "That is a good question. Who are you?\nguest — curious human with excellent taste in terminals.";
        case "uses":
          return usesText;
        case "sysinfo":
        case "neofetch":
          return "willos · " + themes[theme].name + " · " + path + " · /uses";
        case "talk":
          return "One page, two queries · 5 min\nA billing investigation with synthetic PostgreSQL measurements.\n/talk";
        case "journal": {
          const entry = entries.find((e) => e.id === arg);
          if (entry)
            return [
              entry.title,
              ...entry.paragraphs,
              "/journal?entry=" + entry.id,
            ].join("\n\n");
          return (
            entries.map((e) => e.id + " — " + e.title).join("\n") +
            "\nTry journal checkout or talk\n/journal"
          );
        }
        case "diagrams": {
          const example = studies.find((s) => s.id === arg);
          if (example)
            return example.title + "\n/diagrams?example=" + example.id;
          return (
            studies.map((s) => s.id + " — " + s.title).join("\n") +
            "\n/diagrams"
          );
        }
        case "notes":
          return files["notes/" + arg + ".txt"] ?? files["notes.txt"];
        case "skills":
        case "experience":
          return files[cmd + ".txt"];
        case "contact":
          return files["contact.txt"] + "\nRun mail to write a message.";
        case "mail":
          if (arg || automatic) return manual.mail;
          setComposing(true);
          return "Draft opened. Esc returns to the shell.";
        case "resume":
          if (!arg) return resumeText;
          if (arg !== "--download") return manual.resume;
          if (!automatic) {
            const link = document.createElement("a");
            link.href = "/resume.pdf";
            link.download = "William-Newton-Resume.pdf";
            link.click();
          }
          return "William Newton · PDF\n/resume.pdf";
        case "man":
          return Object.hasOwn(manual, arg)
            ? manual[arg]
            : "Try man <command>, e.g. man projects.";
        case "which":
          return Object.hasOwn(manual, arg)
            ? arg + " is a willos built-in."
            : "Unknown command. Try help.";
        case "socials":
          return github + "\n" + linkedin;
        case "uname":
          return "willos · browser shell";
        case "date":
          return new Date().toLocaleString();
        case "uptime":
          return (
            "Page uptime · " + Math.floor(performance.now() / 1000) + " seconds"
          );
        case "font": {
          const size = Number(arg);
          if (!Number.isInteger(size) || size < 12 || size > 22)
            return manual.font;
          setFont(size);
          localStorage.setItem("font", String(size));
          return "Font size · " + size + "px";
        }
        case "find":
          return arg
            ? Object.keys(files)
                .filter((f) => f.toLowerCase().includes(arg.toLowerCase()))
                .map((f) => "~/" + f)
                .join("\n") || "No matching paths."
            : manual.find;
        case "grep": {
          if (!arg || args.length > 2) return manual.grep;
          const [word, file] = args;
          const target = file ? resolve(file) : undefined;
          if (target !== undefined && !Object.hasOwn(files, target))
            return "File not found.";
          return (
            Object.entries(files)
              .filter(([name]) => target === undefined || name === target)
              .flatMap(([name, body]) =>
                body
                  .split("\n")
                  .filter((line) =>
                    line.toLowerCase().includes(word.toLowerCase()),
                  )
                  .map((line) => "~/" + name + " · " + line),
              )
              .join("\n") || "No matching lines."
          );
        }
        case "github":
          return github;
        case "activity":
          return github;
        case "projects": {
          const stored = usePreferences.getState();
          const filters =
            automatic && !arg ? stored.filters : parseFilters(args, options);
          if (!filters) return manual.projects;
          const query = automatic && !arg ? stored.query : "";
          if (!automatic) usePreferences.setState({ filters, query });
          const visible = projects.filter((p) => matches(p, filters, query));
          const description = [query, ...keys.map((k) => filters[k])]
            .filter(Boolean)
            .join(" · ");
          const heading = description
            ? description + " (" + visible.length + ")\n"
            : "";
          return (
            heading +
            (visible
              .map(
                (p) =>
                  slug(p.name) +
                  " — " +
                  p.description +
                  "\n" +
                  (p.link || p.repo || ""),
              )
              .join("\n\n") || "No matching projects.") +
            "\n\nTry project <name> or projects --personal"
          );
        }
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
        case "open":
        case "cat": {
          if (cmd === "open" && sections.some((section) => section === arg)) {
            gui(arg);
            return "Opening GUI…";
          }
          const filename = resolve(arg);
          return Object.hasOwn(files, filename)
            ? files[filename]
            : "File not found. Try tree.";
        }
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
          if (args[0] === "info") {
            const selected = args[1] ?? theme;
            if (!Object.hasOwn(themes, selected) || args.length > 2)
              return manual.theme;
            return Object.entries(mapThemeInfo(themes[selected]))
              .map(([label, value]) => label.padEnd(13) + " " + value)
              .join("\n");
          }
          if (arg === "ls")
            return Object.entries(themes)
              .map(([id, t]) => id.padEnd(22) + t.name)
              .join("\n");
          const key = args[0] === "set" ? args[1] : arg;
          if (key && Object.hasOwn(themes, key)) {
            changeTheme(key);
            return "Theme set to " + key;
          }
          return (
            "Current theme: " +
            theme +
            "\nUse theme ls, theme info or theme set <name>\n" +
            Object.keys(themes).join("  ")
          );
        }
        case "snake":
          dismiss();
          setPlaying(true);
          return "Collect the pink bytes. Esc returns to your shell.";
        case "sl":
          setEffect("sl");
          return "All aboard! Next stop, ls.";
        case "matrix":
          setEffect(effect === "matrix" ? undefined : "matrix");
          return "Digital rain toggled. Press Esc to stop.";
        case "coffee":
          setEffect("coffee");
          return "    ( (\n     ) )\n  ┌─────┐_\n  │  W  │ )\n  └─────┘\nCaffeine installed successfully.";
        case "vim":
          return "You escaped Vim on the first try. Nobody will believe you.";
        case "sudo":
          if (arg === "rm -rf /") {
            setEffect("panic");
            return "Nice try. Zero files harmed in this simulation.";
          }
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
          dismiss();
          return "";
        default:
          const hint = suggest(cmd);
          return hint
            ? "Command not found. Did you mean " + hint + "?"
            : "Command not found. Try help.";
      }
    }
    if (!automatic && cmd === "activity")
      useWorkspace.setState({ spot: { section: "activity", y: 0 } });
    if (!automatic && sections.some((s) => s === cmd))
      useWorkspace.setState({ spot: { section: cmd, y: 0 } });
    if (!automatic && !arg && (cmd === "uses" || cmd === "resume"))
      useWorkspace.setState({ spot: { page: cmd, y: 0 } });
    if (!automatic && (cmd === "journal" || cmd === "talk"))
      useWorkspace.setState({
        spot: { page: cmd, entry: entries.find((e) => e.id === arg)?.id, y: 0 },
      });
    if (!automatic && cmd === "diagrams")
      useWorkspace.setState({
        spot: {
          page: "diagrams",
          example: studies.find((s) => s.id === arg)?.id,
          y: 0,
        },
      });
    const out = output();
    // Keep accidental mail arguments out of the transcript and history.
    const recorded = cmd === "mail" ? "mail" : command;
    const saved = {
      lines:
        cmd === "clear"
          ? []
          : [...lines, { command: recorded, path, out }].slice(-50),
      path: next,
      history: [...history, recorded].slice(-100),
    };
    save(saved);
    index.current = saved.history.length;

    if (!automatic && !keepDraft && field.current) {
      type("");
      field.current.focus({ preventScroll: true });
    }
  }
  const handled = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!ready || handled.current === initialCommand) return;
    handled.current = initialCommand;
    if (
      initialCommand &&
      (initialCommand === "projects" ||
        lines.at(-1)?.command !== initialCommand)
    )
      run(initialCommand, true);
  }, [ready, initialCommand]);
  const activity = lines
    .map((l) => l.command.split(/\s+/)[0] === "activity")
    .lastIndexOf(true);
  const panel = lines
    .map((l) => l.command === "sysinfo" || l.command === "neofetch")
    .lastIndexOf(true);
  return (
    <div
      className="shell"
      style={{ fontSize: font }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !window.getSelection()?.toString())
          field.current?.focus();
      }}
    >
      <div className="shell-intro">
        <pre className="banner" role="img" aria-label="willos">
          {willosASCII}
        </pre>
        <div className="identity">
          <h1>
            William Newton<span className="sr-only"> — willos terminal</span>
          </h1>
          <span>Senior Software Engineer</span>
          <small>
            <span aria-hidden="true">●</span> {themes[theme].name} ·{" "}
            {font ? font + "px" : "JetBrains Mono"}
          </small>
        </div>
      </div>
      <p className="welcome">
        <em>A wild user has appeared!</em> Welcome to willos.
      </p>
      <div className="launchers">
        {(
          [
            ["Profile", ["about", "experience", "resume", "contact"]],
            ["Work", ["projects", "diagrams", "journal", "activity"]],
            ["Toolkit", ["uses", "notes", "sysinfo", "theme"]],
            ["Shell", ["help", "clear", "snake", "gui"]],
          ] as const
        ).map(([label, items]) => (
          <div role="group" aria-label={label} key={label}>
            <span>{label}</span>
            {items.map((c) => (
              <button
                key={c}
                title={manual[c]}
                onClick={() => run(c, false, true)}
              >
                {c}
              </button>
            ))}
          </div>
        ))}
      </div>
      {composing && (
        <MailDialog
          close={() => {
            setComposing(false);
            field.current?.focus({ preventScroll: true });
          }}
        />
      )}
      {(playing || game === "snake") && (
        <Snake
          exit={() => {
            setPlaying(false);
            if (game) closeGame();
            requestAnimationFrame(() =>
              field.current?.focus({ preventScroll: true }),
            );
          }}
        />
      )}
      {effect && <ShellEffect effect={effect} dismiss={dismiss} />}
      <div role="log" aria-label="Terminal output">
        {lines.map((l, i) => (
          <div key={i}>
            <strong>will@willos {l.path} ❯ </strong>
            <span className="token">{l.command.split(" ")[0]}</span>
            {l.command.slice(l.command.split(" ")[0].length)}
            {i === activity ? (
              <Activity />
            ) : i === panel ? (
              <SystemInfo theme={theme} path={path} font={font} />
            ) : (
              <>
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
                    l.out === nameASCII
                      ? "art name-art"
                      : l.out === willosASCII
                        ? "art"
                        : ""
                  }
                >
                  {(l.out.startsWith(heroASCII)
                    ? l.out.slice(heroASCII.length).trimStart()
                    : l.out
                  )
                    .split(
                      /((?:https:\/\/|mailto:)[^\s]+|^\/projects\/[a-z-]+$|^\/diagrams(?:\?example=[a-z-]+)?$|^\/journal(?:\?entry=[a-z-]+)?$|^\/talk$|^\/uses$|^\/resume(?:\.pdf)?$)/m,
                    )
                    .map((piece, j) =>
                      j % 2 ? (
                        <a key={j} href={piece}>
                          {piece}
                        </a>
                      ) : /^projects(?:\s|$)/.test(l.command) ? (
                        <span key={j}>
                          {piece
                            .split(/^([a-z0-9-]+ — )/gm)
                            .map((segment, index) =>
                              index % 2 ? (
                                <b key={index}>{segment}</b>
                              ) : (
                                segment
                              ),
                            )}
                        </span>
                      ) : (
                        piece
                      ),
                    )}
                </pre>
              </>
            )}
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
          value={draft}
          onChange={(e) => type(e.target.value)}
          placeholder="Type help to start"
          maxLength={300}
          autoCapitalize="off"
          autoCorrect="off"
          enterKeyHint="send"
          autoComplete="off"
          spellCheck={false}
          aria-label="Terminal command"
          aria-describedby="completion-hint"
          onKeyDown={(e) => {
            const f = e.currentTarget;
            if (e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey) {
              if (e.key === "l") {
                e.preventDefault();
                dismiss();
                save({ ...session, lines: [] });
                return;
              }
              if (
                e.key === "c" &&
                draft &&
                f.selectionStart === f.selectionEnd &&
                !window.getSelection()?.toString()
              ) {
                e.preventDefault();
                save({
                  ...session,
                  lines: [...lines, { command: "^C", path, out: "" }].slice(
                    -50,
                  ),
                });
                type("");
                index.current = history.length;
                return;
              }
            }
            if (e.key === "Tab" && f.value && !e.shiftKey && !choices.length) {
              if (autocomplete()) e.preventDefault();
            }
            if (e.key === "Escape") setChoices([]);
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              index.current = Math.max(
                0,
                Math.min(
                  history.length,
                  index.current + (e.key === "ArrowUp" ? -1 : 1),
                ),
              );
              type(history[index.current] || "");
            }
          }}
        />
        <button
          type="button"
          className="complete"
          onClick={() => {
            autocomplete();
            field.current?.focus();
          }}
        >
          Tab
        </button>
      </form>
      <span id="completion-hint" className="sr-only">
        Tab completes commands. When suggestions appear, press Tab again to move
        to the controls.
      </span>
      <span className="sr-only" role="status">
        {choices.length ? choices.length + " suggestions available" : ""}
      </span>
      {choices.length > 0 && (
        <div className="tags" role="group" aria-label="Completions">
          {choices.map((choice) => (
            <button
              key={choice}
              onClick={() => {
                type(choice);
                field.current?.focus();
              }}
            >
              {choice}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
