import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { z } from "zod";
import Terminal from "../Terminal";
import { useMode } from "../navigation";
import { usePreferences } from "../store";

const readOnly = z.enum([
  "help",
  "about",
  "skills",
  "experience",
  "notes",
  "projects",
  "contact",
  "github",
  "banner",
  "whoami",
  "neofetch",
]);
export const Route = createFileRoute("/cli")({
  validateSearch: z.object({ command: readOnly.optional().catch(undefined) }),
  head: () => ({ meta: [{ title: "willos • William Newton" }] }),
  component: Cli,
});
function Cli() {
  const data = getRouteApi("__root__").useLoaderData();
  const { command } = Route.useSearch();
  const { theme, changeTheme } = usePreferences();
  const { go } = useMode();
  return (
    <Terminal
      data={data}
      theme={theme}
      changeTheme={changeTheme}
      gui={(s) => go(false, s)}
      initialCommand={command}
    />
  );
}
