import assert from "node:assert/strict";
import test from "node:test";
import { columns, rows, points, newGame, update } from "../src/snakeEngine.ts";
const toggle = (game) => update(game, { type: "toggle" });
const turn = (game, direction) => update(game, { type: "turn", direction });
const tick = (game) => update(game, { type: "tick", random: 0 });
test("Snake waits to start, grows, pauses and restarts", () => {
  let game = newGame();
  assert.equal(tick(game), game);
  game = toggle(game);
  for (let i = 0; i < 6; i++) game = tick(game);
  assert.equal(points(game), 10);
  assert.equal(game.body.length, 5);
  assert.ok(!game.body.includes(game.food));
  const paused = update(game, { type: "pause" });
  assert.equal(tick(paused), paused);
  game = toggle(paused);
  for (let i = 0; i < 6; i++) game = tick(game);
  assert.equal(game.phase, "lost");
  assert.deepEqual(toggle(game), toggle(newGame()));
});
test("Turn queue blocks instant reversal and accepts two corners", () => {
  const game = toggle(newGame());
  assert.equal(turn(game, "left"), game);
  const queued = turn(turn(game, "up"), "left");
  assert.equal(tick(tick(queued)).body[0], game.body[0] - columns - 1);
});
test("A vacating tail is safe, a body hit ends play, and the last byte wins", () => {
  const game = { ...toggle(newGame()), body: [0, columns, columns + 1, 1] };
  assert.equal(tick(game).phase, "playing");
  assert.equal(tick({ ...game, body: [...game.body, 2] }).phase, "lost");
  const full = Array.from(
    { length: rows * columns - 1 },
    (_, i) => rows * columns - 2 - i,
  );
  const won = tick({ ...game, body: full, food: rows * columns - 1 });
  assert.equal(won.phase, "won");
  assert.equal(won.food, -1);
});
