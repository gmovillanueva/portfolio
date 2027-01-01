export const defaultFilters = { category: "", technology: "", language: "" };
export type Filters = typeof defaultFilters;
export const keys = Object.keys(defaultFilters) as (keyof Filters)[];
type Entry = {
  name: string;
  title?: string;
  tech: string[];
  personal?: boolean;
  category?: string;
};
const languages = new Set([
  "C++",
  "C#",
  "TypeScript",
  "JavaScript",
  "Ruby",
  "Lua",
  "Python",
  "SQL",
  "Go",
  "Rust",
  "Java",
  "PHP",
  "C",
  "Bash",
]);
function facets(p: Entry) {
  const language = p.tech.filter((t) => languages.has(t));
  if (p.tech.includes("Ruby on Rails") && !language.includes("Ruby"))
    language.push("Ruby");
  const category =
    p.category ??
    (p.title ? "Case studies" : p.personal ? "Personal" : "Collaborations");
  return {
    category: [category],
    technology: p.tech.filter((t) => !languages.has(t)),
    language,
  };
}
export function choices(entries: Entry[]) {
  const all = entries.map(facets);
  return Object.fromEntries(
    keys.map((key) => [key, [...new Set(all.flatMap((e) => e[key]))].sort()]),
  ) as Record<keyof Filters, string[]>;
}
export function matches(p: Entry, filters: Filters, query = "") {
  const tags = facets(p);
  return (
    keys.every((k) => !filters[k] || tags[k].includes(filters[k])) &&
    [p.name, p.title, ...p.tech, ...tags.language]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );
}
export const token = (s: string) => s.toLowerCase().replaceAll(" ", "-");
export function parseFilters(
  args: string[],
  options: ReturnType<typeof choices>,
) {
  const filters = { ...defaultFilters };
  for (let i = 0; i < args.length; i++) {
    const flag = args[i];
    if (flag === "--featured" || flag === "--personal") {
      if (filters.category) return null;
      filters.category = flag === "--featured" ? "Case studies" : "Personal";
      continue;
    }
    const key = keys.find(
      (k) => flag === "--" + k || (flag === "--tech" && k === "technology"),
    );
    if (!key || filters[key]) return null;
    const start = ++i;
    while (i + 1 < args.length && !args[i + 1].startsWith("--")) i++;
    const value = token(args.slice(start, i + 1).join(" "));
    const match = options[key].find((o) => token(o) === value);
    if (!match) return null;
    filters[key] = match;
  }
  return filters;
}
