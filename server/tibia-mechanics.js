const BLESSING_DEFINITIONS = [
  { id: "lunar-grace", name: "Graça Lunar", icon: "🌙", description: "Reduz em 20% a perda de XP e ouro ao cair em combate." },
  { id: "verdant-roots", name: "Raízes Profundas", icon: "🌿", description: "Reduz em 20% a perda de XP e ouro ao cair em combate." },
  { id: "ash-ward", name: "Égide das Cinzas", icon: "🛡️", description: "Reduz em 20% a perda de XP e ouro ao cair em combate." },
  { id: "crypt-soul", name: "Chama Espiritual", icon: "🕯️", description: "Reduz em 20% a perda de XP e ouro ao cair em combate." },
  { id: "astral-spark", name: "Centelha Astral", icon: "✨", description: "Reduz em 20% a perda de XP e ouro ao cair em combate." },
];

const RUNE_SPELLS = [
  {
    runeId: "rune-uh",
    shorthand: "uh",
    words: "adura vita",
    mana: 40,
    qty: 2,
    magicXp: 4,
    name: "Runa de Cura Suprema",
  },
  {
    runeId: "rune-gfb",
    shorthand: "gfb",
    words: "adori mas flam",
    mana: 50,
    qty: 2,
    magicXp: 5,
    name: "Runa Grande Bola de Fogo",
  },
  {
    runeId: "rune-mwall",
    shorthand: "mwall",
    words: "adevo grav tera",
    mana: 60,
    qty: 2,
    magicXp: 6,
    name: "Runa de Muralha Mágica",
  },
  {
    runeId: "rune-sd",
    shorthand: "sd",
    words: "adori gran mort",
    mana: 75,
    qty: 2,
    magicXp: 8,
    name: "Runa da Morte Súbita",
  },
];

function normalizeBlessings(blessings) {
  if (!Array.isArray(blessings)) return [];
  const validIds = new Set(BLESSING_DEFINITIONS.map((b) => b.id));
  const seen = new Set();
  const out = [];
  for (const id of blessings) {
    const safe = String(id || "").trim();
    if (validIds.has(safe) && !seen.has(safe)) {
      seen.add(safe);
      out.push(safe);
    }
  }
  return out;
}

function blessingCostForLevel(level) {
  const safeLevel = Math.max(1, Number(level || 1));
  return Math.max(40, Math.min(2500, Math.round(30 + safeLevel * 25)));
}

function findRuneSpell(query) {
  const normalized = String(query || "").trim().toLowerCase().replace(/\s+/g, " ");
  if (!normalized) return null;
  return RUNE_SPELLS.find(
    (spell) =>
      spell.words === normalized ||
      spell.runeId === normalized ||
      spell.shorthand === normalized
  ) || null;
}

function calculateRunePower(player, runeType, equippedDamage = 0) {
  const mlvl = Math.max(1, Number(player?.proficiencies?.magic?.level || 1));
  const lvl = Math.max(1, Number(player?.level || 1));
  const power = Math.max(0, Number(player?.attributes?.power || 0));
  const focus = Math.max(0, Number(player?.attributes?.focus || 0));
  const equip = Math.max(0, Number(equippedDamage || 0));

  if (runeType === "sd") {
    return Math.round(34 + mlvl * 2.6 + lvl * 1.1 + focus * 1.2 + power * 0.8 + equip * 0.6);
  }
  if (runeType === "gfb") {
    return Math.round(21 + mlvl * 1.8 + lvl * 0.8 + focus * 0.9 + power * 0.5 + equip * 0.45);
  }
  if (runeType === "uh") {
    return Math.round(55 + mlvl * 3.2 + lvl * 1.4 + focus * 1.5);
  }
  return 0;
}

function snapMagicWallPosition(x, y, gridSize = 40) {
  const size = Math.max(20, Number(gridSize || 40));
  const gx = Math.round(Number(x || 0) / size) * size;
  const gy = Math.round(Number(y || 0) / size) * size;
  return {
    x: gx,
    y: gy,
    width: size,
    height: size,
    rect: {
      x: gx - size / 2,
      y: gy - size / 2,
      width: size,
      height: size,
    },
  };
}

function resolveDeathPenalty(player, xpForCurrentLevel = 40, options = {}) {
  if (options.exempt) {
    return {
      xpLost: 0,
      goldLost: 0,
      protectedBy: "immune",
      consumeBlessings: false,
      consumeAmulet: false,
      blessingsUsed: 0,
    };
  }

  const blessings = normalizeBlessings(player?.blessings);
  const blessCount = blessings.length;
  const hasAol = player?.equipment?.amuleto?.id === "amulet-of-loss";
  const level = Math.max(1, Number(player?.level || 1));
  const currentXp = Math.max(0, Number(player?.xp || 0));
  const currentGold = Math.max(0, Number(player?.gold || 0));

  if (level <= 1 && currentXp < 15) {
    return {
      xpLost: 0,
      goldLost: 0,
      protectedBy: "newbie",
      consumeBlessings: false,
      consumeAmulet: false,
      blessingsUsed: 0,
    };
  }

  if (blessCount >= BLESSING_DEFINITIONS.length) {
    return {
      xpLost: 0,
      goldLost: 0,
      protectedBy: "blessings",
      consumeBlessings: true,
      consumeAmulet: false,
      blessingsUsed: blessCount,
    };
  }

  if (hasAol) {
    return {
      xpLost: 0,
      goldLost: 0,
      protectedBy: "aol",
      consumeBlessings: false,
      consumeAmulet: true,
      blessingsUsed: 0,
    };
  }

  const multiplier = Math.max(0, 1 - blessCount * 0.2);
  const rawXpLoss = Math.max(
    Math.floor(currentXp * 0.12),
    Math.floor(Math.max(40, Number(xpForCurrentLevel || 40)) * 0.08)
  );
  const xpLost = Math.min(currentXp, Math.max(0, Math.round(rawXpLoss * multiplier)));
  const rawGoldLoss = level <= 1 ? 0 : Math.min(5000, Math.floor(currentGold * 0.08));
  const goldLost = Math.min(currentGold, Math.max(0, Math.round(rawGoldLoss * multiplier)));

  return {
    xpLost,
    goldLost,
    protectedBy: blessCount > 0 ? "partial-blessings" : "none",
    consumeBlessings: blessCount > 0,
    consumeAmulet: false,
    blessingsUsed: blessCount,
  };
}

module.exports = {
  BLESSING_DEFINITIONS,
  RUNE_SPELLS,
  normalizeBlessings,
  blessingCostForLevel,
  findRuneSpell,
  calculateRunePower,
  snapMagicWallPosition,
  resolveDeathPenalty,
};
