import { useEffect } from "react";

export type Effect = "coffee" | "matrix" | "sl" | "panic";

const labels = {
  coffee: "Coffee break",
  matrix: "willos digital rain",
  sl: "The sl express",
  panic: "Simulated kernel panic",
};
const train = [
  "                (  )  ( )",
  "      ____      ( )       ",
  "     | [] |___  ||  ________",
  "   __|____|___|_||_| willos |",
  "  /_O___O___O___O_  O_____O_",
].join("\n");

export function ShellEffect({
  effect,
  dismiss,
}: {
  effect: Effect;
  dismiss: () => void;
}) {
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", key);
    const timer = effect === "matrix" ? undefined : setTimeout(dismiss, 4200);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", key);
    };
  }, [effect, dismiss]);
  return (
    <aside className={"effect " + effect} aria-label={labels[effect]}>
      <button onClick={dismiss}>Close ×</button>
      {effect === "matrix" && (
        <div className="rain" aria-hidden="true">
          {Array.from({ length: 36 }, (_, i) => (
            <span
              key={i}
              style={{
                animationDelay: (-(i * 0.57) % 7) + "s",
                animationDuration: 4 + (i % 6) + "s",
              }}
            >
              {i % 3 === 0 ? "0101willos01" : "10101100101011001"}
            </span>
          ))}
        </div>
      )}
      {effect === "sl" && <pre aria-hidden="true">{train}</pre>}
      {effect === "coffee" && (
        <pre aria-hidden="true">
          <span>{"  ( (\n   ) )"}</span>
          {"\n ┌─────┐_\n │  W  │ )\n └─────┘"}
        </pre>
      )}
      {effect === "panic" && (
        <p>
          willos kernel panic
          <br />
          Missing dependency: more coffee.
          <br />
          Your files are fine.
        </p>
      )}
    </aside>
  );
}
