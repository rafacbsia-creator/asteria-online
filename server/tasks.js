const HUNTING_TASKS = [
  {
    id: "task-floor-1",
    floor: 1,
    minLevel: 1,
    title: "Patrulha dos Prados",
    description: "Abata Javalis Rúnicos e Lobos Cinzentos no Andar 1.",
    kinds: ["boar", "wolf"],
    target: 15,
    reward: { xp: 180, gold: 95, points: 1, itemId: "moon-herb", qty: 2 },
    boss: {
      kind: "boar",
      name: "Rei Javali Rúnico",
      hpMult: 3.4,
      damageMult: 1.55,
      xpMult: 4.0,
      goldMult: 3.5,
      guaranteedLoot: ["royal-gold-cache", "rune-shard"],
    },
  },
  {
    id: "task-floor-2",
    floor: 2,
    minLevel: 6,
    title: "Expurgo das Teias & Trilhas",
    description: "Elimine Aranhas Sombrias e Saqueadores no Andar 2.",
    kinds: ["spider", "bandit"],
    target: 18,
    reward: { xp: 340, gold: 175, points: 2, itemId: "mana-dew", qty: 2 },
    boss: {
      kind: "spider",
      name: "Rainha Aracne Sombria",
      hpMult: 3.6,
      damageMult: 1.6,
      xpMult: 4.2,
      goldMult: 3.8,
      guaranteedLoot: ["oriharukon-dust", "copper-ring"],
    },
  },
  {
    id: "task-floor-3",
    floor: 3,
    minLevel: 14,
    title: "Selo dos Invocadores",
    description: "Purifique Invocadores das Sombras e Fogos-Fátuos no Andar 3.",
    kinds: ["cultist", "wisp"],
    target: 20,
    reward: { xp: 620, gold: 320, points: 3, itemId: "rune-sd", qty: 2 },
    boss: {
      kind: "cultist",
      name: "Arquimago Malakor",
      hpMult: 3.8,
      damageMult: 1.65,
      xpMult: 4.5,
      goldMult: 4.0,
      guaranteedLoot: ["wisp-orb", "rune-sd"],
    },
  },
  {
    id: "task-floor-4",
    floor: 4,
    minLevel: 22,
    title: "Guardiões da Câmara",
    description: "Derrube Golens de Pedra e Cavaleiros do Caos no Andar 4.",
    kinds: ["golem", "corrupted_knight"],
    target: 18,
    reward: { xp: 980, gold: 520, points: 4, itemId: "rune-uh", qty: 2 },
    boss: {
      kind: "golem",
      name: "Colosso de Obsidiana",
      hpMult: 4.0,
      damageMult: 1.7,
      xpMult: 4.8,
      goldMult: 4.4,
      guaranteedLoot: ["golem-core", "lac-dust"],
    },
  },
  {
    id: "task-floor-5",
    floor: 5,
    minLevel: 32,
    title: "Caçador do Abismo de Cristal",
    description: "Derrote Escorpiões de Cristal e Espectros Abissais no Andar 5.",
    kinds: ["crystal_scorpion", "specter"],
    target: 20,
    reward: { xp: 1550, gold: 820, points: 5, itemId: "rune-gfb", qty: 3 },
    boss: {
      kind: "specter",
      name: "Val'Karis Primordial",
      hpMult: 4.2,
      damageMult: 1.75,
      xpMult: 5.0,
      goldMult: 4.8,
      guaranteedLoot: ["crystal-dagger", "lac-dust"],
    },
  },
  {
    id: "task-floor-6",
    floor: 6,
    minLevel: 44,
    title: "Carrasco do Trono Vulcânico",
    description: "Enfrente Dracos de Magma e Demônios Astrais no Andar 6.",
    kinds: ["drake", "demon_lord"],
    target: 15,
    reward: { xp: 2800, gold: 1500, points: 8, itemId: "amulet-of-loss", qty: 1 },
    boss: {
      kind: "demon_lord",
      name: "Ignis Astral, o Destruidor",
      hpMult: 4.5,
      damageMult: 1.8,
      xpMult: 5.5,
      goldMult: 5.5,
      guaranteedLoot: ["drake-heart", "lac-dust"],
    },
  },
];

function getTaskDefinition(taskId) {
  return HUNTING_TASKS.find((task) => task.id === taskId) || null;
}

function normalizeHuntingTasks(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const activeTaskId = typeof src.activeTaskId === "string" && getTaskDefinition(src.activeTaskId) ? src.activeTaskId : null;
  const activeDef = activeTaskId ? getTaskDefinition(activeTaskId) : null;
  const completedCount = {};
  const bossTokens = {};
  for (const task of HUNTING_TASKS) {
    completedCount[task.id] = Math.max(0, Math.floor(Number(src.completedCount?.[task.id] || 0)));
    bossTokens[task.id] = Math.max(0, Math.floor(Number(src.bossTokens?.[task.id] || 0)));
  }
  return {
    activeTaskId,
    progress: activeDef ? Math.max(0, Math.min(activeDef.target, Math.floor(Number(src.progress || 0)))) : 0,
    completedCount,
    bossTokens,
    taskPoints: Math.max(0, Math.floor(Number(src.taskPoints || 0))),
    bossKills: Math.max(0, Math.floor(Number(src.bossKills || 0))),
  };
}

function startHuntingTask(state, taskId, playerLevel = 1) {
  const next = normalizeHuntingTasks(state);
  const def = getTaskDefinition(taskId);
  if (!def) return { ok: false, error: "Task não encontrada.", state: next };
  if (Number(playerLevel || 1) < def.minLevel) {
    return { ok: false, error: `Nível ${def.minLevel} necessário para iniciar ${def.title}.`, state: next };
  }
  if (next.activeTaskId === def.id) {
    return { ok: false, error: "Esta task já está ativa.", state: next };
  }
  next.activeTaskId = def.id;
  next.progress = 0;
  return { ok: true, task: def, state: next };
}

function cancelHuntingTask(state) {
  const next = normalizeHuntingTasks(state);
  if (!next.activeTaskId) return { ok: false, error: "Nenhuma task ativa.", state: next };
  const prev = getTaskDefinition(next.activeTaskId);
  next.activeTaskId = null;
  next.progress = 0;
  return { ok: true, task: prev, state: next };
}

function recordTaskKill(state, monster) {
  const next = normalizeHuntingTasks(state);
  if (!next.activeTaskId || !monster) return { updated: false, justCompleted: false, state: next };
  const def = getTaskDefinition(next.activeTaskId);
  if (!def) return { updated: false, justCompleted: false, state: next };
  if (Number(monster.floor || 1) !== def.floor || !def.kinds.includes(monster.kind)) {
    return { updated: false, justCompleted: false, state: next };
  }
  if (next.progress >= def.target) {
    return { updated: false, justCompleted: false, state: next };
  }
  next.progress = Math.min(def.target, next.progress + 1);
  return {
    updated: true,
    justCompleted: next.progress >= def.target,
    task: def,
    state: next,
  };
}

function claimHuntingTask(state) {
  const next = normalizeHuntingTasks(state);
  if (!next.activeTaskId) return { ok: false, error: "Nenhuma task ativa.", state: next };
  const def = getTaskDefinition(next.activeTaskId);
  if (!def || next.progress < def.target) {
    return { ok: false, error: "Task ainda não concluída.", state: next };
  }
  next.completedCount[def.id] = (next.completedCount[def.id] || 0) + 1;
  next.bossTokens[def.id] = (next.bossTokens[def.id] || 0) + 1;
  next.taskPoints += def.reward.points;
  next.activeTaskId = null;
  next.progress = 0;
  return { ok: true, task: def, state: next };
}

function consumeBossToken(state, taskId) {
  const next = normalizeHuntingTasks(state);
  const def = getTaskDefinition(taskId);
  if (!def) return { ok: false, error: "Boss desconhecido.", state: next };
  if ((next.bossTokens[def.id] || 0) <= 0) {
    return { ok: false, error: `Conclua a task ${def.title} para obter um Selo do Boss.`, state: next };
  }
  next.bossTokens[def.id] -= 1;
  return { ok: true, task: def, state: next };
}

function serializeHuntingTasksForClient(state) {
  const norm = normalizeHuntingTasks(state);
  return {
    activeTaskId: norm.activeTaskId,
    progress: norm.progress,
    taskPoints: norm.taskPoints,
    bossKills: norm.bossKills,
    tasks: HUNTING_TASKS.map((def) => ({
      id: def.id,
      floor: def.floor,
      minLevel: def.minLevel,
      title: def.title,
      description: def.description,
      kinds: def.kinds,
      target: def.target,
      reward: def.reward,
      bossName: def.boss.name,
      active: norm.activeTaskId === def.id,
      progress: norm.activeTaskId === def.id ? norm.progress : 0,
      completed: norm.activeTaskId === def.id && norm.progress >= def.target,
      completedCount: norm.completedCount[def.id] || 0,
      bossTokens: norm.bossTokens[def.id] || 0,
    })),
  };
}

module.exports = {
  HUNTING_TASKS,
  getTaskDefinition,
  normalizeHuntingTasks,
  startHuntingTask,
  cancelHuntingTask,
  recordTaskKill,
  claimHuntingTask,
  consumeBossToken,
  serializeHuntingTasksForClient,
};
