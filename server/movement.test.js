const test = require("node:test");
const assert = require("node:assert/strict");
const { setMovementIntent, advanceMovement } = require("./movement");
const world = { width: 10000, height: 10000 };
const player = () => ({ x: 500, y: 500, floor: 1, status: {}, equipment: {} });
const free = () => false;

test("flood de comandos não aumenta distância por tempo", () => {
  function simulate(messages) {
    const p = player();
    for (let now = 80; now <= 800; now += 80) {
      for (let i = 0; i < messages; i++) setMovementIntent(p, 1, 0, now);
      advanceMovement(p, 80, now, world, free);
    }
    return p.x;
  }
  assert.equal(simulate(1), simulate(1000));
  assert.ok(Math.abs(simulate(1) - (500 + 800 * 18 / 55)) < 1e-8);
});
test("diagonal tem a mesma velocidade e destino não é ultrapassado", () => {
  const p = player();
  setMovementIntent(p, 1, 1, 0);
  advanceMovement(p, 80, 80, world, free);
  assert.ok(Math.abs(Math.hypot(p.x - 500, p.y - 500) - 80 * 18 / 55) < 1e-8);
  setMovementIntent(p, 1, 0, 80, { x: p.x + 2, y: p.y });
  const target = p.x + 2;
  advanceMovement(p, 80, 160, world, free);
  assert.equal(p.x, target);
});
test("parada, morte, expiração e entrada inválida interrompem movimento", () => {
  for (const mode of ["stop", "dead", "expire", "invalid"]) {
    const p = player();
    setMovementIntent(p, 1, 0, 0);
    if (mode === "stop") setMovementIntent(p, 0, 0, 0);
    if (mode === "dead") p.dead = true;
    if (mode === "invalid") setMovementIntent(p, Infinity, 0, 0);
    advanceMovement(p, 80, mode === "expire" ? 181 : 80, world, free);
    assert.equal(p.x, 500, mode);
  }
});
test("atrasos não provocam teleporte e passos não atravessam parede", () => {
  const p = player();
  setMovementIntent(p, 1, 0, 1000);
  advanceMovement(p, 5000, 1000, world, free);
  assert.ok(p.x <= 500 + 100 * 18 / 55 + 1e-8);
  const q = player();
  q.equipment.montaria = { speedBonus: 100 };
  setMovementIntent(q, 1, 0, 0);
  advanceMovement(q, 100, 100, world, (x) => x >= 520 && x <= 548);
  assert.ok(q.x < 520);
});
