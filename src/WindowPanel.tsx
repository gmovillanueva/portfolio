import { useRef, useState, useEffect, type ReactNode } from "react";

type Mode = "normal" | "minimized" | "expanded" | "closed";

export function WindowPanel({
  name,
  title,
  className,
  children,
}: {
  name: string;
  title: string;
  className: string;
  children: ReactNode;
}) {
  const [mode, setMode] = useState<Mode>("normal");
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const focus = useRef<string | null>(null);
  const expanded = mode === "expanded";
  const minimized = mode === "minimized";
  function change(next: Mode, target: string) {
    focus.current = target;
    setMode(next);
  }
  useEffect(() => {
    if (expanded) dialog.current?.showModal();
    if (focus.current)
      frame.current
        ?.querySelector<HTMLButtonElement>("." + focus.current)
        ?.focus({ preventScroll: true });
    focus.current = null;
  }, [mode, expanded]);

  const actions = [
    {
      id: "close",
      label: "Close",
      symbol: "×",
      activate: () => change("closed", "reopen"),
    },
    {
      id: "minimize",
      label: minimized ? "Restore" : "Minimize",
      symbol: minimized ? "+" : "−",
      activate: () => change(minimized ? "normal" : "minimized", "minimize"),
    },
    {
      id: "expand",
      label: expanded ? "Exit expanded" : "Expand",
      symbol: expanded ? "↙" : "↗",
      activate: () => change(expanded ? "normal" : "expanded", "expand"),
    },
  ];
  const content = (
    <>
      <div className="titlebar">
        {actions.map((a) => (
          <button
            key={a.id}
            className={a.id}
            aria-label={a.label + " " + name}
            title={a.label + " " + name}
            onClick={a.activate}
          >
            {a.symbol}
          </button>
        ))}
        <span>{title}</span>
      </div>
      {!minimized && children}
    </>
  );
  return (
    <div className={"window-panel " + className} ref={frame}>
      {mode === "closed" ? (
        <button className="reopen" onClick={() => change("normal", "close")}>
          ↺ Reopen {name}
        </button>
      ) : expanded ? (
        <dialog
          ref={dialog}
          aria-label={"Expanded " + name}
          onCancel={(e) => {
            e.preventDefault();
            change("normal", "expand");
          }}
        >
          {content}
        </dialog>
      ) : (
        content
      )}
    </div>
  );
}
