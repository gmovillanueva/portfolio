import { useLocation, useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";

export function useMode() {
  const cli = useLocation({
    select: (location) => location.pathname === "/cli",
  });
  const navigate = useNavigate();
  const go = useCallback(
    (terminal: boolean, section = "") => {
      if (!cli && terminal) sessionStorage.guiY = String(window.scrollY);
      localStorage.mode = terminal ? "cli" : "gui";
      if (terminal) return navigate({ to: "/cli" });
      return navigate({ to: "/gui", hash: section }).then(() => {
        if (!section)
          window.scrollTo({
            top: Number(sessionStorage.guiY || 0),
            behavior: "instant",
          });
      });
    },
    [cli, navigate],
  );
  return { cli, go };
}
