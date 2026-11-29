const test = require("node:test");
const assert = require("node:assert/strict");
const {
  MAX_FORGE_LEVEL,
  getForgeRecipe,
  resolveMaterialPayment,
  applyRefinedStats,
  consumeMaterials,
} = require("./forge");

test("receitas da forja cobrem +1 até +9 e respeitam nível máximo", () => {
  for (let lvl = 0; lvl < MAX_FORGE_LEVEL; lvl += 1) {
    const recipe = getForgeRecipe(lvl);
    assert.ok(recipe);
    assert.equal(recipe.nextLevel, lvl + 1);
    assert.ok(recipe.gold > 0);
    assert.ok(recipe.chance > 0 && recipe.chance <= 1);
  }
  assert.equal(getForgeRecipe(MAX_FORGE_LEVEL), null);
});

test("forja resolve materiais alternativos, consome pilhas e escala bônus do item", () => {
  const recipe3 = getForgeRecipe(2); // +2 -> +3: 1x oriharukon-dust OR 2x rune-shard
  const bagOnlyShards = [{ id: "rune-shard", qty: 2 }];
  const payment = resolveMaterialPayment(bagOnlyShards, recipe3);
  assert.deepEqual(payment, { itemId: "rune-shard", qty: 2 });

  assert.equal(consumeMaterials(bagOnlyShards, payment.itemId, payment.qty), true);
  assert.equal(bagOnlyShards.length, 0);

  const swordTemplate = { id: "iron-sword", damageBonus: 3, bonus: "+3 dano" };
  const sword = { ...swordTemplate, uid: "u1" };
  applyRefinedStats(sword, swordTemplate, 5);
  assert.equal(sword.refineLevel, 5);
  assert.equal(sword.damageBonus, 13);
  assert.equal(sword.bonus, "+13 dano");
});
