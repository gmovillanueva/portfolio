export const manual: Record<string, string> = {
  snake:
    "snake — Collect bytes with arrows, WASD or swipes. Space pauses. Esc exits.",
  help: "help — List commands. Try man <command> for examples.",
  about: "about — Meet Will and see the ASCII portrait.",
  skills: "skills — Show the toolbox by topic.",
  experience: "experience — Show career history. Try ls ~/experience.",
  diagrams: "diagrams [name] — Browse interactive flows. Try diagrams workers.",
  journal:
    "journal [entry] — Browse engineering stories. Try journal checkout.",
  talk: "talk — Open the five-minute PostgreSQL walkthrough.",
  notes: "notes [topic] — Read an engineering note, e.g. notes workers.",
  projects:
    "projects [--featured | --personal | --category <name>] [--tech <tool>] [--language <name>] — Try projects --personal --tech react --language typescript. Run projects to reset filters.",
  project: "project <name> — Read a project brief, e.g. project billing.",
  contact: "contact — Show email and social links.",
  mail: "mail — Write to Will in a private draft. Esc returns to the shell.",
  resume: "resume [--download] — Read my résumé or download the PDF.",
  socials: "socials — GitHub and LinkedIn.",
  activity:
    "activity — Show recent public GitHub pushes, pull requests and releases.",
  github: "github — Show Will’s GitHub profile.",
  gui: "gui [section] — Return to the GUI or jump to a section, e.g. gui projects.",
  theme:
    "theme [ls | info [name] | set <name>] — List palettes, inspect colors or select one.",
  clear: "clear — Clear the visible output. History stays available.",
  history: "history — List previous commands in this tab.",
  echo: "echo <text> — Repeat your words.",
  banner: "banner [name] — Print the willos logo or Will’s name.",
  whoami: "whoami — Identify the visitor.",
  ls: "ls [path] — List files in a directory, e.g. ls ~/projects.",
  cd: "cd [path] — Change directory. Use .. to go up and ~ to go home.",
  pwd: "pwd — Print your virtual working directory.",
  cat: "cat <file> — Read a virtual file, e.g. cat ~/skills.txt.",
  tree: "tree — List all portfolio files.",
  neofetch: "neofetch — Show the portrait and live willos session.",
  sysinfo: "sysinfo — Inspect the current theme, directory and session uptime.",
  uses: "uses — Read about my development tools and workflow.",
  uname: "uname — Identify this simulated operating system.",
  date: "date — Display local time in your browser.",
  uptime: "uptime — Show how long this page has been running.",
  man: "man <command> — Read the manual, e.g. man find.",
  which: "which <command> — Locate a willos built-in.",
  open: "open <file|section> — Read a virtual file or visit a GUI section.",
  find: "find <text> — Search all virtual paths, e.g. find billing.",
  grep: "grep <word> [file] — Match lines ignoring case, e.g. grep python ~/skills.txt.",
  font: "font [12–22] — Set output size in pixels, e.g. font 17.",
};
export const commands = Object.keys(manual);
export function resolvePath(path: string, arg: string) {
  const parts =
    arg.startsWith("/") || arg.startsWith("~") ? [] : path.split("/").slice(1);
  for (const bit of arg.split("/")) {
    if (bit === "..") parts.pop();
    else if (bit && bit !== "." && bit !== "~") parts.push(bit);
  }
  return parts.join("/");
}

export function complete(
  input: string,
  path: string,
  dirs: string[],
  files: string[],
  groups: Record<string, string[]>,
) {
  if (!input.trim()) return [];
  const split = input.lastIndexOf(" ") + 1;
  const start = input.slice(0, split);
  const prefix = input.slice(split);
  const cmd = input.split(" ")[0];
  if (!start)
    return commands
      .filter((c) => c.startsWith(prefix) && c !== prefix)
      .map((c) => c + " ");
  const options = Object.hasOwn(groups, start.trim())
    ? groups[start.trim()]
    : [];
  const matches = options
    .filter((o) => o.startsWith(prefix) && o !== prefix)
    .map((o) => start + o);
  if (
    ["cat", "cd", "ls", "open"].includes(cmd) ||
    (cmd === "grep" && start.trim().includes(" "))
  ) {
    const base = prefix.slice(0, prefix.lastIndexOf("/") + 1);
    const folder = resolvePath(path, base);
    const root = folder ? folder + "/" : "";
    const entries = cmd === "cd" || cmd === "ls" ? dirs : [...dirs, ...files];
    for (const entry of entries) {
      if (!entry.startsWith(root)) continue;
      const name = entry.slice(root.length);
      if (!name || name.includes("/")) continue;
      const choice = base + name + (dirs.includes(entry) ? "/" : "");
      if (choice.startsWith(prefix) && choice !== prefix)
        matches.push(start + choice);
    }
  }
  return matches;
}

// Suggest a single edit or transposition, never execute the correction.
export function suggest(word: string) {
  return commands.find((c) => {
    if (Math.abs(c.length - word.length) > 1) return false;
    const i = [...c].findIndex((v, i) => v !== word[i]);
    if (i < 0) return true;
    return (
      c.slice(i + 1) === word.slice(i + 1) ||
      c.slice(i + 1) === word.slice(i) ||
      c.slice(i) === word.slice(i + 1) ||
      (c[i] === word[i + 1] &&
        c[i + 1] === word[i] &&
        c.slice(i + 2) === word.slice(i + 2))
    );
  });
}

export function parseCommand(raw: string) {
  const command = raw.trim();
  const [cmd, ...args] = command.split(/\s+/);
  return { command, cmd, args, arg: args.join(" ") };
}
