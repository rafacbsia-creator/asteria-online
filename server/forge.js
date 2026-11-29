const MAX_FORGE_LEVEL = 9;

const FORGE_RECIPES = [
  { nextLevel: 1, gold: 80, chance: 1.0, materialId: "rune-shard", materialQty: 1, altMaterialId: "oriharukon-dust", materialLabel: "1x Fragmento Rúnico" },
  { nextLevel: 2, gold: 150, chance: 1.0, materialId: "rune-shard", materialQty: 1, altMaterialId: "oriharukon-dust", materialLabel: "1x Fragmento Rúnico" },
  { nextLevel: 3, gold: 240, chance: 0.9, materialId: "oriharukon-dust", materialQty: 1, altMaterialId: "rune-shard", altMaterialQty: 2, materialLabel: "1x Poeira Oriharucon (ou 2x Frag.)" },
  { nextLevel: 4, gold: 380, chance: 0.75, materialId: "oriharukon-dust", materialQty: 1, altMaterialId: "lac-dust", materialLabel: "1x Poeira de Oriharucon" },
  { nextLevel: 5, gold: 550, chance: 0.65, materialId: "oriharukon-dust", materialQty: 1, altMaterialId: "lac-dust", materialLabel: "1x Poeira de Oriharucon" },
  { nextLevel: 6, gold: 780, chance: 0.55, materialId: "oriharukon-dust", materialQty: 1, altMaterialId: "lac-dust", materialLabel: "1x Poeira de Oriharucon ou Lác" },
  { nextLevel: 7, gold: 1100, chance: 0.45, materialId: "lac-dust", materialQty: 1, materialLabel: "1x Poeira de Lác" },
  { nextLevel: 8, gold: 1600, chance: 0.38, materialId: "lac-dust", materialQty: 1, materialLabel: "1x Poeira de Lác" },
  { nextLevel: 9, gold: 2400, chance: 0.3, materialId: "lac-dust", materialQty: 1, materialLabel: "1x Poeira de Lác" },
];

function getForgeRecipe(currentLevel) {
  const lvl = Math.max(0, Math.floor(Number(currentLevel || 0)));
  if (lvl >= MAX_FORGE_LEVEL) return null;
  return FORGE_RECIPES[lvl] || null;
}

function countMaterial(inventory, itemId) {
  if (!Array.isArray(inventory) || !itemId) return 0;
  return inventory
    .filter((entry) => entry && entry.id === itemId)
    .reduce((sum, entry) => sum + Math.max(1, Number(entry.qty || 1)), 0);
}

function resolveMaterialPayment(inventory, recipe) {
  if (!recipe) return null;
  if (countMaterial(inventory, recipe.materialId) >= recipe.materialQty) {
    return { itemId: recipe.materialId, qty: recipe.materialQty };
  }
  if (recipe.altMaterialId) {
    const altQty = Number(recipe.altMaterialQty || 1);
    if (countMaterial(inventory, recipe.altMaterialId) >= altQty) {
      return { itemId: recipe.altMaterialId, qty: altQty };
    }
  }
  return null;
}

function formatEquipmentBonus(item) {
  const parts = [];
  if (Number(item.damageBonus || 0) > 0) parts.push(`+${item.damageBonus} dano`);
  if (Number(item.maxHpBonus || 0) > 0) parts.push(`+${item.maxHpBonus} vida`);
  if (Number(item.manaBonus || 0) > 0) parts.push(`+${item.manaBonus} mana`);
  if (Number(item.shieldBonus || 0) > 0) parts.push(`+${item.shieldBonus} escudo`);
  if (Number(item.speedBonus || 0) > 0) parts.push(`+${item.speedBonus} veloc.`);
  return parts.join(", ") || item.bonus || "";
}

function applyRefinedStats(target, template, newLevel) {
  const base = template || target;
  target.refineLevel = newLevel;
  if (base.damageBonus) target.damageBonus = Number(base.damageBonus) + newLevel * 2;
  if (base.maxHpBonus) target.maxHpBonus = Number(base.maxHpBonus) + newLevel * 10;
  if (base.manaBonus) target.manaBonus = Number(base.manaBonus) + newLevel * 5;
  if (base.shieldBonus) target.shieldBonus = Number(base.shieldBonus) + newLevel * 4;
  if (base.speedBonus) target.speedBonus = Number(base.speedBonus) + Math.floor(newLevel / 2);
  target.bonus = formatEquipmentBonus(target);
  return target;
}

function consumeMaterials(inventory, itemId, qty) {
  let remaining = qty;
  for (let i = inventory.length - 1; i >= 0 && remaining > 0; i -= 1) {
    const entry = inventory[i];
    if (!entry || entry.id !== itemId) continue;
    const stack = Math.max(1, Number(entry.qty || 1));
    if (stack > remaining) {
      entry.qty = stack - remaining;
      remaining = 0;
    } else {
      remaining -= stack;
      inventory.splice(i, 1);
    }
  }
  return remaining === 0;
}

module.exports = {
  MAX_FORGE_LEVEL,
  FORGE_RECIPES,
  getForgeRecipe,
  countMaterial,
  resolveMaterialPayment,
  formatEquipmentBonus,
  applyRefinedStats,
  consumeMaterials,
};
