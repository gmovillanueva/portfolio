import { useEffect, useReducer, useRef, useState } from "react";
import {
  columns,
  rows,
  points,
  update,
  newGame,
  type Direction,
} from "./snakeEngine";

const controls: Record<string, Direction> = {
  arrowup: "up",
  w: "up",
  arrowleft: "left",
  a: "left",
  arrowright: "right",
  d: "right",
  arrowdown: "down",
  s: "down",
};
const arrows = { up: "↑", left: "←", down: "↓", right: "→" } as const;
const rotation = { up: -90, left: 180, down: 90, right: 0 };
const labels = {
  ready: "Start",
  playing: "Pause",
  paused: "Resume",
  lost: "Try again",
  won: "Play again",
};
const messages = {
  ready: "Collect the pink bytes. Avoid the walls and your tail.",
  playing: "Arrow keys, WASD or swipe · Space to pause",
  paused: "Paused · Your bytes are safe.",
  lost: "Game over · That looked painful.",
  won: "Board cleared · Every last byte!",
};
const xy = (i: number) =>
  "translate(" +
  ((i % columns) * 20 + 10) +
  " " +
  (Math.floor(i / columns) * 20 + 10) +
  ")";

export default function Snake({ exit }: { exit: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | undefined>(undefined);
  const [game, dispatch] = useReducer(update, undefined, newGame);
  const [best, setBest] = useState(0);
  const score = points(game);
  const speed = Math.max(85, 190 - Math.floor(score / 30) * 10);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    try {
      setBest(Number(localStorage.getItem("willos.snake.best")) || 0);
    } catch {}
    const pause = () => dispatch({ type: "pause" });
    document.addEventListener("visibilitychange", pause);
    window.addEventListener("blur", pause);
    return () => {
      el.close();
      document.removeEventListener("visibilitychange", pause);
      window.removeEventListener("blur", pause);
    };
  }, []);
  useEffect(() => {
    if (score > best) {
      setBest(score);
      try {
        localStorage.setItem("willos.snake.best", String(score));
      } catch {}
    }
  }, [score, best]);
  useEffect(() => {
    if (game.phase !== "playing") return;
    const timer = setInterval(
      () => dispatch({ type: "tick", random: Math.random() }),
      speed,
    );
    return () => clearInterval(timer);
  }, [game.phase, speed]);
  const turn = (direction: Direction) => dispatch({ type: "turn", direction });
  return (
    <dialog
      ref={dialog}
      className="snake"
      aria-label="willos Snake"
      onCancel={(e) => {
        e.preventDefault();
        exit();
      }}
      onKeyDown={(e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (
          e.key === " " &&
          e.target instanceof Element &&
          e.target.closest(".snake-bar")
        )
          return;
        const key = e.key.toLowerCase();
        if (Object.hasOwn(controls, key)) {
          e.preventDefault();
          if (!e.repeat) turn(controls[key]);
        } else if (key === " " || key === "p") {
          e.preventDefault();
          if (!e.repeat) dispatch({ type: "toggle" });
        }
      }}
    >
      <div className="snake-bar">
        <strong>
          <em>~/</em>snake
        </strong>
        <button onClick={exit} aria-label="Exit Snake">
          Esc ×
        </button>
      </div>
      <div className="snake-stats">
        <span>
          Score <b>{String(score).padStart(4, "0")}</b>
        </span>
        <span>
          Best <b>{String(best).padStart(4, "0")}</b>
        </span>
      </div>
      <svg
        className="board"
        role="img"
        aria-label={"Snake board, score " + score}
        viewBox={"0 0 " + columns * 20 + " " + rows * 20}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerCancel={() => {
          start.current = undefined;
        }}
        onPointerUp={(e) => {
          if (!start.current) return;
          const dx = e.clientX - start.current.x,
            dy = e.clientY - start.current.y;
          start.current = undefined;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
          turn(
            Math.abs(dx) > Math.abs(dy)
              ? dx > 0
                ? "right"
                : "left"
              : dy > 0
                ? "down"
                : "up",
          );
        }}
      >
        <defs>
          <pattern
            id="dots"
            patternUnits="userSpaceOnUse"
            width="20"
            height="20"
          >
            <circle cx="10" cy="10" r="1.1" fill="var(--fg)" opacity=".18" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dots)" />
        {game.food >= 0 && (
          <g transform={xy(game.food)}>
            <circle r="10" fill="var(--pink)" opacity=".16" />
            <path
              d="M0 -8 3 -3 8 0 3 3 0 8 -3 3 -8 0 -3 -3Z"
              fill="var(--pink)"
            />
          </g>
        )}
        {game.body.slice(1).map((cell, i) => (
          <rect
            key={cell}
            transform={xy(cell)}
            x="-9"
            y="-9"
            width="18"
            height="18"
            rx="4"
            fill="var(--mint)"
            opacity={1 - (0.5 * (i + 1)) / game.body.length}
          />
        ))}
        <g
          transform={
            xy(game.body[0]) + " rotate(" + rotation[game.heading] + ")"
          }
        >
          <rect
            x="-9"
            y="-9"
            width="19"
            height="18"
            rx="5"
            fill="var(--gold)"
          />
          <circle cx="4" cy="-4" r="2" fill="var(--bg)" />
          <circle cx="4" cy="4" r="2" fill="var(--bg)" />
        </g>
      </svg>
      <p role="status">{messages[game.phase]}</p>
      <div className="snake-controls">
        <button
          className="primary"
          autoFocus
          onClick={() => dispatch({ type: "toggle" })}
        >
          {labels[game.phase]}
        </button>
        <div className="directions">
          {Object.entries(arrows).map(([dir, arrow]) => (
            <button
              key={dir}
              aria-label={"Move " + dir}
              disabled={game.phase !== "ready" && game.phase !== "playing"}
              onClick={() => turn(dir as Direction)}
            >
              {arrow}
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}
