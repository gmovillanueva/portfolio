import { useLocation, useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { useWorkspace } from "./store";
import { studies } from "./studies";

export const sections = ["about", "experience", "projects", "contact"] as const;
export function activeSection() {
  if (
    window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 2 &&
    document.getElementById("contact")
  )
    return "contact";
  const top =
    (document.querySelector("header")?.getBoundingClientRect().bottom ?? 0) +
    window.innerHeight * 0.18;
  return ([...sections.slice(0, 3), "activity", "contact"] as const)
    .filter(
      (id) =>
        (document.getElementById(id)?.getBoundingClientRect().top ??
          Infinity) <= top,
    )
    .at(-1);
}
export function useMode() {
  const cli = useLocation({
    select: (location) => location.pathname === "/cli",
  });
  const navigate = useNavigate();
  const go = useCallback(
    async (terminal: boolean, section = "") => {
      localStorage.mode = terminal ? "cli" : "gui";
      if (terminal) {
        const study = studies.find(
          (s) => location.pathname === "/projects/" + s.id,
        )?.id;
        const page = (
          ["diagrams", "journal", "talk", "resume", "uses"] as const
        ).find((name) => location.pathname === "/" + name);
        const params = new URLSearchParams(location.search);
        const command =
          page ?? sections.find((s) => s === section) ?? activeSection();
        useWorkspace.setState({
          spot: {
            page,
            example: params.get("example") ?? undefined,
            entry: params.get("entry") ?? undefined,
            slide: Number(params.get("slide")) || undefined,
            section: command,
            study,
            y: window.scrollY,
          },
        });
        await navigate({ to: "/cli", search: { command, study } });
        return;
      }
      const spot = useWorkspace.getState().spot;
      if (!section && spot?.page) {
        if (spot.page === "talk")
          await navigate({ to: "/talk", search: { slide: spot.slide } });
        else if (spot.page === "journal")
          await navigate({ to: "/journal", search: { entry: spot.entry } });
        else if (spot.page === "diagrams")
          await navigate({
            to: "/diagrams",
            search: { example: spot.example },
          });
        else await navigate({ to: spot.page === "uses" ? "/uses" : "/resume" });
        requestAnimationFrame(() =>
          window.scrollTo({ top: spot.y, behavior: "instant" }),
        );
        return;
      }
      if (!section && spot?.section && spot.y === 0) section = spot.section;
      if (section) {
        await navigate({ to: "/gui", hash: section });
        document.getElementById(section)?.focus({ preventScroll: true });
        return;
      }
      if (spot?.study)
        await navigate({ to: "/projects/$slug", params: { slug: spot.study } });
      else await navigate({ to: "/gui" });
      const path = spot?.study ? "/projects/" + spot.study : "/gui";
      requestAnimationFrame(() => {
        if (location.pathname === path && !location.hash)
          window.scrollTo({ top: spot?.y ?? 0, behavior: "instant" });
      });
    },
    [navigate],
  );
  return { cli, go };
}
