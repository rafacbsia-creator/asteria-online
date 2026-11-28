const test = require("node:test");
const assert = require("node:assert/strict");
const {
  BLESSING_DEFINITIONS,
  findRuneSpell,
  blessingCostForLevel,
  calculateRunePower,
  snapMagicWallPosition,
  resolveDeathPenalty,
} = require("./tibia-mechanics");

test("palavras mágicas clássicas e atalhos localizam runas corretamente", () => {
  assert.equal(findRuneSpell("adura vita")?.runeId, "rune-uh");
  assert.equal(findRuneSpell("  ADORI GRAN MORT ")?.runeId, "rune-sd");
  assert.equal(findRuneSpell("adori mas flam")?.runeId, "rune-gfb");
  assert.equal(findRuneSpell("adevo grav tera")?.runeId, "rune-mwall");
  assert.equal(findRuneSpell("sd")?.qty, 2);
  assert.equal(findRuneSpell("magia inexistente"), null);
});

test("poder das runas escala com nível de magia e nível do personagem", () => {
  const apprentice = { level: 2, proficiencies: { magic: { level: 2 } }, attributes: {} };
  const archmage = { level: 25, proficiencies: { magic: { level: 40 } }, attributes: { focus: 10, power: 5 } };

  const sdLow = calculateRunePower(apprentice, "sd", 0);
  const sdHigh = calculateRunePower(archmage, "sd", 10);
  const gfbHigh = calculateRunePower(archmage, "gfb", 10);
  const uhLow = calculateRunePower(apprentice, "uh");
  const uhHigh = calculateRunePower(archmage, "uh");

  assert.ok(sdHigh > sdLow);
  assert.ok(sdHigh > gfbHigh);
  assert.ok(uhHigh > uhLow);
});

test("Magic Wall alinha em grade de 40x40 com caixa de colisão centrada", () => {
  const snapped = snapMagicWallPosition(413, 789, 40);
  assert.equal(snapped.x, 400);
  assert.equal(snapped.y, 800);
  assert.deepEqual(snapped.rect, { x: 380, y: 780, width: 40, height: 40 });
});

test("penalidade de morte aplica redução por bênçãos e proteção total com 5/5 ou AoL", () => {
  const unblessed = { level: 10, xp: 200, gold: 1000, blessings: [], equipment: {} };
  const basePenalty = resolveDeathPenalty(unblessed, 250);
  assert.ok(basePenalty.xpLost > 0);
  assert.equal(basePenalty.goldLost, 80);
  assert.equal(basePenalty.protectedBy, "none");

  const twoBlessings = {
    ...unblessed,
    blessings: ["lunar-grace", "verdant-roots"],
  };
  const partialPenalty = resolveDeathPenalty(twoBlessings, 250);
  assert.ok(partialPenalty.xpLost < basePenalty.xpLost);
  assert.equal(partialPenalty.goldLost, Math.round(80 * 0.6));
  assert.equal(partialPenalty.consumeBlessings, true);

  const fullBlessedWithAol = {
    ...unblessed,
    blessings: BLESSING_DEFINITIONS.map((b) => b.id),
    equipment: { amuleto: { id: "amulet-of-loss" } },
  };
  const fullBlessPenalty = resolveDeathPenalty(fullBlessedWithAol, 250);
  assert.equal(fullBlessPenalty.xpLost, 0);
  assert.equal(fullBlessPenalty.goldLost, 0);
  assert.equal(fullBlessPenalty.protectedBy, "blessings");
  assert.equal(fullBlessPenalty.consumeBlessings, true);
  assert.equal(fullBlessPenalty.consumeAmulet, false);

  const onlyAol = {
    ...unblessed,
    blessings: ["lunar-grace"],
    equipment: { amuleto: { id: "amulet-of-loss" } },
  };
  const aolPenalty = resolveDeathPenalty(onlyAol, 250);
  assert.equal(aolPenalty.xpLost, 0);
  assert.equal(aolPenalty.goldLost, 0);
  assert.equal(aolPenalty.protectedBy, "aol");
  assert.equal(aolPenalty.consumeAmulet, true);
  assert.equal(aolPenalty.consumeBlessings, false);

  assert.ok(blessingCostForLevel(20) > blessingCostForLevel(1));
});
