const test = require("node:test");
const assert = require("node:assert/strict");
const {
  HUNTING_TASKS,
  normalizeHuntingTasks,
  startHuntingTask,
  cancelHuntingTask,
  recordTaskKill,
  claimHuntingTask,
  consumeBossToken,
  serializeHuntingTasksForClient,
} = require("./tasks");

test("tasks repetíveis cobrem os 10 andares e exigem nível mínimo", () => {
  assert.equal(HUNTING_TASKS.length, 10);
  const initial = normalizeHuntingTasks();
  const blocked = startHuntingTask(initial, "task-floor-3", 5);
  assert.equal(blocked.ok, false);
  const started = startHuntingTask(initial, "task-floor-1", 1);
  assert.equal(started.ok, true);
  assert.equal(started.state.activeTaskId, "task-floor-1");
  assert.equal(started.state.progress, 0);
});

test("progresso de task conta apenas monstros do andar e tipo corretos e libera selo do boss ao resgatar", () => {
  let state = startHuntingTask(normalizeHuntingTasks(), "task-floor-1", 2).state;

  // Monstro de andar errado não conta
  let res = recordTaskKill(state, { floor: 2, kind: "boar" });
  assert.equal(res.updated, false);
  state = res.state;

  // Monstro de tipo errado não conta
  res = recordTaskKill(state, { floor: 1, kind: "spider" });
  assert.equal(res.updated, false);
  state = res.state;

  // Abate 15 alvos válidos
  for (let i = 0; i < 15; i += 1) {
    res = recordTaskKill(state, { floor: 1, kind: i % 2 === 0 ? "boar" : "wolf" });
    assert.equal(res.updated, true);
    state = res.state;
  }
  assert.equal(res.justCompleted, true);
  assert.equal(state.progress, 15);

  const claimed = claimHuntingTask(state);
  assert.equal(claimed.ok, true);
  assert.equal(claimed.state.activeTaskId, null);
  assert.equal(claimed.state.completedCount["task-floor-1"], 1);
  assert.equal(claimed.state.bossTokens["task-floor-1"], 1);
  assert.equal(claimed.state.taskPoints, 1);

  // Pode repetir a task e consumir o selo do boss
  const consumed = consumeBossToken(claimed.state, "task-floor-1");
  assert.equal(consumed.ok, true);
  assert.equal(consumed.state.bossTokens["task-floor-1"], 0);
  const emptyConsume = consumeBossToken(consumed.state, "task-floor-1");
  assert.equal(emptyConsume.ok, false);

  const restarted = startHuntingTask(consumed.state, "task-floor-1", 2);
  assert.equal(restarted.ok, true);
  const cancelled = cancelHuntingTask(restarted.state);
  assert.equal(cancelled.ok, true);
  assert.equal(cancelled.state.activeTaskId, null);

  const clientView = serializeHuntingTasksForClient(cancelled.state);
  assert.equal(clientView.tasks.length, 10);
  assert.equal(clientView.taskPoints, 1);
});
