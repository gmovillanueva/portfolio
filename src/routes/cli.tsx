import { pageHead } from "../seo";
import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { z } from "zod";
import { studies } from "../studies";
import Terminal from "../Terminal";
import { useMode } from "../navigation";
import { usePreferences } from "../store";

const readOnly = z.enum([
  "help",
  "about",
  "skills",
  "experience",
  "notes",
  "diagrams",
  "journal",
  "talk",
  "projects",
  "projects --personal",
  "contact",
  "resume",
  "github",
  "activity",
  "banner",
  "whoami",
  "neofetch",
  "sysinfo",
  "uses",
]);
export const Route = createFileRoute("/cli")({
  validateSearch: z.object({
    game: z.literal("snake").optional().catch(undefined),
    command: readOnly.optional().catch(undefined),
    study: z
      .string()
      .refine((id) => studies.some((s) => s.id === id))
      .optional()
      .catch(undefined),
  }),
  head: () => pageHead("/cli"),
  component: Cli,
});
function Cli() {
  const data = getRouteApi("__root__").useLoaderData();
  const { command, study, game } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { theme, changeTheme } = usePreferences();
  const { go } = useMode();
  return (
    <Terminal
      game={game}
      closeGame={() =>
        void navigate({
          search: (prev) => ({ ...prev, game: undefined }),
          replace: true,
        })
      }
      data={data}
      theme={theme}
      changeTheme={changeTheme}
      gui={(s) => go(false, s)}
      initialCommand={study ? "project " + study : command}
    />
  );
}
