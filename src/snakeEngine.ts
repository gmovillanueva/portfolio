export const columns = 19,
  rows = 17;
export const vectors = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
} as const;
export type Direction = keyof typeof vectors;
type Phase = "ready" | "playing" | "paused" | "lost" | "won";
export type Game = {
  body: number[];
  heading: Direction;
  turns: Direction[];
  food: number;
  phase: Phase;
};
const start = Math.floor(rows / 2) * columns + 7;
export function newGame(): Game {
  return {
    body: [start, start - 1, start - 2, start - 3],
    food: start + 6,
    heading: "right",
    turns: [],
    phase: "ready",
  };
}
export function points(game: Game) {
  return (game.body.length - 4) * 10;
}

type Action =
  | { type: "tick"; random: number }
  | { type: "turn"; direction: Direction }
  | { type: "toggle" | "pause" };
export function update(game: Game, action: Action): Game {
  const { phase, turns, heading, body, food } = game;
  if (action.type === "pause")
    return phase === "playing" ? { ...game, phase: "paused" } : game;
  if (action.type === "toggle") {
    if (phase === "lost" || phase === "won")
      return { ...newGame(), phase: "playing" };
    return { ...game, phase: phase === "playing" ? "paused" : "playing" };
  }
  if (action.type === "turn") {
    if ((phase !== "ready" && phase !== "playing") || turns.length >= 2)
      return game;
    const previous = turns.at(-1) ?? heading;
    const dir = action.direction;
    if (previous === dir)
      return phase === "ready" ? { ...game, phase: "playing" } : game;
    if (
      vectors[previous][0] === -vectors[dir][0] &&
      vectors[previous][1] === -vectors[dir][1]
    )
      return game;
    return { ...game, phase: "playing", turns: [...turns, dir] };
  }
  if (action.type !== "tick" || phase !== "playing") return game;
  const direction = turns[0] ?? heading;
  const [dx, dy] = vectors[direction];
  const x = (body[0] % columns) + dx,
    y = Math.floor(body[0] / columns) + dy;
  const head = y * columns + x;
  const eats = head === food;
  // The tail moves out of the way on a normal step.
  const remaining = eats ? body : body.slice(0, -1);
  if (x < 0 || x >= columns || y < 0 || y >= rows || remaining.includes(head))
    return { ...game, phase: "lost" };
  const next = {
    ...game,
    heading: direction,
    body: [head, ...remaining],
    turns: turns.slice(1),
  };
  if (!eats) return next;
  const occupied = new Set(next.body);
  const empty = Array.from({ length: columns * rows }, (_, i) => i).filter(
    (i) => !occupied.has(i),
  );
  if (!empty.length) return { ...next, food: -1, phase: "won" };
  return { ...next, food: empty[Math.floor(action.random * empty.length)] };
}
