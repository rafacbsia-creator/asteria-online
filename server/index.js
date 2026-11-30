const http = require("http");
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
let vercelMetric = null;
try {
  ({ metric: vercelMetric } = require("@vercel/functions"));
} catch (_) {}
const { createDatabase } = require("./database");
const { sessionSecret, canUseDevCommands } = require("./runtime-safety");
const { setMovementIntent, advanceMovement } = require("./movement");
const {
  BLESSING_DEFINITIONS,
  RUNE_SPELLS,
  normalizeBlessings,
  blessingCostForLevel,
  findRuneSpell,
  calculateRunePower,
  snapMagicWallPosition,
  resolveDeathPenalty,
} = require("./tibia-mechanics");
const mapRegions = require("../public/world-regions");
const {
  normalizeHuntingTasks,
  startHuntingTask,
  cancelHuntingTask,
  recordTaskKill,
  claimHuntingTask,
  consumeBossToken,
  serializeHuntingTasksForClient,
} = require("./tasks");
const {
  FORGE_RECIPES,
  getForgeRecipe,
  resolveMaterialPayment,
  applyRefinedStats,
  consumeMaterials,
} = require("./forge");
const {
  MAX_LISTINGS_PER_PLAYER,
  calculateSellerPayout,
  createMarketListing,
  listActiveListings,
} = require("./market");
const {
  findPlayerParty,
  createParty,
  inviteToParty,
  acceptPartyInvite,
  declinePartyInvite,
  leaveParty,
  kickFromParty,
  computePartyXpShares,
  serializePartyForPlayer,
} = require("./party");

const PORT = Number(process.env.PORT || 3000);
const IS_VERCEL = Boolean(process.env.VERCEL);
const PUBLIC_DIR = path.join(__dirname, "..", "public");
const DATA_DIR = process.env.ASTERIA_DATA_DIR
  ? path.resolve(process.env.ASTERIA_DATA_DIR)
  : IS_VERCEL
    ? path.join(os.tmpdir(), "asteria-data")
    : path.join(__dirname, "..", "data");

function emitMetric(name, value, tags) {
  if (!vercelMetric) return;
  try { vercelMetric(name, value, tags); } catch (_) {}
}
const CHARACTERS_FILE = path.join(DATA_DIR, "characters.json");
const ACCOUNTS_FILE = path.join(DATA_DIR, "accounts.json");
const SUPABASE_URL = String(process.env.SUPABASE_URL || "https://uoztxjnnpfzacbcsjoxp.supabase.co").replace(/\/$/, "");
const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || "sb_publishable_65U4aYctxPOYUmZZvVQLQQ_OxIqMSo9";
const LOCAL_SESSION_SECRET = sessionSecret(DATA_DIR);

const WORLD = {
  width: mapRegions.width,
  height: mapRegions.height,
  spawn: { x: 1200, y: 820 },
  safeArea: { x: 1180, y: 840, width: 780, height: 510, shape: "rectangle", name: "Vila Lunar de Asteria" },
  citadel: {
    x: 1180,
    y: 840,
    width: 780,
    height: 510,
    wallThickness: 28,
    gate: { side: "south", x: 1180, width: 150 },
    name: "Cidadela Lunar",
  },
  floors: [
    { id: 1, name: "Andar 1 · Cidadela Lunar", danger: "Baixo", reqLevel: 1, spawn: { x: 1180, y: 840 }, portal: { x: 1180, y: 1160, targetFloor: 2, reqLevel: 10 }, returnPortal: null, settlement: { x: 1180, y: 840, width: 780, height: 510, name: "Cidadela Lunar", theme: "lunar" }, lore: "O refúgio dos Filhos da Lua sob a proteção dos muros ancestrais." },
    { id: 2, name: "Andar 2 · Vila do Bosque", danger: "Médio", reqLevel: 10, spawn: { x: 1720, y: 1050 }, portal: { x: 1720, y: 1370, targetFloor: 3, reqLevel: 22 }, returnPortal: { x: 1720, y: 730, targetFloor: 1 }, settlement: { x: 1720, y: 1050, width: 780, height: 510, name: "Vila Raiz-Funda", theme: "forest" }, lore: "Árvores milenares cujas raízes sussurram avisos sobre o avanço da teia sombria." },
    { id: 3, name: "Andar 3 · Fortaleza em Ruínas", danger: "Alto", reqLevel: 22, spawn: { x: 1040, y: 1260 }, portal: { x: 1040, y: 1580, targetFloor: 4, reqLevel: 35 }, returnPortal: { x: 1040, y: 940, targetFloor: 2 }, settlement: { x: 1040, y: 1260, width: 780, height: 510, name: "Bastião de Cinza", theme: "ruins" }, lore: "Vestígios de uma fortaleza que ruiu quando o fogo dos saqueadores consumiu a cidadela." },
    { id: 4, name: "Andar 4 · Cripta Ancestral", danger: "Elite", reqLevel: 35, spawn: { x: 2060, y: 980 }, portal: { x: 2060, y: 1300, targetFloor: 5, reqLevel: 50 }, returnPortal: { x: 2060, y: 660, targetFloor: 3 }, settlement: { x: 2060, y: 980, width: 780, height: 510, name: "Santuário Ancestral", theme: "crypt" }, lore: "Mausoléu dos primeiros arcanistas de Asteria, guardado por golens petrificados." },
    { id: 5, name: "Andar 5 · Cavernas de Cristal", danger: "Místico", reqLevel: 50, spawn: { x: 1240, y: 1420 }, portal: { x: 1240, y: 1740, targetFloor: 6, reqLevel: 68 }, returnPortal: { x: 1240, y: 1100, targetFloor: 4 }, settlement: { x: 1240, y: 1420, width: 780, height: 510, name: "Posto dos Cristais", theme: "crystal" }, lore: "Minas profundas irradiando luz de ametista onde espectros cósmicos vagueiam." },
    { id: 6, name: "Andar 6 · Forja do Dragão", danger: "Extremo", reqLevel: 68, spawn: { x: 1980, y: 1100 }, portal: { x: 1980, y: 1420, targetFloor: 7, reqLevel: 88 }, returnPortal: { x: 1980, y: 780, targetFloor: 5 }, settlement: { x: 1980, y: 1100, width: 780, height: 510, name: "Bastião das Chamas", theme: "magma" }, lore: "O coração ardente do mundo, lar de dracos ancestrais e do tirano primordial Vulcanus." },
    { id: 7, name: "Andar 7 · Abismo de Obsidiana", danger: "Abissal", reqLevel: 88, spawn: { x: 1360, y: 960 }, portal: { x: 1360, y: 1280, targetFloor: 8, reqLevel: 110 }, returnPortal: { x: 1360, y: 640, targetFloor: 6 }, settlement: { x: 1360, y: 960, width: 780, height: 510, name: "Cidadela de Obsidiana", theme: "crypt" }, lore: "Uma fenda vulcânica petrificada onde apenas veteranos sobrevivem às sombras." },
    { id: 8, name: "Andar 8 · Planície dos Titãs", danger: "Titânico", reqLevel: 110, spawn: { x: 1840, y: 1180 }, portal: { x: 1840, y: 1500, targetFloor: 9, reqLevel: 135 }, returnPortal: { x: 1840, y: 860, targetFloor: 7 }, settlement: { x: 1840, y: 1180, width: 780, height: 510, name: "Vigília dos Titãs", theme: "ruins" }, lore: "Restos colossais de guardiões antigos que moldaram os alicerces de Asteria." },
    { id: 9, name: "Andar 9 · Santuário do Vazio", danger: "Cósmico", reqLevel: 135, spawn: { x: 1280, y: 1100 }, portal: { x: 1280, y: 1420, targetFloor: 10, reqLevel: 165 }, returnPortal: { x: 1280, y: 780, targetFloor: 8 }, settlement: { x: 1280, y: 1100, width: 780, height: 510, name: "Observatório Estelar", theme: "crystal" }, lore: "O limiar entre o plano mortal e o cosmos astral, tomado por espectros de pura energia." },
    { id: 10, name: "Andar 10 · Trono Astral", danger: "Divino", reqLevel: 165, spawn: { x: 1920, y: 1040 }, portal: null, returnPortal: { x: 1920, y: 720, targetFloor: 9 }, settlement: { x: 1920, y: 1040, width: 780, height: 510, name: "Cidadela Astral", theme: "magma" }, lore: "O cume supremo de Asteria Online, reservado aos maiores heróis do servidor." },
  ],
};

const QUEST_DEFINITIONS = [
  { id: "citadel-patrol", title: "Patrulha da Cidadela", description: "Derrote criaturas próximas aos muros da Cidadela Lunar.", floor: 1, target: 5, kinds: ["boar", "wolf"], reward: { xp: 90, gold: 75, itemId: "moon-herb", qty: 2 } },
  { id: "forest-roots", title: "Raízes do Bosque", description: "Proteja a Vila Raiz-Funda das criaturas sombrias.", floor: 2, target: 7, kinds: ["wolf", "spider", "bandit"], reward: { xp: 240, gold: 150, itemId: "mana-dew", qty: 2 } },
  { id: "ashes-of-the-bastion", title: "Cinzas do Bastião", description: "Limpe as ruínas e recupere a rota dos mercadores.", floor: 3, target: 9, kinds: ["spider", "bandit", "wisp"], reward: { xp: 520, gold: 280, itemId: "small-gold-pouch", qty: 2 } },
  { id: "ancestral-awakening", title: "Despertar Ancestral", description: "Vença os guardiões da cripta e encerre o ritual.", floor: 4, target: 8, kinds: ["bandit", "wisp", "golem"], reward: { xp: 950, gold: 480, itemId: "royal-gold-cache", qty: 1 } },
  { id: "crystal-specters", title: "Ressonância Cristalina", description: "Expulse os espectros abissais das cavernas de quartzo.", floor: 5, target: 10, kinds: ["spider", "wisp", "specter"], reward: { xp: 1800, gold: 750, itemId: "crystal-dagger", qty: 1 } },
  { id: "drake-dominion", title: "O Fogo do Tirano", description: "Enfrente as feras do magma e desafie as chamas de Vulcanus.", floor: 6, target: 12, kinds: ["golem", "wisp", "drake"], reward: { xp: 3400, gold: 1300, itemId: "fire-sword", qty: 1 } },
  { id: "obsidian-breach", title: "Fenda de Obsidiana", description: "Contenha o avanço dos Cavaleiros do Caos e Espectros no Andar 7.", floor: 7, target: 14, kinds: ["corrupted_knight", "specter", "drake"], reward: { xp: 6200, gold: 2400, itemId: "lac-dust", qty: 2 } },
  { id: "titan-trial", title: "Provação dos Titãs", description: "Derrube colossos e dracos na Planície dos Titãs (Andar 8).", floor: 8, target: 16, kinds: ["golem", "corrupted_knight", "drake", "demon_lord"], reward: { xp: 10500, gold: 3800, itemId: "crystal-armor", qty: 1 } },
  { id: "void-sanctuary", title: "Guardião do Vazio", description: "Purifique o Santuário do Vazio no Andar 9.", floor: 9, target: 18, kinds: ["crystal_scorpion", "specter", "drake", "demon_lord"], reward: { xp: 16500, gold: 5600, itemId: "lac-dust", qty: 3 } },
  { id: "astral-throne", title: "Coroa do Trono Astral", description: "Conquiste o Andar 10 enfrentando os senhores astrais.", floor: 10, target: 20, kinds: ["specter", "drake", "demon_lord"], reward: { xp: 26000, gold: 9000, itemId: "drake-heart", qty: 1 } },
];

function baseQuests(saved = {}) {
  return Object.fromEntries(QUEST_DEFINITIONS.map((quest) => [quest.id, {
    progress: Math.min(quest.target, Number(saved?.[quest.id]?.progress || 0)),
    completed: Boolean(saved?.[quest.id]?.completed),
    claimed: Boolean(saved?.[quest.id]?.claimed),
  }]));
}

function floorConfig(floor = 1) {
  return WORLD.floors.find((entry) => entry.id === Number(floor)) || WORLD.floors[0];
}

function spawnForFloor(floor = 1) {
  return floorConfig(floor).spawn || WORLD.spawn;
}

const CLASS_CONFIG = {
  Guardião: {
    maxHp: 130,
    maxMana: 70,
    damage: 12,
    armor: 3,
    skills: [
      { id: "slash", name: "Corte Lunar", key: "1", cooldown: 650, mana: 0, range: 92, damage: 18, type: "single" },
      { id: "bulwark", name: "Bastião", key: "2", cooldown: 6000, mana: 18, type: "self", heal: 10, shield: 18 },
      { id: "taunt", name: "Impacto", key: "3", cooldown: 3500, mana: 16, range: 135, damage: 10, type: "area" },
    ],
  },
  Arcanista: {
    maxHp: 90,
    maxMana: 130,
    damage: 10,
    armor: 0,
    skills: [
      { id: "spark", name: "Fagulha Astral", key: "1", cooldown: 500, mana: 8, range: 175, damage: 16, type: "single" },
      { id: "nova", name: "Nova Rúnica", key: "2", cooldown: 4200, mana: 24, range: 155, damage: 22, type: "area" },
      { id: "mend", name: "Véu Arcano", key: "3", cooldown: 6500, mana: 20, type: "self", heal: 20, shield: 8 },
    ],
  },
  Patrulheiro: {
    maxHp: 105,
    maxMana: 95,
    damage: 11,
    armor: 1,
    skills: [
      { id: "arrow", name: "Flecha Certeira", key: "1", cooldown: 450, mana: 0, range: 190, damage: 14, type: "single" },
      { id: "volley", name: "Saraivada", key: "2", cooldown: 3800, mana: 18, range: 165, damage: 16, type: "area" },
      { id: "roll", name: "Passo Verde", key: "3", cooldown: 5200, mana: 14, type: "self", heal: 8, speedBurst: 1400 },
    ],
  },
  Clérigo: {
    maxHp: 115,
    maxMana: 115,
    damage: 9,
    armor: 1,
    skills: [
      { id: "smite", name: "Luz Punitiva", key: "1", cooldown: 650, mana: 8, range: 145, damage: 15, type: "single" },
      { id: "radiance", name: "Aurora", key: "2", cooldown: 5000, mana: 22, range: 135, damage: 12, type: "area", heal: 8 },
      { id: "heal", name: "Prece Viva", key: "3", cooldown: 6500, mana: 20, type: "self", heal: 28 },
    ],
  },
};

const ITEM_POOL = [
  { id: "moon-herb", name: "Erva Lunar", icon: "\u{1F33F}", rarity: "comum", kind: "consumível", heal: 28, usable: true, text: "Clique para restaurar 28 de vida." },
  { id: "mana-dew", name: "Orvalho de Mana", icon: "\u{1F4A7}", rarity: "comum", kind: "consumível", manaHeal: 24, usable: true, text: "Clique para restaurar 24 de mana." },
  { id: "rune-shard", name: "Fragmento Rúnico", icon: "\u{1F537}", rarity: "comum", kind: "material", shield: 8, usable: true, text: "Clique para converter em escudo rúnico." },
  { id: "boar-tusk", name: "Presa Rúnica", icon: "\u{1F9B7}", rarity: "incomum", kind: "troféu", shield: 14, usable: true, text: "Clique para esmagar e ganhar escudo temporário." },
  { id: "iron-sword", name: "Espada de Ferro", icon: "\u{1F5E1}\uFE0F", rarity: "incomum", kind: "equipamento", equipSlot: "arma", damageBonus: 3, usable: true, bonus: "+3 dano", text: "Clique para equipar na mão principal." },
  { id: "oak-bow", name: "Arco de Carvalho", icon: "\u{1F3F9}", rarity: "incomum", kind: "equipamento", equipSlot: "arma", damageBonus: 2, usable: true, bonus: "+2 dano", text: "Clique para equipar como arma à distância." },
  { id: "apprentice-staff", name: "Cajado de Aprendiz", icon: "\u{1FA84}", rarity: "incomum", kind: "equipamento", equipSlot: "arma", damageBonus: 2, manaBonus: 12, usable: true, bonus: "+2 dano, +12 mana", text: "Clique para equipar como foco arcano." },
  { id: "wooden-shield", name: "Escudo de Madeira", icon: "\u{1F6E1}\uFE0F", rarity: "incomum", kind: "equipamento", equipSlot: "escudo", shieldBonus: 10, usable: true, bonus: "+10 escudo", text: "Clique para equipar na mão secundária." },
  { id: "leather-armor", name: "Armadura de Couro", icon: "\u{1F94B}", rarity: "raro", kind: "equipamento", equipSlot: "peitoral", maxHpBonus: 20, usable: true, bonus: "+20 vida", text: "Clique para vestir." },
  { id: "copper-ring", name: "Anel de Cobre Antigo", icon: "\u{1F48D}", rarity: "raro", kind: "equipamento", equipSlot: "anel", damageBonus: 1, manaBonus: 8, usable: true, bonus: "+1 dano, +8 mana", text: "Clique para equipar. Concede dano e mana." },
  { id: "moon-helm", name: "Elmo Lunar", icon: "\u26D1\uFE0F", rarity: "épico", kind: "equipamento", equipSlot: "cabeca", maxHpBonus: 30, shieldBonus: 16, usable: true, bonus: "+30 vida, +16 escudo", text: "Clique para equipar na cabeça." },
  { id: "alpha-claw", name: "Garra do Alfa", icon: "\u{1F9FF}", rarity: "épico", kind: "equipamento", equipSlot: "amuleto", damageBonus: 4, maxHpBonus: 15, usable: true, bonus: "+4 dano, +15 vida", text: "Clique para equipar como amuleto." },
  { id: "small-gold-pouch", name: "Bolsa de Moedas", icon: "\u{1F45B}", rarity: "comum", kind: "tesouro", goldValue: 12, usable: true, text: "Clique para abrir e receber ouro." },
  { id: "wolf-pelt", name: "Pele de Lobo", icon: "\u{1F9E5}", rarity: "comum", kind: "material", shield: 10, usable: true, text: "Clique para improvisar proteção." },
  { id: "spider-silk", name: "Seda Sombria", icon: "\u{1F578}\uFE0F", rarity: "incomum", kind: "material", manaHeal: 16, usable: true, text: "Clique para canalizar energia arcana." },
  { id: "bandit-dagger", name: "Adaga do Saqueador", icon: "\u{1F5E1}\uFE0F", rarity: "raro", kind: "equipamento", equipSlot: "arma", damageBonus: 5, usable: true, bonus: "+5 dano", text: "Clique para equipar uma lâmina rápida." },
  { id: "wisp-orb", name: "Orbe de Fogo-Fátuo", icon: "\u{1F535}", rarity: "raro", kind: "equipamento", equipSlot: "amuleto", manaBonus: 18, damageBonus: 2, usable: true, bonus: "+18 mana, +2 dano", text: "Clique para equipar como amuleto arcano." },
  { id: "golem-core", name: "Núcleo de Golem", icon: "\u{1FAA8}", rarity: "épico", kind: "equipamento", equipSlot: "peitoral", maxHpBonus: 35, shieldBonus: 24, usable: true, bonus: "+35 vida, +24 escudo", text: "Clique para vestir uma armadura pesada." },
  { id: "royal-gold-cache", name: "Tesouro Antigo", icon: "\u{1F4B0}", rarity: "épico", kind: "tesouro", goldValue: 60, usable: true, text: "Clique para abrir e receber bastante ouro." },
  { id: "oriharukon-dust", name: "Poeira de Oriharucon", icon: "✨", rarity: "raro", kind: "refinação", maxRefine: 6, usable: true, text: "Refina itens até +6. Clique, depois clique no equipamento." },
  { id: "lac-dust", name: "Poeira de Lác", icon: "🌟", rarity: "épico", kind: "refinação", maxRefine: 9, usable: true, text: "Refina itens até +9. Clique, depois clique no equipamento." },
  { id: "fire-sword", name: "Espada de Fogo", icon: "🔥", rarity: "lendário", kind: "equipamento", equipSlot: "arma", damageBonus: 15, usable: true, bonus: "+15 dano", text: "Uma lâmina forjada nas chamas primordiais." },
  { id: "mount-pig", name: "Porco Rúnico", icon: "🐖", rarity: "comum", kind: "equipamento", equipSlot: "montaria", speedBonus: 4, usable: true, bonus: "+4 velocidade", text: "Clique para montar." },
  { id: "mount-horse", name: "Cavalo de Batalha", icon: "🐎", rarity: "incomum", kind: "equipamento", equipSlot: "montaria", speedBonus: 8, maxHpBonus: 10, usable: true, bonus: "+8 velocidade, +10 vida", text: "Clique para montar." },
  { id: "mount-fenrir", name: "Fenrir Sombrio", icon: "🐺", rarity: "épico", kind: "equipamento", equipSlot: "montaria", speedBonus: 14, maxHpBonus: 20, damageBonus: 4, usable: true, bonus: "+14 veloc., +20 vida, +4 dano", text: "Clique para montar uma fera das sombras." },
  { id: "crystal-dagger", name: "Adaga de Cristal", icon: "🗡️", rarity: "épico", kind: "equipamento", equipSlot: "arma", damageBonus: 10, usable: true, bonus: "+10 dano", text: "Lâmina lapidada em ametista pura com alto poder de corte." },
  { id: "crystal-armor", name: "Armadura de Quartzo", icon: "🥋", rarity: "épico", kind: "equipamento", equipSlot: "peitoral", maxHpBonus: 50, shieldBonus: 30, usable: true, bonus: "+50 vida, +30 escudo", text: "Peitoral brilhante imbuído com energias das profundezas." },
  { id: "drake-heart", name: "Coração de Vulcanus", icon: "💎", rarity: "lendário", kind: "equipamento", equipSlot: "amuleto", maxHpBonus: 60, manaBonus: 35, damageBonus: 6, usable: true, bonus: "+60 vida, +35 mana, +6 dano", text: "Amuleto que pulsa com o calor infinito do tirano astral." },
  { id: "blank-rune", name: "Runa em Branco", icon: "🪨", rarity: "comum", kind: "runa", stackable: true, usable: true, text: "Pedra rúnica virgem. Botão direito ou diga 'adura vita', 'adori mas flam', 'adevo grav tera' ou 'adori gran mort' para gravar." },
  { id: "rune-uh", name: "Runa de Cura Suprema", icon: "💙", rarity: "raro", kind: "runa", runeType: "uh", runeRange: 210, runeCooldown: 1100, stackable: true, usable: true, bonus: "UH · Cura intensa", text: "Clique para mirar em você ou em um aliado e restaurar grande quantidade de vida." },
  { id: "rune-gfb", name: "Runa Grande Bola de Fogo", icon: "☄️", rarity: "raro", kind: "runa", runeType: "gfb", runeRange: 230, runeRadius: 105, runeCooldown: 1600, stackable: true, usable: true, bonus: "GFB · Explosão em área", text: "Clique para mirar no chão e explodir chamas em área (escala com Magia e Nível)." },
  { id: "rune-sd", name: "Runa da Morte Súbita", icon: "💀", rarity: "épico", kind: "runa", runeType: "sd", runeRange: 240, runeCooldown: 1600, stackable: true, usable: true, bonus: "SD · Dano letal em alvo", text: "Clique para mirar em uma criatura ou rival PvP e causar dano sombrio massivo." },
  { id: "rune-mwall", name: "Runa de Muralha Mágica", icon: "🧱", rarity: "raro", kind: "runa", runeType: "mwall", runeRange: 220, runeCooldown: 1800, wallDuration: 20000, stackable: true, usable: true, bonus: "Magic Wall · Barreira 20s", text: "Clique para invocar uma barreira arcana sólida por 20s que bloqueia passagem." },
  { id: "amulet-of-loss", name: "Amuleto da Perda", icon: "📿", rarity: "épico", kind: "equipamento", equipSlot: "amuleto", maxHpBonus: 10, shieldBonus: 6, usable: true, bonus: "AoL · Protege XP/ouro ao morrer · +10 vida, +6 escudo", text: "Ao cair sem as 5 bênçãos do templo, parte-se para impedir toda perda de XP e ouro." },
];

const MONSTER_TYPES = [
  { id: "boar", name: "Javali Rúnico", eliteName: "Javali Alfa Rúnico", hp: 38, damage: 6, xp: 12, gold: [4, 8], speed: 1.15, loot: ["boar-tusk", "rune-shard", "moon-herb", "small-gold-pouch"] },
  { id: "wolf", name: "Lobo Cinzento", eliteName: "Lobo Lunar", hp: 46, damage: 8, xp: 16, gold: [6, 11], speed: 1.55, loot: ["wolf-pelt", "iron-sword", "moon-herb", "small-gold-pouch"] },
  { id: "spider", name: "Aranha Sombria", eliteName: "Tecelã Sombria", hp: 34, damage: 9, xp: 15, gold: [5, 10], speed: 1.35, loot: ["spider-silk", "mana-dew", "copper-ring", "small-gold-pouch"] },
  { id: "bandit", name: "Saqueador da Trilha", eliteName: "Capitão Saqueador", hp: 58, damage: 11, xp: 22, gold: [12, 22], speed: 1.2, loot: ["bandit-dagger", "oak-bow", "leather-armor", "blank-rune", "oriharukon-dust"] },
  { id: "skeleton", name: "Guerreiro Esqueleto", eliteName: "Senhor dos Ossos", hp: 52, damage: 10, xp: 20, gold: [8, 16], speed: 1.1, loot: ["iron-sword", "wooden-shield", "moon-herb", "blank-rune", "small-gold-pouch"] },
  { id: "cultist", name: "Invocador das Sombras", eliteName: "Arquimago Corrompido", hp: 64, damage: 13, xp: 28, gold: [14, 25], speed: 1.25, loot: ["apprentice-staff", "mana-dew", "rune-sd", "blank-rune", "oriharukon-dust"] },
  { id: "wisp", name: "Fogo-Fátuo", eliteName: "Fogo-Fátuo Ancião", hp: 30, damage: 12, xp: 24, gold: [10, 18], speed: 1.75, loot: ["wisp-orb", "mana-dew", "rune-uh", "blank-rune", "spider-silk"] },
  { id: "golem", name: "Golem de Pedra", eliteName: "Golem Ancestral", hp: 86, damage: 14, xp: 34, gold: [18, 32], speed: 0.72, loot: ["golem-core", "moon-helm", "rune-mwall", "royal-gold-cache", "lac-dust"] },
  { id: "corrupted_knight", name: "Cavaleiro do Caos", eliteName: "Lorde Caótico de Batalha", hp: 125, damage: 18, xp: 52, gold: [24, 46], speed: 1.15, loot: ["iron-sword", "leather-armor", "rune-uh", "oriharukon-dust", "royal-gold-cache"] },
  { id: "crystal_scorpion", name: "Escorpião de Cristal", eliteName: "Escorpião Ametista Ancião", hp: 96, damage: 16, xp: 44, gold: [20, 38], speed: 1.4, loot: ["crystal-dagger", "crystal-armor", "rune-gfb", "mana-dew", "lac-dust"] },
  { id: "specter", name: "Espectro Abissal", eliteName: "Val'Karis, o Arauto", hp: 110, damage: 17, xp: 48, gold: [22, 42], speed: 1.45, loot: ["crystal-dagger", "wisp-orb", "rune-mwall", "rune-sd", "oriharukon-dust"] },
  { id: "drake", name: "Draco de Magma", eliteName: "Vulcanus, o Tirano", hp: 185, damage: 24, xp: 80, gold: [40, 85], speed: 1.25, loot: ["fire-sword", "drake-heart", "rune-gfb", "royal-gold-cache", "lac-dust"] },
  { id: "demon_lord", name: "Demônio Astral", eliteName: "Khar'Thun, o Tirano Astral", hp: 250, damage: 32, xp: 120, gold: [50, 110], speed: 1.3, loot: ["fire-sword", "drake-heart", "rune-sd", "amulet-of-loss", "lac-dust"] },
];

function loadJsonFile(file, label) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(file)) return {};
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    console.warn(`Não foi possível carregar ${label}:`, error.message);
    return {};
  }
}

function loadCharacters() {
  return loadJsonFile(CHARACTERS_FILE, "personagens");
}

const database = createDatabase(DATA_DIR);
if (!database.isRemote) {
  database.importLegacy(loadJsonFile(ACCOUNTS_FILE, "contas"), loadCharacters());
}
const characterStore = database.loadCharacters();
const accountStore = database.loadAccounts();
const marketStore = typeof database.loadMarket === "function" ? database.loadMarket() : {};

async function ensureStoreReady(options = {}) {
  await database.ready();
  if (database.isRemote) {
    await database.syncInto(accountStore, characterStore, options, marketStore);
  }
}

function playerDefense(player) {
  if (!player) return 0;
  const config = getClassConfig(player.className);
  const defenseLevel = Number(player.proficiencies?.defense?.level || 1);
  const resilience = Number(playerAttributes(player).resilience || 0);
  return Number(player.defense || 0) + Number(config.armor || 0) + Math.floor(defenseLevel / 12) + resilience;
}

// Sanitize character store so no character retains cheated/inflated stats
for (const [key, character] of Object.entries(characterStore)) {
  let changed = false;
  if (Number(character.gold || 0) > 100_000) {
    character.gold = 0;
    changed = true;
  }
  if (Number(character.defense || 0) > 100) {
    character.defense = 0;
    changed = true;
  }
  if (character.attributes && Number(character.attributes.resilience || 0) > 100) {
    character.attributes.resilience = 0;
    changed = true;
  }
  if (character.proficiencies?.defense && Number(character.proficiencies.defense.level || 0) > 100) {
    character.proficiencies.defense.level = 10;
    changed = true;
  }
  if (Array.isArray(character.inventory)) {
    const beforeLen = character.inventory.length;
    character.inventory = character.inventory.filter((item) => item.id !== "fire-sword" || character.level >= 40);
    if (character.inventory.length !== beforeLen) changed = true;
  }
  if (changed) {
    database.upsertCharacter(key, character);
  }
}

function characterKey(userId, name, className) {
  return `${userId}::${String(name || "viajante").trim().toLowerCase()}::${className}`;
}

function legacyCharacterKey(name, className) {
  return `${String(name || "viajante").trim().toLowerCase()}::${className}`;
}

function snapshotPlayer(player) {
  return {
    userId: player.userId,
    account: player.account || "",
    name: player.name,
    className: player.className,
    hp: player.hp,
    maxHp: player.maxHp,
    mana: player.mana,
    maxMana: player.maxMana,
    level: player.level,
    xp: player.xp,
    xpToNext: xpNeededForLevel(player.level),
    gold: player.gold,
    defense: Number(player.defense || 0),
    floor: player.floor || 1,
    rescueAvailableAt: player.rescueAvailableAt || 0,
    inventory: player.inventory,
    depot: Array.isArray(player.depot) ? player.depot : [],
    equipment: player.equipment || {},
    blessings: normalizeBlessings(player.blessings),
    proficiencies: player.proficiencies || baseProficiencies(player.className),
    talentPoints: player.talentPoints || 0,
    attributes: player.attributes || baseAttributes(),
    stats: player.stats || {},
    history: player.history || [],
    achievements: player.achievements || [],
    quests: baseQuests(player.quests),
    huntingTasks: normalizeHuntingTasks(player.huntingTasks),
    createdAt: player.createdAt,
    updatedAt: Date.now(),
  };
}

function persistPlayer(player) {
  if (!player || player.isBot) return;
  const key = player.storageKey || characterKey(player.userId, player.name, player.className);
  const snapshot = snapshotPlayer(player);
  characterStore[key] = snapshot;
  database.upsertCharacter(key, snapshot);
}

function addHistory(player, type, text, extra = {}) {
  player.history = player.history || [];
  player.history.unshift({ id: crypto.randomUUID(), at: Date.now(), type, text, ...extra });
  player.history = player.history.slice(0, 80);
  persistPlayer(player);
}

function unlockAchievement(player, id, name, text) {
  player.achievements = player.achievements || [];
  if (player.achievements.some((item) => item.id === id)) return;
  player.achievements.unshift({ id, name, text, at: Date.now() });
  addHistory(player, "achievement", `Conquista desbloqueada: ${name}`);
  addChat("Conquista", `${player.name} desbloqueou: ${name}.`);
}

function baseStats() {
  return { kills: 0, eliteKills: 0, deaths: 0, itemsFound: 0, itemsUsed: 0, goldEarned: 0, xpEarned: 0, levelUps: 0 };
}

function baseAttributes() {
  return { power: 0, vitality: 0, focus: 0, resilience: 0 };
}

function playerAttributes(player) {
  return { ...baseAttributes(), ...(player.attributes || {}) };
}

function baseProficiencies(className) {
  const levels = {
    "Guardião": { melee: 10, distance: 1, magic: 1, defense: 10 },
    Arcanista: { melee: 1, distance: 2, magic: 10, defense: 3 },
    Patrulheiro: { melee: 3, distance: 10, magic: 2, defense: 5 },
    "Clérigo": { melee: 3, distance: 1, magic: 8, defense: 7 },
  }[className] || { melee: 5, distance: 5, magic: 5, defense: 5 };
  return Object.fromEntries(Object.entries(levels).map(([key, level]) => [key, { level, xp: 0 }]));
}

function proficiencyTarget(level) {
  return 24 + Number(level || 1) * 16;
}

function gainProficiency(player, key, amount = 1) {
  player.proficiencies = { ...baseProficiencies(player.className), ...(player.proficiencies || {}) };
  const skill = player.proficiencies[key] || { level: 1, xp: 0 };
  skill.xp = Number(skill.xp || 0) + amount;
  while (skill.xp >= proficiencyTarget(skill.level) && skill.level < 100) {
    skill.xp -= proficiencyTarget(skill.level);
    skill.level += 1;
    const label = key === "melee" ? "Combate" : key === "distance" ? "Distância" : key === "magic" ? "Magia" : "Defesa";
    addHistory(player, "proficiency", `${label} avançou para ${skill.level}.`, { proficiency: key, level: skill.level });
  }
  player.proficiencies[key] = skill;
  persistPlayer(player);
}

function classAttackProficiency(player) {
  if (player.className === "Patrulheiro") return "distance";
  if (player.className === "Arcanista" || player.className === "Clérigo") return "magic";
  return "melee";
}

const players = new Map();
const parties = new Map();
const sockets = new Set();
const effects = [];
const corpses = [];
const telegraphs = [];
const magicWalls = [];
const chat = [
  {
    id: crypto.randomUUID(),
    at: Date.now(),
    name: "Sistema",
    text: "Bem-vindo à Clareira Lunar de Asteria. Agora o mundo pulsa em tempo real via WebSocket.",
    channel: "system",
    kind: "system",
  },
];

const npcs = [
  { id: "elder-mira", name: "Mira", role: "Anciã Lunar", temple: true, x: 1180, y: 705, floor: 1, direction: "south", text: "Bem-vindo à Vila Lunar. Clique em mim para receber as Bênçãos do Templo e proteger sua alma." },
  { id: "blacksmith-orun", name: "Orun", role: "Forjador de Runas", x: 1390, y: 885, floor: 1, direction: "west", text: "Esta é a forja da vila. Diga 'adori gran mort' ou 'adura vita' com uma Runa em Branco para gravar poder arcano." },
  { id: "merchant-lyra", name: "Lyra", role: "Mercadora da Vila", x: 970, y: 850, floor: 1, direction: "east", shop: "starter", text: "Tenho poções, runas em branco, UH, GFB e equipamentos iniciais." },
  { id: "warden-tor", name: "Tor", role: "Guarda do Portão Sul", x: 1180, y: 1015, floor: 1, direction: "north", text: "Além do portão termina a zona neutra. Prepare seu equipamento antes de sair." },
  { id: "druid-ena", name: "Ena", role: "Druida Raiz-Funda", temple: true, x: 1720, y: 915, floor: 2, direction: "south", text: "As raízes sentem cada criatura do bosque. Posso abençoar sua jornada neste santuário." },
  { id: "scout-varen", name: "Varen", role: "Batedor do Bosque", x: 1930, y: 1095, floor: 2, direction: "west", text: "A estrada oriental leva aos ninhos. Não avance sem poções e runas." },
  { id: "merchant-nara", name: "Nara", role: "Mercadora do Bosque", x: 1510, y: 1060, floor: 2, direction: "east", shop: "forest", text: "Tenho suprimentos, runas mágicas e armas leves para quem enfrenta os perigos além dos muros." },
  { id: "warden-ivar", name: "Ivar", role: "Guarda do Portão Sul", x: 1720, y: 1225, floor: 2, direction: "north", text: "A vila termina neste portão. Fora dele, mantenha sua arma pronta." },
  { id: "archivist-sel", name: "Sel", role: "Arquivista das Cinzas", temple: true, x: 1040, y: 1125, floor: 3, direction: "south", text: "As ruínas guardam relíquias e perigos. Receba as bênçãos ancestrais antes de partir." },
  { id: "captain-brann", name: "Brann", role: "Capitão do Bastião", x: 1250, y: 1305, floor: 3, direction: "west", text: "Expulse os saqueadores e a passagem voltará a ser segura." },
  { id: "relic-merchant-ursa", name: "Ursa", role: "Mercadora de Relíquias", x: 830, y: 1270, floor: 3, direction: "east", shop: "relics", text: "As cinzas escondem artefatos valiosos. Vendo Runas SD, Magic Walls e o raro Amuleto da Perda." },
  { id: "warden-korr", name: "Korr", role: "Guarda do Portão Sul", x: 1040, y: 1435, floor: 3, direction: "north", text: "Além do portão, as muralhas já não podem proteger você." },
  { id: "oracle-nyx", name: "Nyx", role: "Oráculo Ancestral", temple: true, x: 2060, y: 845, floor: 4, direction: "south", text: "O núcleo da cripta despertou. Proteja sua alma com bênçãos antes de prosseguir." },
  { id: "keeper-dor", name: "Dor", role: "Guardião da Cripta", x: 2270, y: 1025, floor: 4, direction: "west", text: "Os golens protegem tesouros antigos, mas cobram um preço alto." },
  { id: "merchant-vesper", name: "Vesper", role: "Mercador Ancestral", x: 1850, y: 990, floor: 4, direction: "east", shop: "ancestral", text: "Tesouros antigos exigem preparo. Tenho runas poderosas e o Amuleto da Perda." },
  { id: "warden-mor", name: "Mor", role: "Guarda do Portão Sul", x: 2060, y: 1155, floor: 4, direction: "north", text: "Este é o último abrigo antes do coração da cripta." },
  { id: "sage-thalor", name: "Thalor", role: "Sábio dos Cristais", temple: true, x: 1240, y: 1285, floor: 5, direction: "south", text: "As ressonâncias de ametista neste abismo guardam energias puras e bênçãos protetoras." },
  { id: "artisan-kael", name: "Kael", role: "Lapidador Arcano", x: 1450, y: 1455, floor: 5, direction: "west", text: "Traga lascas puras de quartzo e poeiras de refinação para moldar armas afiadas." },
  { id: "merchant-zephyr", name: "Zephyr", role: "Mercador Abissal", x: 1030, y: 1430, floor: 5, direction: "east", shop: "crystal", text: "Negocio os tesouros raros das profundezas de quartzo, runas e proteções místicas." },
  { id: "warden-kaelen", name: "Kaelen", role: "Guarda do Abismo", x: 1240, y: 1595, floor: 5, direction: "north", text: "Cuidado ao avançar: adiante a luz dos cristais enfraquece e os espectros caçam nas sombras." },
  { id: "warlord-ignis", name: "Ignis", role: "Senhor do Magma", temple: true, x: 1980, y: 965, floor: 6, direction: "south", text: "Você alcançou a Forja Primordial. Abençoe seu espírito antes de encarar os dracos." },
  { id: "smith-volkan", name: "Volkan", role: "Mestre da Forja Astral", x: 2190, y: 1135, floor: 6, direction: "west", text: "Aqui nascem as lâminas mais letais de Asteria. O fogo consome os fracos." },
  { id: "merchant-cinder", name: "Cinder", role: "Mercador das Cinzas", x: 1770, y: 1110, floor: 6, direction: "east", shop: "magma", text: "Vendo relíquias forjadas no fogo eterno, runas ancestrais e o Coração do Tirano." },
  { id: "warden-pyro", name: "Pyro", role: "Sentinela da Forja", x: 1980, y: 1275, floor: 6, direction: "north", text: "Além deste ponto, o solo ferve sob a cólera de dracos ancestrais." },
];

const SHOP_CATALOGS = {
  starter: [
    { itemId: "moon-herb", price: 18 },
    { itemId: "mana-dew", price: 20 },
    { itemId: "blank-rune", price: 20 },
    { itemId: "rune-uh", price: 38 },
    { itemId: "rune-gfb", price: 45 },
    { itemId: "wooden-shield", price: 55 },
    { itemId: "iron-sword", price: 75 },
    { itemId: "mount-pig", price: 800 },
  ],
  forest: [
    { itemId: "moon-herb", price: 22 },
    { itemId: "mana-dew", price: 24 },
    { itemId: "blank-rune", price: 20 },
    { itemId: "rune-uh", price: 36 },
    { itemId: "rune-gfb", price: 42 },
    { itemId: "rune-mwall", price: 55 },
    { itemId: "oak-bow", price: 85 },
    { itemId: "leather-armor", price: 130 },
  ],
  relics: [
    { itemId: "rune-shard", price: 34 },
    { itemId: "blank-rune", price: 20 },
    { itemId: "rune-mwall", price: 52 },
    { itemId: "rune-sd", price: 75 },
    { itemId: "copper-ring", price: 145 },
    { itemId: "bandit-dagger", price: 170 },
    { itemId: "wisp-orb", price: 240 },
    { itemId: "amulet-of-loss", price: 650 },
    { itemId: "mount-horse", price: 2500 },
  ],
  ancestral: [
    { itemId: "blank-rune", price: 20 },
    { itemId: "rune-uh", price: 35 },
    { itemId: "rune-sd", price: 70 },
    { itemId: "royal-gold-cache", price: 150 },
    { itemId: "moon-helm", price: 310 },
    { itemId: "alpha-claw", price: 360 },
    { itemId: "golem-core", price: 420 },
    { itemId: "amulet-of-loss", price: 600 },
    { itemId: "mount-fenrir", price: 6500 },
  ],
  crystal: [
    { itemId: "moon-herb", price: 25 },
    { itemId: "mana-dew", price: 28 },
    { itemId: "rune-uh", price: 35 },
    { itemId: "rune-gfb", price: 40 },
    { itemId: "rune-mwall", price: 50 },
    { itemId: "rune-sd", price: 68 },
    { itemId: "oriharukon-dust", price: 250 },
    { itemId: "amulet-of-loss", price: 580 },
    { itemId: "crystal-dagger", price: 720 },
    { itemId: "crystal-armor", price: 980 },
  ],
  magma: [
    { itemId: "moon-herb", price: 30 },
    { itemId: "mana-dew", price: 35 },
    { itemId: "rune-uh", price: 35 },
    { itemId: "rune-gfb", price: 40 },
    { itemId: "rune-sd", price: 65 },
    { itemId: "amulet-of-loss", price: 560 },
    { itemId: "lac-dust", price: 600 },
    { itemId: "drake-heart", price: 2400 },
    { itemId: "fire-sword", price: 12000 },
  ],
};

const monsters = Array.from({ length: WORLD.floors.length * 24 }, (_, index) => createMonster(index + 1));


const verifiedTokens = new Map();

function unauthorized(message = "Sessão ausente ou expirada.") {
  const error = new Error(message);
  error.statusCode = 401;
  return error;
}

function bearerToken(req) {
  const header = String(req.headers.authorization || "");
  return header.startsWith("Bearer ") ? header.slice(7).trim() : "";
}

function normalizeAccount(value) {
  return String(value || "").trim().toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 32);
}

function passwordHash(password, salt) {
  return `scrypt$${crypto.scryptSync(String(password), salt, 32).toString("hex")}`;
}

function verifyPassword(password, account) {
  const stored = String(account?.passwordHash || "");
  const expected = stored.startsWith("scrypt$")
    ? passwordHash(password, account.salt)
    : crypto.createHash("sha256").update(`${account.salt}:${password}`).digest("hex");
  const actualBuffer = Buffer.from(stored);
  const expectedBuffer = Buffer.from(expected);
  return actualBuffer.length === expectedBuffer.length && crypto.timingSafeEqual(actualBuffer, expectedBuffer);
}

function localUser(account) {
  const key = normalizeAccount(account?.username || account);
  const username = account?.username || key;
  return { id: `local:${key}`, email: "", user_metadata: { username }, local: true };
}

function createLocalToken(username) {
  const encoded = Buffer.from(normalizeAccount(username)).toString("base64url");
  const expires = Math.floor(Date.now() / 1000) + 12 * 60 * 60;
  const signature = crypto.createHmac("sha256", LOCAL_SESSION_SECRET).update(`${encoded}.${expires}`).digest("base64url");
  return `local.${encoded}.${expires}.${signature}`;
}

function verifyLocalToken(token) {
  if (!String(token).startsWith("local.")) return null;
  const [, encoded, expires, signature] = String(token).split(".");
  if (!encoded || !expires || !signature || Number(expires) <= Math.floor(Date.now() / 1000)) throw unauthorized();
  const expected = crypto.createHmac("sha256", LOCAL_SESSION_SECRET).update(`${encoded}.${expires}`).digest("base64url");
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(actualBuffer, expectedBuffer)) throw unauthorized();
  const key = normalizeAccount(Buffer.from(encoded, "base64url").toString("utf8"));
  const account = accountStore[key];
  if (!account) throw unauthorized("Conta local não encontrada.");
  return localUser(account);
}

async function authenticateLocalAccount(username, password, create = false) {
  const key = normalizeAccount(username);
  if (key.length < 3) throw unauthorized("A conta precisa ter pelo menos 3 caracteres.");
  if (String(password || "").length < 6) throw unauthorized("A senha precisa ter pelo menos 6 caracteres.");
  let account = accountStore[key];
  if (create) {
    if (account) {
      const error = new Error("Esta conta já existe.");
      error.statusCode = 409;
      throw error;
    }
    const salt = crypto.randomBytes(12).toString("hex");
    account = { username: String(username).trim().slice(0, 32), salt, passwordHash: passwordHash(password, salt), createdAt: Date.now(), lastLoginAt: Date.now() };
    accountStore[key] = account;
  } else {
    if (!account || !verifyPassword(password, account)) throw unauthorized("Conta ou senha inválida.");
    if (!String(account.passwordHash).startsWith("scrypt$")) account.passwordHash = passwordHash(password, account.salt);
    account.lastLoginAt = Date.now();
  }
  await database.upsertAccount(key, account);
  const user = localUser(account);
  return { user, access_token: createLocalToken(account.username), token_type: "bearer", expires_in: 43200 };
}

async function verifyAccessToken(token) {
  if (!token) throw unauthorized();
  const local = verifyLocalToken(token);
  if (local) return local;
  const cached = verifiedTokens.get(token);
  if (cached && cached.expiresAt > Date.now()) return cached.user;

  let response;
  try {
    response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (_) {
    const error = new Error("Não foi possível validar a sessão com o Supabase.");
    error.statusCode = 503;
    throw error;
  }

  if (!response.ok) {
    verifiedTokens.delete(token);
    throw unauthorized();
  }

  const user = await response.json();
  verifiedTokens.set(token, { user, expiresAt: Date.now() + 20_000 });
  if (verifiedTokens.size > 250) verifiedTokens.delete(verifiedTokens.keys().next().value);
  return user;
}

function displayName(user) {
  return String(user?.user_metadata?.username || user?.email?.split("@")[0] || "Viajante").slice(0, 18);
}

function ownedPlayer(playerId, userId) {
  let player = players.get(playerId);
  if (!player && playerId) {
    for (const [key, saved] of Object.entries(characterStore)) {
      if ((saved.id === playerId || key === playerId || String(saved.storageKey) === playerId) && (saved.userId === userId || !saved.userId)) {
        player = createPlayer(saved, { id: userId, email: saved.email || "", user_metadata: { name: saved.account } });
        player.id = playerId;
        players.set(playerId, player);
        break;
      }
    }
  }
  if (!player || player.userId !== userId) {
    const error = new Error("Personagem não encontrado para esta conta.");
    error.statusCode = 404;
    throw error;
  }
  return player;
}

function isTestCharacter(key, character) {
  const name = String(character.name || key || "").toLowerCase();
  const account = String(character.account || "").toLowerCase();
  return name.startsWith("smoke") || account === "smokeaccount";
}

function savedCharactersList(userId, { includeTests = false, accountName = "" } = {}) {
  const accountKey = normalizeAccount(accountName);
  return Object.entries(characterStore)
    .filter(([key, character]) => (character.userId === userId || (!character.userId && normalizeAccount(character.account) === accountKey)) && (includeTests || !isTestCharacter(key, character)))
    .map(([key, character]) => {
      return {
        key,
        name: character.name,
        className: character.className,
        level: character.level || 1,
        xp: character.xp || 0,
        gold: character.gold || 0,
        defense: playerDefense(character),
        floor: character.floor || 1,
        maxHp: character.maxHp || 0,
        maxMana: character.maxMana || 0,
        inventoryCount: (character.inventory || []).reduce((sum, item) => sum + Number(item.qty || 1), 0),
        achievementsCount: (character.achievements || []).length,
        historyCount: (character.history || []).length,
        stats: character.stats || baseStats(),
        proficiencies: character.proficiencies || baseProficiencies(character.className),
        talentPoints: character.talentPoints || 0,
        attributes: character.attributes || baseAttributes(),
        lastHistory: (character.history || []).slice(0, 3),
        account: character.account || "",
        isCurrentAccount: true,
        updatedAt: character.updatedAt || character.createdAt || 0,
      };
    })
    .sort((a, b) => Number(b.isCurrentAccount) - Number(a.isCurrentAccount) || b.level - a.level || b.updatedAt - a.updatedAt);
}

function deleteSavedCharacter(userId, key, name, className, accountName = "") {
  const safeKey = String(key || characterKey(userId, name, className || "Guardião"));
  const character = characterStore[safeKey];
  if (!character || (character.userId !== userId && normalizeAccount(character.account) !== normalizeAccount(accountName))) return null;
  delete characterStore[safeKey];
  database.deleteCharacter(safeKey);
  for (const [playerId, player] of players.entries()) {
    if (characterKey(player.userId, player.name, player.className) === safeKey) players.delete(playerId);
  }
  return character;
}
function createMonster(number) {
  const floorCount = WORLD.floors.length;
  const floor = ((number - 1) % floorCount) + 1;
  const region = mapRegions.regions(floor)[Math.floor((number - 1) / floorCount) % 3];
  const allowed = region.kinds;
  const poolIndex = (Math.floor((number - 1) / floorCount) + number) % allowed.length;
  const archetype = MONSTER_TYPES.find((item) => item.id === allowed[poolIndex]) || MONSTER_TYPES[0];
  const elite = number % 6 === 0 || archetype.id === "demon_lord" || (floor >= 5 && number % 3 === 0);
  const floorScale = (1 + (floor - 1) * 0.48) * region.scale;
  const hp = Math.round(archetype.hp * floorScale * (elite ? 1.55 : 1));
  const goldMin = archetype.gold?.[0] || 3;
  const goldMax = archetype.gold?.[1] || goldMin + 4;
  const angle = Math.random() * Math.PI * 2;
  const distance = Math.sqrt(Math.random()) * region.radius * 0.8;
  let x = region.x + Math.cos(angle) * distance;
  let y = region.y + Math.sin(angle) * distance;
  for (let attempt = 0; attempt < 80 && insideSafeBounds({ x, y, floor }, 170); attempt += 1) {
    x = 260 + Math.random() * (WORLD.width - 520);
    y = 220 + Math.random() * (WORLD.height - 440);
  }
  return {
    id: `monster-${number}`,
    spawnNumber: number,
    floor,
    kind: archetype.id,
    type: elite ? archetype.eliteName : archetype.name,
    x,
    y,
    hp,
    maxHp: hp,
    damage: Math.round(archetype.damage * floorScale * (elite ? 1.35 : 1)),
    xp: Math.round(archetype.xp * floorScale * (elite ? 1.75 : 1)),
    gold: Math.round((goldMin + Math.random() * (goldMax - goldMin)) * (1 + floor * 0.28) * (elite ? 1.6 : 1)),
    speed: archetype.speed,
    lootTable: archetype.loot,
    dir: Math.random() * Math.PI * 2,
    nextTurn: Date.now() + Math.random() * 3000,
    nextAttackAt: 0,
    nextSkillAt: Date.now() + 4000 + Math.random() * 5000,
    elite,
  };
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 1024 * 64) {
        reject(new Error("Payload muito grande"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (error) {
        reject(error);
      }
    });
  });
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getClassConfig(className) {
  return CLASS_CONFIG[className] || CLASS_CONFIG.Guardião;
}

function createPlayer(body, user) {
  const className = String(body.className || "Guardião").split(" ").pop();
  const safeClass = CLASS_CONFIG[className] ? className : "Guardião";
  const config = getClassConfig(safeClass);
  const name = String(body.name || "Viajante").slice(0, 18).trim() || "Viajante";
  const account = displayName(user);
  const modernKey = characterKey(user.id, name, safeClass);
  const legacyKey = legacyCharacterKey(name, safeClass);
  const storageKey = characterStore[modernKey] ? modernKey : characterStore[legacyKey] ? legacyKey : modernKey;
  const saved = characterStore[storageKey];
  const id = crypto.randomUUID();

  if (saved) {
    const savedSpawn = spawnForFloor(saved.floor || 1);
    const player = {
      id,
      storageKey,
      userId: user.id,
      account: saved.account || account,
      name: saved.name || name,
      className: saved.className || safeClass,
      x: savedSpawn.x + Math.random() * 80 - 40,
      y: savedSpawn.y + Math.random() * 80 - 40,
      hp: Math.min(saved.maxHp || config.maxHp, Math.max(1, saved.hp || saved.maxHp || config.maxHp)),
      maxHp: saved.maxHp || config.maxHp,
      mana: Math.min(saved.maxMana || config.maxMana, saved.mana || saved.maxMana || config.maxMana),
      maxMana: saved.maxMana || config.maxMana,
      shield: 0,
      dead: false,
      level: saved.level || 1,
      xp: saved.xp || 0,
      gold: saved.gold || 0,
      defense: Number(saved.defense || 0),
      floor: saved.floor || 1,
      inventory: Array.isArray(saved.inventory) ? saved.inventory : [],
      depot: Array.isArray(saved.depot) ? saved.depot : [],
      equipment: saved.equipment || {},
      blessings: normalizeBlessings(saved.blessings),
      proficiencies: { ...baseProficiencies(saved.className || safeClass), ...(saved.proficiencies || {}) },
      talentPoints: saved.talentPoints || 0,
      attributes: playerAttributes(saved),
      stats: { ...baseStats(), ...(saved.stats || {}) },
      history: Array.isArray(saved.history) ? saved.history : [],
      achievements: Array.isArray(saved.achievements) ? saved.achievements : [],
      quests: baseQuests(saved.quests),
      huntingTasks: normalizeHuntingTasks(saved.huntingTasks),
      createdAt: saved.createdAt || Date.now(),
      cooldowns: {},
      runeCooldownUntil: 0,
      nextConjureAt: 0,
      lastDeathReport: null,
      status: {},
      lastSeen: Date.now(),
      nextBasicAt: 0,
      direction: "south",
      movingUntil: 0,
      rescueAvailableAt: saved.rescueAvailableAt || 0,
      pvpEnabled: false,
      pvpLockedUntil: 0,
      lastChatAt: 0,
    };
    addHistory(player, "login", "Retornou à Clareira Lunar.");
    persistPlayer(player);
    return player;
  }

  const player = {
    id,
    storageKey,
    userId: user.id,
    account,
    name,
    className: safeClass,
    x: WORLD.spawn.x + Math.random() * 80 - 40,
    y: WORLD.spawn.y + Math.random() * 80 - 40,
    hp: config.maxHp,
    maxHp: config.maxHp,
    mana: config.maxMana,
    maxMana: config.maxMana,
    shield: 0,
    dead: false,
    level: 1,
    xp: 0,
    gold: 0,
    defense: 0,
    floor: 1,
    inventory: [
      { ...ITEM_POOL[0], uid: crypto.randomUUID(), qty: 2 },
      { ...ITEM_POOL[1], uid: crypto.randomUUID(), qty: 1 },
      { ...ITEM_POOL[4], uid: crypto.randomUUID(), qty: 1 },
    ],
    depot: [],
    equipment: {},
    blessings: [],
    proficiencies: baseProficiencies(safeClass),
    talentPoints: 0,
    attributes: baseAttributes(),
    stats: baseStats(),
    history: [],
    achievements: [],
    quests: baseQuests(),
    huntingTasks: normalizeHuntingTasks(),
    createdAt: Date.now(),
    cooldowns: {},
    runeCooldownUntil: 0,
    nextConjureAt: 0,
    lastDeathReport: null,
    status: {},
    lastSeen: Date.now(),
    nextBasicAt: 0,
    direction: "south",
    movingUntil: 0,
    rescueAvailableAt: 0,
    pvpEnabled: false,
    pvpLockedUntil: 0,
    lastChatAt: 0,
  };
  addHistory(player, "created", `Criou ${player.name}, ${player.className}.`);
  unlockAchievement(player, "first-step", "Primeiro Passo", "Entrou em Asteria pela primeira vez.");
  persistPlayer(player);
  return player;
}

function playerHpRegenAmount(player) {
  if (!player) return 0;
  const vitality = Number(playerAttributes(player).vitality || 0);
  const base = isInSafeArea(player)
    ? Math.max(6, Math.round((player.maxHp || 100) * 0.05))
    : Math.max(3, Math.round((player.maxHp || 100) * 0.025));
  return base + Math.floor(vitality * 0.5);
}

function playerManaRegenAmount(player) {
  if (!player) return 0;
  const focus = Number(playerAttributes(player).focus || 0);
  const base = isInSafeArea(player)
    ? Math.max(5, Math.round((player.maxMana || 80) * 0.05))
    : Math.max(3, Math.round((player.maxMana || 80) * 0.028));
  return base + Math.floor(focus * 0.5);
}

function publicPlayer(player) {
  return {
    id: player.id,
    name: player.name,
    className: player.className,
    x: player.x,
    y: player.y,
    hp: player.hp,
    maxHp: player.maxHp,
    hpRegen: playerHpRegenAmount(player),
    mana: player.mana,
    maxMana: player.maxMana,
    manaRegen: playerManaRegenAmount(player),
    shield: player.shield,
    dead: Boolean(player.dead),
    level: player.level,
    xp: player.xp,
    xpToNext: xpNeededForLevel(player.level),
    gold: player.gold,
    defense: playerDefense(player),
    floor: player.floor || 1,
    rescueAvailableAt: player.rescueAvailableAt || 0,
    inventory: player.inventory.map((item) => ({ ...item, sellValue: itemSellValue(item) })),
    inventoryLimit: 48,
    depot: (player.depot || []).map((item) => ({ ...item, sellValue: itemSellValue(item) })),
    depotLimit: 60,
    equipment: player.equipment || {},
    blessings: normalizeBlessings(player.blessings),
    blessingCost: blessingCostForLevel(player.level),
    blessingCatalog: BLESSING_DEFINITIONS,
    runeSpells: RUNE_SPELLS,
    runeCooldownUntil: Number(player.runeCooldownUntil || 0),
    lastDeathReport: player.lastDeathReport || null,
    proficiencies: player.proficiencies || baseProficiencies(player.className),
    talentPoints: player.talentPoints || 0,
    attributes: playerAttributes(player),
    pvpEnabled: Boolean(player.pvpEnabled),
    pvpLockSeconds: Math.max(0, Math.ceil((Number(player.pvpLockedUntil || 0) - Date.now()) / 1000)),
    direction: player.direction || "south",
    moving: Date.now() < Number(player.movingUntil || 0),
    stats: player.stats || baseStats(),
    history: (player.history || []).slice(0, 12),
    achievements: player.achievements || [],
    quests: QUEST_DEFINITIONS.filter((q) => !q.floor || q.floor <= Math.max(4, Number(player.floor || 1))).map((quest) => ({ ...quest, ...(baseQuests(player.quests)[quest.id] || {}) })),
    huntingTasks: serializeHuntingTasksForClient(player.huntingTasks),
    forgeRecipes: FORGE_RECIPES,
    party: serializePartyForPlayer(parties, players, player),
    conditions: playerConditions(player),
    inSafeArea: isInSafeArea(player),
    skills: getClassConfig(player.className).skills,
    cooldowns: player.cooldowns,
    lastSeen: player.lastSeen,
  };
}

function publicPresence(player) {
  return {
    id: player.id,
    name: player.name,
    className: player.className,
    x: player.x,
    y: player.y,
    hp: player.hp,
    maxHp: player.maxHp,
    shield: player.shield,
    dead: Boolean(player.dead),
    level: player.level,
    floor: player.floor || 1,
    pvpEnabled: Boolean(player.pvpEnabled),
    direction: player.direction || "south",
    moving: Date.now() < Number(player.movingUntil || 0),
    inSafeArea: isInSafeArea(player),
  };
}

function isInSafeArea(entity) {
  return insideSafeBounds(entity);
}

function insideSafeBounds(entity, padding = 0) {
  const area = Number(entity?.floor || 1) === 1 ? WORLD.safeArea : floorConfig(entity?.floor || 1).settlement;
  if (area.shape === "rectangle" || area.width || area.height) {
    return Math.abs(entity.x - area.x) <= Number(area.width || 0) / 2 + padding
      && Math.abs(entity.y - area.y) <= Number(area.height || 0) / 2 + padding;
  }
  return Math.hypot(entity.x - area.x, entity.y - area.y) <= Number(area.radius || 0) + padding;
}

function playerConditions(player) {
  const now = Date.now();
  const list = [];
  if (isInSafeArea(player)) list.push({ id: "safe", name: "Área segura", icon: "🕊️", text: "Monstros não atacam aqui." });
  if (!player.dead && player.hp < player.maxHp) list.push({ id: "regen", name: `Regen +${playerHpRegenAmount(player)} HP/s`, icon: "💚", text: "Regenerando vida continuamente." });
  const blessCount = normalizeBlessings(player.blessings).length;
  if (blessCount > 0) list.push({ id: "blessed", name: `Bênçãos ${blessCount}/5`, icon: "🙏", text: `Reduz perda de XP e ouro ao morrer em ${blessCount * 20}%.` });
  if (player.equipment?.amuleto?.id === "amulet-of-loss") list.push({ id: "aol", name: "Amuleto da Perda", icon: "📿", text: "Protege 100% do XP e ouro se cair sem as 5 bênçãos." });
  if (player.shield > 0) list.push({ id: "shield", name: `Escudo ${player.shield}`, icon: "🛡️", text: "Absorve dano recebido." });
  if (now < (player.status.speedUntil || 0)) list.push({ id: "speed", name: "Passo veloz", icon: "💨", text: "Movimento aumentado." });
  if (now < (player.status?.slowedUntil || 0)) list.push({ id: "slowed", name: "Preso em Teia", icon: "🕸️", text: "Velocidade reduzida em 35%." });
  if (player.hp < player.maxHp * 0.35) list.push({ id: "wounded", name: "Ferido", icon: "🩸", text: "Vida baixa." });
  return list;
}

function equippedDamageBonus(player) {
  return Object.values(player.equipment || {}).reduce((sum, item) => sum + Number(item.damageBonus || 0), 0);
}

function addChat(name, text, options = {}) {
  chat.push({
    id: crypto.randomUUID(),
    at: Date.now(),
    name,
    text: String(text).replace(/\s+/g, " ").trim().slice(0, 180),
    channel: options.channel || "system",
    kind: options.kind || (options.channel === "local" ? "player" : "system"),
  });
  while (chat.length > 100) chat.shift();
}

const ATTRIBUTE_CONFIG = {
  power: { name: "Poder", description: "+2 de dano" },
  vitality: { name: "Vitalidade", description: "+8 de vida máxima" },
  focus: { name: "Foco", description: "+6 de mana máxima" },
  resilience: { name: "Resistência", description: "+1 de redução de dano" },
};

function allocateAttribute(player, attribute) {
  const config = ATTRIBUTE_CONFIG[attribute];
  if (!config || Number(player.talentPoints || 0) <= 0) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: config ? "Sem pontos" : "Atributo inválido" });
    return false;
  }
  player.attributes = playerAttributes(player);
  player.attributes[attribute] = Math.min(150, Number(player.attributes[attribute] || 0) + 1);
  player.talentPoints = Math.max(0, Number(player.talentPoints || 0) - 1);
  if (attribute === "vitality") {
    player.maxHp += 8;
    player.hp = Math.min(player.maxHp, player.hp + 8);
  }
  if (attribute === "focus") {
    player.maxMana += 6;
    player.mana = Math.min(player.maxMana, (player.mana || 0) + 6);
  }
  addHistory(player, "attribute", `Investiu 1 ponto em ${config.name}.`, { attribute, level: player.attributes[attribute] });
  addEffect({ type: "skill", x: player.x, y: player.y, text: `${config.name} +1` });
  persistPlayer(player);
  return true;
}

function canPvp(attacker, target) {
  return attacker && target
    && attacker.id !== target.id
    && !attacker.dead && !target.dead
    && attacker.pvpEnabled && target.pvpEnabled
    && Number(attacker.floor || 1) === Number(target.floor || 1)
    && !isInSafeArea(attacker) && !isInSafeArea(target);
}

function togglePvp(player) {
  const now = Date.now();
  if (player.pvpEnabled && now < Number(player.pvpLockedUntil || 0)) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: `PvP bloqueado ${Math.ceil((player.pvpLockedUntil - now) / 1000)}s` });
    return;
  }
  player.pvpEnabled = !player.pvpEnabled;
  addChat("PvP", `${player.name} ${player.pvpEnabled ? "ativou" : "desativou"} o modo PvP.`, { channel: "system", kind: "pvp" });
  addEffect({ type: "skill", x: player.x, y: player.y, text: player.pvpEnabled ? (isInSafeArea(player) ? "PvP armado · cidade protegida" : "PvP ativo") : "PvP desligado" });
}

function pvpBlockReason(attacker, target) {
  if (isInSafeArea(attacker) || isInSafeArea(target)) return "Zona protegida";
  if (!attacker.pvpEnabled) return "Ative seu PvP";
  if (!target.pvpEnabled) return "Alvo sem PvP";
  return "PvP indisponível";
}

function addEffect(effect) {
  effects.push({ id: crypto.randomUUID(), at: Date.now(), ...effect });
  while (effects.length > 30) effects.shift();
}

function addItem(player, item, qty = null) {
  const stackable = item.kind !== "equipamento";
  const addQty = stackable ? Math.max(1, Number(qty ?? item?.qty ?? 1)) : 1;
  if (stackable) {
    const existing = player.inventory.find((entry) => entry.id === item.id);
    if (existing) {
      existing.qty = Number(existing.qty || 1) + addQty;
      return existing;
    }
  }
  if (player.inventory.length >= 48) return null;
  const entry = { ...item, uid: crypto.randomUUID(), qty: addQty };
  player.inventory.push(entry);
  return entry;
}

function findItemTemplate(id) {
  return ITEM_POOL.find((item) => item.id === id) || ITEM_POOL[0];
}

function publicShopItems(npc) {
  return (SHOP_CATALOGS[npc?.shop] || [])
    .map((offer) => {
      const item = findItemTemplate(offer.itemId);
      return { ...item, price: Number(offer.price || itemSellValue(item) * 3), sellValue: itemSellValue(item) };
    });
}

function publicNpcs() {
  return npcs.map((npc) => ({
    ...npc,
    shopItems: npc.shop ? publicShopItems(npc) : [],
  }));
}

function canTradeWithNpc(player, npc, range = 320) {
  return player && npc
    && !player.dead
    && npc.shop
    && Number(player.floor || 1) === Number(npc.floor || 1)
    && Math.hypot(player.x - npc.x, player.y - npc.y) <= range;
}

function buyShopItem(player, npcId, itemId) {
  const npc = npcs.find((entry) => entry.id === npcId);
  if (!canTradeWithNpc(player, npc)) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: "Aproxime-se do mercador" });
    return false;
  }
  const offer = (SHOP_CATALOGS[npc.shop] || []).find((entry) => entry.itemId === itemId);
  if (!offer) return false;
  const item = findItemTemplate(offer.itemId);
  const price = Number(offer.price || itemSellValue(item) * 3);
  if (Number(player.gold || 0) < price) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: "Ouro insuficiente" });
    addChat("Mercado", `${player.name} não tem ouro suficiente para comprar ${item.name}.`);
    return false;
  }
  const bought = addItem(player, item);
  if (!bought) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: "Mochila cheia" });
    addChat("Mercado", `${player.name} está com a mochila cheia.`);
    return false;
  }
  player.gold -= price;
  addHistory(player, "item-bought", `Comprou ${item.icon} ${item.name} de ${npc.name} por ${price} ouro.`, { itemId: item.id, npcId: npc.id, price });
  addChat("Mercado", `${player.name} comprou ${item.icon} ${item.name} com ${npc.name}.`);
  addEffect({ type: "loot", x: player.x, y: player.y, text: `-${price} ouro` });
  persistPlayer(player);
  return true;
}

function rollMonsterCorpseLoot(monster) {
  const table = Array.isArray(monster.lootTable) && monster.lootTable.length ? monster.lootTable : ["moon-herb", "mana-dew", "rune-shard"];
  const dropped = [];
  const roll = Math.random();
  let itemId = table[Math.floor(Math.random() * table.length)];
  if (monster.elite && roll > 0.72) itemId = monster.kind === "golem" ? "golem-core" : monster.kind === "wisp" ? "wisp-orb" : "royal-gold-cache";
  else if (roll > 0.94) itemId = ["copper-ring", "bandit-dagger", "wisp-orb", "leather-armor"][Math.floor(Math.random() * 4)];
  else if (roll > 0.84) itemId = ["wooden-shield", "oak-bow", "apprentice-staff", "small-gold-pouch"][Math.floor(Math.random() * 4)];
  const item = findItemTemplate(itemId);
  if (item) {
    dropped.push({
      ...item,
      uid: crypto.randomUUID(),
      qty: item.stackable ? Math.max(1, Math.floor(Math.random() * (monster.elite ? 3 : 2))) : 1,
    });
  }
  if (monster.elite && Math.random() < 0.65) {
    const extraId = table[Math.floor(Math.random() * table.length)];
    const extraItem = findItemTemplate(extraId);
    if (extraItem) {
      dropped.push({
        ...extraItem,
        uid: crypto.randomUUID(),
        qty: 1,
      });
    }
  }
  if (monster.boss && Array.isArray(monster.guaranteedLoot)) {
    for (const guaranteedId of monster.guaranteedLoot) {
      const guaranteedItem = findItemTemplate(guaranteedId);
      if (guaranteedItem) {
        dropped.push({
          ...guaranteedItem,
          uid: crypto.randomUUID(),
          qty: guaranteedItem.stackable ? 2 : 1,
        });
      }
    }
  }
  return dropped;
}

function lootCorpse(player, corpseId, takeAll = false, itemUid = null, lootGold = false) {
  if (!player || player.dead) return;
  const corpse = corpses.find((c) => c.id === corpseId);
  if (!corpse) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: "Corpo já se desfez" });
    return;
  }
  if (Number(corpse.floor || 1) !== Number(player.floor || 1) || Math.hypot(corpse.x - player.x, corpse.y - player.y) > 150) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: "Muito longe do corpo" });
    return;
  }
  const now = Date.now();
  if (now < corpse.createdAt + 18_000 && corpse.killerId && corpse.killerId !== player.id) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: `Pertence a ${corpse.killerName}` });
    return;
  }

  let changed = false;

  if ((takeAll || lootGold) && corpse.gold > 0) {
    const gold = corpse.gold;
    player.gold += gold;
    player.stats = { ...baseStats(), ...(player.stats || {}) };
    player.stats.goldEarned = (player.stats.goldEarned || 0) + gold;
    corpse.gold = 0;
    changed = true;
    addEffect({ type: "loot", x: player.x, y: player.y, text: `+${gold} ouro` });
    addChat("Loot", `${player.name} recolheu ${gold} ouro do corpo de ${corpse.monsterType}.`, { channel: "local" });
  }

  if (takeAll) {
    for (const item of [...corpse.items]) {
      if ((player.inventory || []).length >= 48) {
        addEffect({ type: "hit", x: player.x, y: player.y, text: "Mochila cheia" });
        break;
      }
      const added = addItem(player, item);
      if (added) {
        corpse.items = corpse.items.filter((i) => i.uid !== item.uid);
        player.stats = { ...baseStats(), ...(player.stats || {}) };
        player.stats.itemsFound = (player.stats.itemsFound || 0) + 1;
        changed = true;
        addEffect({ type: "loot", x: player.x, y: player.y, text: `+${item.name}` });
        addChat("Loot", `${player.name} recolheu ${item.name} de ${corpse.monsterType}.`, { channel: "local" });
        if (item.rarity === "raro" || item.rarity === "épico") unlockAchievement(player, "rare-find", "Achado Raro", "Encontrou um item raro.");
      }
    }
  } else if (itemUid) {
    const item = corpse.items.find((i) => i.uid === itemUid);
    if (item) {
      if ((player.inventory || []).length >= 48) {
        addEffect({ type: "hit", x: player.x, y: player.y, text: "Mochila cheia" });
      } else {
        const added = addItem(player, item);
        if (added) {
          corpse.items = corpse.items.filter((i) => i.uid !== item.uid);
          player.stats = { ...baseStats(), ...(player.stats || {}) };
          player.stats.itemsFound = (player.stats.itemsFound || 0) + 1;
          changed = true;
          addEffect({ type: "loot", x: player.x, y: player.y, text: `+${item.name}` });
          addChat("Loot", `${player.name} recolheu ${item.name} de ${corpse.monsterType}.`, { channel: "local" });
          if (item.rarity === "raro" || item.rarity === "épico") unlockAchievement(player, "rare-find", "Achado Raro", "Encontrou um item raro.");
        }
      }
    }
  }

  if (corpse.gold === 0 && corpse.items.length === 0) {
    corpse.decayAt = Math.min(corpse.decayAt, now + 8_000);
  }

  if (changed) {
    persistPlayer(player);
  }
}

function xpNeededForLevel(level) {
  const safeLevel = Math.max(1, Math.floor(Number(level || 1)));
  return Math.round(50 + (safeLevel - 1) * 45 + Math.pow(safeLevel - 1, 2) * 14);
}

function processLevelUps(player) {
  while (player.xp >= xpNeededForLevel(player.level)) {
    player.xp -= xpNeededForLevel(player.level);
    player.level += 1;
    player.stats.levelUps += 1;
    player.talentPoints = Number(player.talentPoints || 0) + 2;
    player.maxHp += 12;
    player.maxMana += player.className === "Arcanista" || player.className === "Clérigo" ? 9 : 4;
    player.hp = player.maxHp;
    player.mana = player.maxMana;
    addHistory(player, "level", `Alcançou o nível ${player.level}.`, { level: player.level });
    if (player.level >= 2) unlockAchievement(player, "level-2", "Aprendiz de Asteria", "Alcançou o nível 2.");
    if (player.level >= 5) unlockAchievement(player, "level-5", "Veterano Lunar", "Alcançou o nível 5.");
    if (player.level >= 15) unlockAchievement(player, "level-15", "Aventureiro Destemido", "Alcançou o nível 15.");
    if (player.level >= 30) unlockAchievement(player, "level-30", "Campeão das Profundezas", "Alcançou o nível 30.");
    if (player.level >= 50) unlockAchievement(player, "level-50", "Lenda de Asteria", "Alcançou o nível 50.");
    addChat("Sistema", `${player.name} alcançou o nível ${player.level}!`);
  }
}

function updateQuestProgress(player, monster) {
  player.quests = baseQuests(player.quests);
  for (const quest of QUEST_DEFINITIONS) {
    const progress = player.quests[quest.id];
    if (progress.claimed || quest.floor !== Number(monster.floor || 1) || !quest.kinds.includes(monster.kind)) continue;
    const wasCompleted = progress.completed;
    progress.progress = Math.min(quest.target, progress.progress + 1);
    progress.completed = progress.progress >= quest.target;
    if (progress.completed && !wasCompleted) {
      addHistory(player, "quest", `Quest concluída: ${quest.title}. Abra o Diário de Quests para resgatar.`);
      addChat("Quest", `${player.name} concluiu ${quest.title}.`);
    }
  }
}

function claimQuest(player, questId) {
  const quest = QUEST_DEFINITIONS.find((item) => item.id === questId);
  player.quests = baseQuests(player.quests);
  const progress = quest && player.quests[quest.id];
  if (!quest || !progress?.completed || progress.claimed) return;
  progress.claimed = true;
  player.xp += quest.reward.xp;
  player.gold += quest.reward.gold;
  player.stats = { ...baseStats(), ...(player.stats || {}) };
  player.stats.xpEarned += quest.reward.xp;
  player.stats.goldEarned += quest.reward.gold;
  let convertedRewards = 0;
  for (let count = 0; count < Number(quest.reward.qty || 1); count += 1) {
    if (!addItem(player, findItemTemplate(quest.reward.itemId))) convertedRewards += 15;
  }
  if (convertedRewards) {
    player.gold += convertedRewards;
    player.stats.goldEarned += convertedRewards;
  }
  processLevelUps(player);
  addHistory(player, "quest-reward", `Recebeu ${quest.reward.xp} XP e ${quest.reward.gold} ouro por ${quest.title}.`);
  addEffect({ type: "loot", x: player.x, y: player.y, text: `Quest: +${quest.reward.xp} XP · +${quest.reward.gold} ouro` });
  persistPlayer(player);
}

function handleStartTask(player, taskId) {
  const result = startHuntingTask(player.huntingTasks, taskId, player.level);
  if (!result.ok) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: result.error });
    return;
  }
  player.huntingTasks = result.state;
  addHistory(player, "task", `Iniciou a Task: ${result.task.title} (0/${result.task.target}).`);
  addChat("Task", `${player.name} aceitou a caçada "${result.task.title}" (Andar ${result.task.floor}).`, { channel: "local" });
  addEffect({ type: "loot", x: player.x, y: player.y, text: `Task ativa: ${result.task.title}` });
  persistPlayer(player);
}

function handleCancelTask(player) {
  const result = cancelHuntingTask(player.huntingTasks);
  if (!result.ok) return;
  player.huntingTasks = result.state;
  addHistory(player, "task", `Cancelou a Task: ${result.task?.title || "Caçada"}.`);
  persistPlayer(player);
}

function handleClaimTask(player) {
  const result = claimHuntingTask(player.huntingTasks);
  if (!result.ok) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: result.error });
    return;
  }
  player.huntingTasks = result.state;
  const { task } = result;
  player.xp += task.reward.xp;
  player.gold += task.reward.gold;
  player.stats = { ...baseStats(), ...(player.stats || {}) };
  player.stats.xpEarned += task.reward.xp;
  player.stats.goldEarned += task.reward.gold;
  let converted = 0;
  for (let i = 0; i < Number(task.reward.qty || 1); i += 1) {
    if (!addItem(player, findItemTemplate(task.reward.itemId))) converted += 20;
  }
  if (converted) {
    player.gold += converted;
    player.stats.goldEarned += converted;
  }
  processLevelUps(player);
  unlockAchievement(player, "first-task", "Caçador de Contrato", "Concluiu sua primeira Task repetível.");
  addHistory(player, "task-reward", `Concluiu ${task.title}: +${task.reward.xp} XP, +${task.reward.gold} ouro, +${task.reward.points} pts e 1 Selo de ${task.boss.name}.`);
  addChat("Task", `${player.name} concluiu "${task.title}" e ganhou o Selo do Boss ${task.boss.name}!`, { channel: "global" });
  addEffect({ type: "loot", x: player.x, y: player.y, text: `Task: +${task.reward.xp} XP · +${task.reward.gold}g · Selo Boss!` });
  persistPlayer(player);
}

function handleSummonTaskBoss(player, taskId) {
  if (!player || player.dead) return;
  if (isInSafeArea(player)) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: "Saia da área segura para invocar o Boss!" });
    return;
  }
  const activeBossOnFloor = monsters.find((m) => m.boss && m.hp > 0 && Number(m.floor || 1) === Number(player.floor || 1) && m.bossTaskId === taskId);
  if (activeBossOnFloor) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: `${activeBossOnFloor.type} já está vivo neste andar!` });
    return;
  }
  const check = consumeBossToken(player.huntingTasks, taskId);
  if (!check.ok) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: check.error });
    return;
  }
  const { task } = check;
  if (Number(player.floor || 1) !== task.floor) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: `Vá ao Andar ${task.floor} para invocar ${task.boss.name}.` });
    return;
  }
  player.huntingTasks = check.state;
  const archetype = MONSTER_TYPES.find((item) => item.id === task.boss.kind) || MONSTER_TYPES[0];
  const floorScale = 1 + (task.floor - 1) * 0.35;
  const hp = Math.round(archetype.hp * floorScale * task.boss.hpMult);
  const goldBase = ((archetype.gold?.[0] || 6) + (archetype.gold?.[1] || 12)) * 0.5;
  let spawnX = clamp(player.x + (Math.random() > 0.5 ? 115 : -115), 220, WORLD.width - 220);
  let spawnY = clamp(player.y + (Math.random() > 0.5 ? 90 : -90), 220, WORLD.height - 220);
  if (insideSafeBounds({ x: spawnX, y: spawnY, floor: task.floor }, 40)) {
    spawnX = clamp(player.x, 220, WORLD.width - 220);
    spawnY = clamp(player.y + 120, 220, WORLD.height - 220);
  }
  const bossMonster = {
    id: `boss-${task.id}-${Date.now().toString(36)}`,
    spawnNumber: 0,
    floor: task.floor,
    kind: archetype.id,
    type: task.boss.name,
    boss: true,
    bossTaskId: task.id,
    bossOwnerId: player.id,
    guaranteedLoot: task.boss.guaranteedLoot,
    x: spawnX,
    y: spawnY,
    hp,
    maxHp: hp,
    damage: Math.round(archetype.damage * floorScale * task.boss.damageMult),
    xp: Math.round(archetype.xp * floorScale * task.boss.xpMult),
    gold: Math.round(goldBase * (1 + task.floor * 0.3) * task.boss.goldMult),
    speed: archetype.speed * 1.05,
    lootTable: archetype.loot,
    dir: Math.random() * Math.PI * 2,
    nextTurn: Date.now() + 1800,
    nextAttackAt: 0,
    nextSkillAt: Date.now() + 2600,
    elite: true,
  };
  monsters.push(bossMonster);
  addHistory(player, "boss", `Invocou o Boss ${bossMonster.type} no Andar ${task.floor}!`);
  addChat("Boss", `👹 ${player.name} invocou o Boss ${bossMonster.type} no Andar ${task.floor}!`, { channel: "global" });
  addEffect({ type: "loot", x: bossMonster.x, y: bossMonster.y, text: `👹 BOSS: ${bossMonster.type}!` });
  persistPlayer(player);
}

function awardKill(player, monster) {
  player.stats = { ...baseStats(), ...(player.stats || {}) };
  player.stats.kills += 1;
  if (monster.elite) player.stats.eliteKills += 1;
  const floorBonus = 1 + (Number(monster.floor || 1) - 1) * 0.1;
  const baseXpEarned = Math.round(monster.xp * floorBonus);
  const goldEarned = Math.max(1, Math.round((Number(monster.gold || 1) + Math.floor(Math.random() * (monster.elite ? 12 : 7))) * floorBonus));
  const party = findPlayerParty(parties, player.id);
  const partyMembers = party ? party.memberIds.map((id) => players.get(id)).filter(Boolean) : [player];
  const xpShares = computePartyXpShares(baseXpEarned, player, partyMembers);
  const killerShare = xpShares.find((s) => s.player.id === player.id) || { xp: baseXpEarned, bonusPct: 0 };
  const xpEarned = killerShare.xp;
  for (const share of xpShares) {
    const member = share.player;
    member.stats = { ...baseStats(), ...(member.stats || {}) };
    member.stats.xpEarned += share.xp;
    member.xp += share.xp;
    if (member.id !== player.id) {
      const allyTask = recordTaskKill(member.huntingTasks, monster);
      if (allyTask.updated) {
        member.huntingTasks = allyTask.state;
        if (allyTask.justCompleted) {
          addHistory(member, "task", `Task concluída em grupo: ${allyTask.task.title}!`);
        }
      }
      addEffect({ type: "loot", x: member.x, y: member.y, text: `Grupo +${share.xp} XP (+${share.bonusPct}%)` });
      processLevelUps(member);
      persistPlayer(member);
    }
  }
  addHistory(player, "kill", `Derrotou ${monster.type} e ganhou ${xpEarned} XP${killerShare.bonusPct ? ` (Grupo +${killerShare.bonusPct}%)` : ""}.`, { monsterId: monster.id, elite: monster.elite });
  if (player.stats.kills >= 1) unlockAchievement(player, "first-kill", "Primeira Caçada", "Derrotou o primeiro monstro.");
  if (player.stats.kills >= 10) unlockAchievement(player, "ten-kills", "Caçador da Clareira", "Derrotou 10 monstros.");
  if (player.stats.eliteKills >= 1) unlockAchievement(player, "elite-kill", "Queda do Elite", "Derrotou uma criatura elite.");
  const droppedItems = rollMonsterCorpseLoot(monster);
  const now = Date.now();
  const corpse = {
    id: "corpse-" + crypto.randomUUID(),
    monsterType: monster.type,
    monsterKind: monster.kind,
    elite: Boolean(monster.elite),
    x: Math.round(monster.x),
    y: Math.round(monster.y),
    floor: Number(monster.floor || 1),
    gold: goldEarned,
    items: droppedItems,
    killerId: player.id,
    killerName: player.name,
    createdAt: now,
    decayAt: now + 60_000,
  };
  corpses.push(corpse);
  updateQuestProgress(player, monster);
  const taskUpdate = recordTaskKill(player.huntingTasks, monster);
  if (taskUpdate.updated) {
    player.huntingTasks = taskUpdate.state;
    if (taskUpdate.justCompleted) {
      addHistory(player, "task", `Task concluída: ${taskUpdate.task.title}! Abra Quests → Tasks para resgatar.`);
      addChat("Task", `${player.name} completou a caçada "${taskUpdate.task.title}"!`, { channel: "local" });
      addEffect({ type: "loot", x: player.x, y: player.y, text: `Task pronta: ${taskUpdate.task.title}!` });
    }
  }
  if (monster.boss) {
    player.huntingTasks = normalizeHuntingTasks(player.huntingTasks);
    player.huntingTasks.bossKills += 1;
    unlockAchievement(player, "boss-slayer", "Carrasco de Bosses", `Derrotou o Boss ${monster.type}.`);
    addHistory(player, "boss-kill", `Derrotou o Boss ${monster.type} no Andar ${monster.floor || 1}!`);
    addChat("Boss", `🏆 ${player.name} derrotou o Boss ${monster.type} no Andar ${monster.floor || 1}!`, { channel: "global" });
  }
  addEffect({ type: "loot", x: monster.x, y: monster.y, text: `Despojos de ${monster.type} · +${xpEarned} XP` });
  addChat("Combate", `${player.name} derrotou ${monster.type} (+${xpEarned} XP). Abra o corpo no chão para saquear.`, { channel: "local" });
  processLevelUps(player);
  persistPlayer(player);
}

function damageMonster(player, monster, amount, label) {
  if (!monster || monster.hp <= 0) return false;
  monster.hp = Math.max(0, monster.hp - amount);
  addEffect({ type: "hit", x: monster.x, y: monster.y, text: `-${amount}`, label });
  if (monster.hp === 0) {
    awardKill(player, monster);
    if (monster.boss) {
      setTimeout(() => {
        const idx = monsters.indexOf(monster);
        if (idx >= 0) monsters.splice(idx, 1);
      }, 1500);
    } else {
      setTimeout(() => {
        const fresh = createMonster(Number(monster.spawnNumber || monster.id.split("-").pop()));
        Object.assign(monster, fresh);
      }, 4200);
    }
  }
  return true;
}

function nearestMonster(player, range) {
  return monsters
    .filter((monster) => monster.hp > 0 && (monster.floor || 1) === (player.floor || 1))
    .map((monster) => ({ monster, dist: Math.hypot(monster.x - player.x, monster.y - player.y) }))
    .filter((entry) => entry.dist <= range)
    .sort((a, b) => a.dist - b.dist)[0]?.monster;
}

function basicAttack(player, attackId) {
  const now = Date.now();
  if (now < player.nextBasicAt) return;
  const config = getClassConfig(player.className);
  const pvpTarget = attackId ? players.get(attackId) : null;
  if (pvpTarget) {
    const range = player.className === "Patrulheiro" || player.className === "Arcanista" ? 155 : 92;
    if (!canPvp(player, pvpTarget)) {
      addEffect({ type: "hit", x: player.x, y: player.y, text: pvpBlockReason(player, pvpTarget) });
      return;
    }
    if (Math.hypot(pvpTarget.x - player.x, pvpTarget.y - player.y) > range) return;
    player.nextBasicAt = now + 650;
    player.pvpLockedUntil = now + 10000;
    pvpTarget.pvpLockedUntil = now + 10000;
    const proficiency = classAttackProficiency(player);
    const proficiencyBonus = Math.floor(Number(player.proficiencies?.[proficiency]?.level || 1) / 5);
    const powerBonus = Number(playerAttributes(player).power || 0) * 2;
    damagePlayer(pvpTarget, Math.max(1, Math.floor((config.damage + equippedDamageBonus(player) + Math.floor(player.level / 2) + proficiencyBonus + powerBonus) * 0.72)), player);
    gainProficiency(player, proficiency, 1);
    return;
  }
  const target = attackId ? monsters.find((item) => item.id === attackId && item.hp > 0 && (item.floor || 1) === (player.floor || 1)) : nearestMonster(player, player.className === "Patrulheiro" ? 150 : 92);
  if (!target) return;
  const range = player.className === "Patrulheiro" || player.className === "Arcanista" ? 155 : 92;
  if (Math.hypot(target.x - player.x, target.y - player.y) > range) return;
  player.nextBasicAt = now + 520;
  const proficiency = classAttackProficiency(player);
  const proficiencyBonus = Math.floor(Number(player.proficiencies?.[proficiency]?.level || 1) / 5);
  const powerBonus = Number(playerAttributes(player).power || 0) * 2;
  damageMonster(player, target, config.damage + equippedDamageBonus(player) + Math.floor(player.level / 2) + proficiencyBonus + powerBonus, "Ataque");
  gainProficiency(player, proficiency, 2);
}

function useSkill(player, skillId, targetId = "", targetX = null, targetY = null) {
  const now = Date.now();
  const skill = getClassConfig(player.className).skills.find((item) => item.id === skillId || item.key === String(skillId));
  if (!skill) return;
  if ((player.cooldowns[skill.id] || 0) > now) return;
  if (skill.type === "single") {
    const requestedPlayer = targetId ? players.get(targetId) : null;
    const validPlayer = requestedPlayer && canPvp(player, requestedPlayer) && Math.hypot(requestedPlayer.x - player.x, requestedPlayer.y - player.y) <= skill.range;
    if (requestedPlayer && !validPlayer) {
      addEffect({ type: "hit", x: player.x, y: player.y, text: pvpBlockReason(player, requestedPlayer) });
      return;
    }
    const requestedMonster = targetId ? monsters.find((monster) => monster.id === targetId && monster.hp > 0 && Number(monster.floor || 1) === Number(player.floor || 1)) : null;
    const validMonster = requestedMonster && Math.hypot(requestedMonster.x - player.x, requestedMonster.y - player.y) <= skill.range;
    if (!validPlayer && !validMonster && !nearestMonster(player, skill.range)) {
      addEffect({ type: "hit", x: player.x, y: player.y, text: "Sem alvo" });
      return;
    }
  }
  if ((player.mana || 0) < (skill.mana || 0)) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: "Sem mana" });
    return;
  }
  player.mana = Math.max(0, (player.mana || 0) - (skill.mana || 0));
  player.cooldowns[skill.id] = now + skill.cooldown;
  const proficiency = classAttackProficiency(player);
  gainProficiency(player, proficiency, skill.mana > 0 ? 3 : 2);
  const progressionBonus = Math.floor(Number(player.proficiencies?.[proficiency]?.level || 1) / 4) + Number(playerAttributes(player).power || 0) * 2;

  if (skill.type === "self") {
    if (skill.heal) player.hp = Math.min(player.maxHp, player.hp + skill.heal);
    if (skill.shield) player.shield = Math.min(50, player.shield + skill.shield);
    if (skill.speedBurst) player.status.speedUntil = now + skill.speedBurst;
    addEffect({ type: "skill", x: player.x, y: player.y, text: skill.name });
    return;
  }

  if (skill.type === "area") {
    let hits = 0;
    const requestedPoint = Number.isFinite(Number(targetX)) && Number.isFinite(Number(targetY))
      && Math.hypot(Number(targetX) - player.x, Number(targetY) - player.y) <= skill.range;
    const center = requestedPoint ? { x: Number(targetX), y: Number(targetY) } : player;
    const areaRadius = Math.min(105, Math.max(70, skill.range * 0.7));
    for (const monster of monsters) {
      if (monster.hp > 0 && (monster.floor || 1) === (player.floor || 1) && Math.hypot(monster.x - center.x, monster.y - center.y) <= areaRadius) {
        damageMonster(player, monster, skill.damage + equippedDamageBonus(player) + Math.floor(player.level / 2) + progressionBonus, skill.name);
        hits += 1;
      }
    }
    for (const target of players.values()) {
      if (canPvp(player, target) && Math.hypot(target.x - center.x, target.y - center.y) <= areaRadius) {
        player.pvpLockedUntil = now + 10000;
        target.pvpLockedUntil = now + 10000;
        damagePlayer(target, Math.max(1, Math.floor((skill.damage + equippedDamageBonus(player) + progressionBonus) * 0.65)), player);
        hits += 1;
      }
    }
    if (skill.heal && hits) player.hp = Math.min(player.maxHp, player.hp + skill.heal);
    addEffect({ type: "area", x: center.x, y: center.y, radius: areaRadius, text: skill.name });
    return;
  }

  const pvpTarget = targetId ? players.get(targetId) : null;
  if (pvpTarget && canPvp(player, pvpTarget) && Math.hypot(pvpTarget.x - player.x, pvpTarget.y - player.y) <= skill.range) {
    player.pvpLockedUntil = now + 10000;
    pvpTarget.pvpLockedUntil = now + 10000;
    damagePlayer(pvpTarget, Math.max(1, Math.floor((skill.damage + equippedDamageBonus(player) + progressionBonus) * 0.68)), player);
    addEffect({ type: "bolt", x: player.x, y: player.y, tx: pvpTarget.x, ty: pvpTarget.y, text: skill.name });
    return;
  }
  const requestedMonster = targetId ? monsters.find((monster) => monster.id === targetId && monster.hp > 0 && Number(monster.floor || 1) === Number(player.floor || 1)) : null;
  const target = requestedMonster && Math.hypot(requestedMonster.x - player.x, requestedMonster.y - player.y) <= skill.range
    ? requestedMonster
    : nearestMonster(player, skill.range);
  if (target) {
    damageMonster(player, target, skill.damage + equippedDamageBonus(player) + Math.floor(player.level / 2) + progressionBonus, skill.name);
    addEffect({ type: "bolt", x: player.x, y: player.y, tx: target.x, ty: target.y, text: skill.name });
  }
}

function citadelWallRects(floor = 1) {
  const settlement = floorConfig(floor).settlement;
  const city = Number(floor) === 1 ? WORLD.citadel : {
    ...settlement,
    wallThickness: 28,
    gate: { side: "south", x: settlement.x, width: 150 },
  };
  const left = city.x - city.width / 2;
  const right = city.x + city.width / 2;
  const top = city.y - city.height / 2;
  const bottom = city.y + city.height / 2;
  const thickness = city.wallThickness;
  const gateLeft = city.gate.x - city.gate.width / 2;
  const gateRight = city.gate.x + city.gate.width / 2;
  return [
    { x: left, y: top, width: city.width, height: thickness },
    { x: left, y: top, width: thickness, height: city.height },
    { x: right - thickness, y: top, width: thickness, height: city.height },
    { x: left, y: bottom - thickness, width: gateLeft - left, height: thickness },
    { x: gateRight, y: bottom - thickness, width: right - gateRight, height: thickness },
  ];
}

function settlementBuildingRects(floor = 1) {
  const settlement = floorConfig(floor).settlement;
  return mapRegions.settlementBuildings(settlement);
}

function activeMagicWallRects(floor = 1, now = Date.now()) {
  return magicWalls
    .filter((wall) => Number(wall.floor || 1) === Number(floor || 1) && wall.expiresAt > now)
    .map((wall) => ({
      x: wall.x - wall.width / 2,
      y: wall.y - wall.height / 2,
      width: wall.width,
      height: wall.height,
    }));
}

function staticWorldColliders(floor = 1) {
  return citadelWallRects(floor).concat(settlementBuildingRects(floor));
}

function worldColliders(floor = 1) {
  return staticWorldColliders(floor).concat(activeMagicWallRects(floor));
}

function collidesWithWorld(x, y, floor = 1, radius = 14) {
  return worldColliders(floor).some((wall) => x + radius > wall.x
    && x - radius < wall.x + wall.width
    && y + radius > wall.y
    && y - radius < wall.y + wall.height);
}

const collidesWithCitadelWall = collidesWithWorld;

function consumeInventoryItem(player, item) {
  if (!item) return;
  item.qty = Number(item.qty || 1) - 1;
  if (item.qty <= 0) player.inventory = player.inventory.filter((entry) => entry.uid !== item.uid);
}

function itemSellValue(item) {
  const rarityValue = { comum: 4, incomum: 10, raro: 25, "épico": 60, "lendário": 150 }[item?.rarity] || 3;
  const equipmentValue = Number(item?.damageBonus || 0) * 4 + Number(item?.maxHpBonus || 0) + Number(item?.manaBonus || 0) + Number(item?.shieldBonus || 0);
  return Math.max(1, Math.round(rarityValue + equipmentValue + Number(item?.goldValue || 0) * 0.5));
}

function sellInventoryItem(player, itemUid) {
  const item = player?.inventory?.find((entry) => entry.uid === itemUid || entry.id === itemUid);
  if (!item) return false;
  const value = itemSellValue(item);
  consumeInventoryItem(player, item);
  player.gold += value;
  player.stats = { ...baseStats(), ...(player.stats || {}) };
  player.stats.goldEarned += value;
  addHistory(player, "item-sold", `Vendeu ${item.name} por ${value} ouro.`, { itemId: item.id, value });
  addChat("Mercado", `${player.name} vendeu ${item.icon} ${item.name} por ${value} ouro.`);
  addEffect({ type: "loot", x: player.x, y: player.y, text: `+${value} ouro` });
  persistPlayer(player);
  return true;
}

function isQuickSellLoot(item) {
  if (!item) return false;
  if (item.kind === "equipamento" || item.slot || item.equipSlot) return false;
  if (item.kind === "consumível" || item.kind === "consumivel" || item.kind === "runa" || item.kind === "refinação") return false;
  if (item.runeType || item.id === "blank-rune" || item.id === "rune-shard") return false;
  return item.kind === "troféu" || item.kind === "material" || item.kind === "loot" || item.kind === "tesouro" || item.category === "loot" || !item.usable;
}

function sellAllLoot(player) {
  if (!player || !Array.isArray(player.inventory)) return false;
  let totalGold = 0;
  let soldCount = 0;
  const remaining = [];
  for (const item of player.inventory) {
    if (isQuickSellLoot(item)) {
      const qty = Math.max(1, Number(item.qty || 1));
      totalGold += itemSellValue(item) * qty;
      soldCount += qty;
    } else {
      remaining.push(item);
    }
  }
  if (!soldCount) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: "Sem loots para vender" });
    return false;
  }
  player.inventory = remaining;
  player.gold += totalGold;
  player.stats = { ...baseStats(), ...(player.stats || {}) };
  player.stats.goldEarned += totalGold;
  addHistory(player, "item-sold", `Vendeu ${soldCount} loots por ${totalGold} ouro.`, { soldCount, value: totalGold });
  addChat("Mercado", `${player.name} vendeu ${soldCount} itens de loot por ${totalGold} ouro.`);
  addEffect({ type: "loot", x: player.x, y: player.y, text: `+${totalGold} ouro (${soldCount}x)` });
  persistPlayer(player);
  return true;
}

function depotDepositItem(player, itemUid) {
  if (!player || !isInSafeArea(player)) {
    addEffect({ type: "hit", x: player?.x || 0, y: player?.y || 0, text: "Acesse o Baú na cidade" });
    return false;
  }
  player.depot = Array.isArray(player.depot) ? player.depot : [];
  const idx = (player.inventory || []).findIndex((entry) => entry.uid === itemUid || entry.id === itemUid);
  if (idx < 0) return false;
  const item = player.inventory[idx];
  const stackable = item.kind !== "equipamento" && !item.slot && !item.equipSlot;
  const existing = stackable ? player.depot.find((d) => d.id === item.id) : null;
  if (existing) {
    existing.qty = Number(existing.qty || 1) + Number(item.qty || 1);
  } else {
    if (player.depot.length >= 60) {
      addEffect({ type: "hit", x: player.x, y: player.y, text: "Baú cheio (60/60)" });
      return false;
    }
    player.depot.push({ ...item, uid: item.uid || crypto.randomUUID() });
  }
  player.inventory.splice(idx, 1);
  addEffect({ type: "loot", x: player.x, y: player.y, text: `Guardou ${item.name}` });
  persistPlayer(player);
  return true;
}

function depotWithdrawItem(player, itemUid) {
  if (!player || !isInSafeArea(player)) {
    addEffect({ type: "hit", x: player?.x || 0, y: player?.y || 0, text: "Acesse o Baú na cidade" });
    return false;
  }
  player.depot = Array.isArray(player.depot) ? player.depot : [];
  const idx = player.depot.findIndex((entry) => entry.uid === itemUid || entry.id === itemUid);
  if (idx < 0) return false;
  const item = player.depot[idx];
  const stackable = item.kind !== "equipamento" && !item.slot && !item.equipSlot;
  const existing = stackable ? (player.inventory || []).find((i) => i.id === item.id) : null;
  if (existing) {
    existing.qty = Number(existing.qty || 1) + Number(item.qty || 1);
  } else {
    if ((player.inventory || []).length >= 48) {
      addEffect({ type: "hit", x: player.x, y: player.y, text: "Mochila cheia (48/48)" });
      return false;
    }
    player.inventory.push({ ...item, uid: item.uid || crypto.randomUUID() });
  }
  player.depot.splice(idx, 1);
  addEffect({ type: "loot", x: player.x, y: player.y, text: `Retirou ${item.name}` });
  persistPlayer(player);
  return true;
}

function deleteInventoryItem(player, itemUid) {
  const item = player?.inventory?.find((entry) => entry.uid === itemUid || entry.id === itemUid);
  if (!item) return false;
  consumeInventoryItem(player, item);
  addHistory(player, "item-discarded", `Descartou ${item.name}.`, { itemId: item.id });
  addChat("Inventário", `${player.name} descartou ${item.icon} ${item.name}.`);
  persistPlayer(player);
  return true;
}

function canUseTempleNpc(player, npc, range = 320) {
  return player && npc
    && !player.dead
    && npc.temple
    && Number(player.floor || 1) === Number(npc.floor || 1)
    && Math.hypot(player.x - npc.x, player.y - npc.y) <= range;
}

function nearestTempleNpcForPlayer(player, range = 320) {
  return npcs
    .filter((npc) => canUseTempleNpc(player, npc, range))
    .sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y))[0] || null;
}

function buyBlessing(player, blessingId = "all", npcId = "") {
  if (!player || player.dead) return false;
  const npc = (npcId && npcs.find((entry) => entry.id === npcId)) || nearestTempleNpcForPlayer(player, 320);
  if (!canUseTempleNpc(player, npc, 320)) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: "Vá ao Templo" });
    addChat("Templo", "Aproxime-se do guardião do Templo (como a Anciã Mira) para receber bênçãos.", { channel: "system" });
    return false;
  }

  const current = normalizeBlessings(player.blessings);
  const unitCost = blessingCostForLevel(player.level);

  if (blessingId === "all") {
    const missing = BLESSING_DEFINITIONS.filter((b) => !current.includes(b.id));
    if (!missing.length) {
      addEffect({ type: "skill", x: player.x, y: player.y, text: "🙏 5/5 Bênçãos" });
      addChat("Templo", `${npc.name}: Sua alma já carrega todas as 5 Bênçãos de Asteria.`, { channel: "system" });
      return false;
    }
    const totalCost = missing.length * unitCost;
    if (Number(player.gold || 0) < totalCost) {
      addEffect({ type: "hit", x: player.x, y: player.y, text: `Faltam ${totalCost - Number(player.gold || 0)}g` });
      addChat("Templo", `${npc.name}: São necessários ${totalCost} ouro para conceder as ${missing.length} bênçãos restantes.`, { channel: "system" });
      return false;
    }
    player.gold -= totalCost;
    player.blessings = BLESSING_DEFINITIONS.map((b) => b.id);
    addHistory(player, "blessing", `Recebeu ${missing.length} bênção(ões) no Templo com ${npc.name} por ${totalCost} ouro (5/5).`, { count: 5, cost: totalCost });
    addChat("Templo", `🙏 ${player.name} recebeu todas as 5 Bênçãos de Asteria com ${npc.name}!`, { channel: "system" });
    addEffect({ type: "skill", x: player.x, y: player.y, text: "🙏 5/5 Bênçãos!" });
    unlockAchievement(player, "blessed-soul", "Alma Abençoada", "Completou as 5 Bênçãos do Templo.");
    persistPlayer(player);
    return true;
  }

  const targetBlessing = BLESSING_DEFINITIONS.find((b) => b.id === blessingId);
  if (!targetBlessing) return false;
  if (current.includes(targetBlessing.id)) {
    addEffect({ type: "skill", x: player.x, y: player.y, text: "Já abençoado" });
    return false;
  }
  if (Number(player.gold || 0) < unitCost) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: "Ouro insuficiente" });
    addChat("Templo", `${npc.name}: Esta bênção custa ${unitCost} ouro.`, { channel: "system" });
    return false;
  }

  player.gold -= unitCost;
  player.blessings = [...current, targetBlessing.id];
  const totalCount = player.blessings.length;
  addHistory(player, "blessing", `Recebeu a bênção ${targetBlessing.icon} ${targetBlessing.name} (${totalCount}/5) por ${unitCost} ouro.`, { blessingId: targetBlessing.id, cost: unitCost });
  addChat("Templo", `🙏 ${player.name} recebeu ${targetBlessing.icon} ${targetBlessing.name} (${totalCount}/5) com ${npc.name}.`, { channel: "system" });
  addEffect({ type: "skill", x: player.x, y: player.y, text: `${targetBlessing.icon} Bênção ${totalCount}/5` });
  if (totalCount >= BLESSING_DEFINITIONS.length) {
    unlockAchievement(player, "blessed-soul", "Alma Abençoada", "Completou as 5 Bênçãos do Templo.");
  }
  persistPlayer(player);
  return true;
}

function conjureRune(player, query) {
  if (!player || player.dead) return false;
  const spell = findRuneSpell(query);
  if (!spell) return false;
  const now = Date.now();
  if (now < Number(player.nextConjureAt || 0)) {
    const left = ((player.nextConjureAt - now) / 1000).toFixed(1);
    addEffect({ type: "hit", x: player.x, y: player.y, text: `Exausto ${left}s` });
    return false;
  }
  const blank = player.inventory.find((entry) => entry.id === "blank-rune" && Number(entry.qty || 1) > 0);
  if (!blank) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: "Sem Runa em Branco" });
    addChat("Magia", "Você precisa ter uma Runa em Branco na mochila para conjurar runas.", { channel: "system" });
    return false;
  }
  if ((player.mana || 0) < spell.mana) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: `Sem mana (${spell.mana} MP)` });
    return false;
  }
  const hasStack = player.inventory.some((entry) => entry.id === spell.runeId);
  const freesBlankSlot = Number(blank.qty || 1) <= 1;
  if (!hasStack && !freesBlankSlot && player.inventory.length >= 48) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: "Mochila cheia" });
    return false;
  }

  consumeInventoryItem(player, blank);
  player.mana = Math.max(0, (player.mana || 0) - spell.mana);
  player.nextConjureAt = now + 1200;
  const template = findItemTemplate(spell.runeId);
  addItem(player, template, spell.qty);
  gainProficiency(player, "magic", spell.magicXp);
  addHistory(player, "rune-conjure", `Conjurou ${spell.qty}x ${template.icon} ${spell.name} ("${spell.words}").`, { runeId: spell.runeId, qty: spell.qty });
  addChat(player.name, `${spell.words}`, { channel: "local", kind: "player" });
  addEffect({ type: "skill", x: player.x, y: player.y, text: `✨ +${spell.qty} ${spell.shorthand.toUpperCase()}` });
  unlockAchievement(player, "rune-maker", "Mestre Runemaker", "Conjurou sua primeira runa mágica a partir de uma Runa em Branco.");
  persistPlayer(player);
  return true;
}

function useRune(player, body = {}) {
  if (!player || player.dead) return false;
  const now = Date.now();
  const runeItem = player.inventory.find(
    (entry) =>
      entry.runeType &&
      ((body.itemUid && (entry.uid === body.itemUid || entry.id === body.itemUid)) ||
        (body.runeId && entry.id === body.runeId))
  );
  if (!runeItem) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: "Sem runa" });
    return false;
  }
  if (now < Number(player.runeCooldownUntil || 0)) {
    const waitSec = ((player.runeCooldownUntil - now) / 1000).toFixed(1);
    addEffect({ type: "hit", x: player.x, y: player.y, text: `Exausto ${waitSec}s` });
    return false;
  }

  const floor = Number(player.floor || 1);
  const range = Number(runeItem.runeRange || 220);

  if (runeItem.runeType === "uh") {
    let targetPlayer = player;
    if (body.targetId && body.targetId !== player.id) {
      const candidate = players.get(String(body.targetId));
      if (candidate && !candidate.dead && Number(candidate.floor || 1) === floor) {
        targetPlayer = candidate;
      }
    }
    if (Math.hypot(targetPlayer.x - player.x, targetPlayer.y - player.y) > range) {
      addEffect({ type: "hit", x: player.x, y: player.y, text: "Fora de alcance" });
      return false;
    }
    const healAmount = calculateRunePower(player, "uh");
    targetPlayer.hp = Math.min(targetPlayer.maxHp, targetPlayer.hp + healAmount);
    consumeInventoryItem(player, runeItem);
    player.runeCooldownUntil = now + Number(runeItem.runeCooldown || 1100);
    player.stats = { ...baseStats(), ...(player.stats || {}) };
    player.stats.itemsUsed += 1;
    gainProficiency(player, "magic", 2);
    addHistory(player, "item", `Usou ${runeItem.icon} ${runeItem.name} (+${healAmount} HP${targetPlayer.id !== player.id ? ` em ${targetPlayer.name}` : ""}).`, { itemId: runeItem.id });
    addEffect({ type: "rune-uh", x: targetPlayer.x, y: targetPlayer.y, text: `💙 +${healAmount}`, floor });
    persistPlayer(player);
    if (targetPlayer.id !== player.id) persistPlayer(targetPlayer);
    return true;
  }

  if (isInSafeArea(player)) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: "Zona protegida" });
    return false;
  }

  if (runeItem.runeType === "sd") {
    const requestedPvp = body.targetId ? players.get(String(body.targetId)) : null;
    if (requestedPvp && requestedPvp.id !== player.id) {
      if (!canPvp(player, requestedPvp)) {
        addEffect({ type: "hit", x: player.x, y: player.y, text: pvpBlockReason(player, requestedPvp) });
        return false;
      }
      if (Math.hypot(requestedPvp.x - player.x, requestedPvp.y - player.y) > range) {
        addEffect({ type: "hit", x: player.x, y: player.y, text: "Fora de alcance" });
        return false;
      }
      const rawDamage = calculateRunePower(player, "sd", equippedDamageBonus(player));
      const pvpDamage = Math.max(1, Math.round(rawDamage * 0.68));
      consumeInventoryItem(player, runeItem);
      player.runeCooldownUntil = now + Number(runeItem.runeCooldown || 1600);
      player.pvpLockedUntil = now + 12000;
      requestedPvp.pvpLockedUntil = now + 12000;
      player.stats = { ...baseStats(), ...(player.stats || {}) };
      player.stats.itemsUsed += 1;
      gainProficiency(player, "magic", 3);
      addEffect({ type: "rune-sd", x: player.x, y: player.y, tx: requestedPvp.x, ty: requestedPvp.y, floor });
      damagePlayer(requestedPvp, pvpDamage, player, "Morte Súbita");
      addHistory(player, "item", `Disparou ${runeItem.icon} ${runeItem.name} contra ${requestedPvp.name}.`, { itemId: runeItem.id });
      persistPlayer(player);
      return true;
    }

    let targetMonster = body.targetId
      ? monsters.find((m) => m.id === body.targetId && m.hp > 0 && Number(m.floor || 1) === floor)
      : null;
    if (!targetMonster && Number.isFinite(Number(body.targetX)) && Number.isFinite(Number(body.targetY))) {
      const tx = Number(body.targetX);
      const ty = Number(body.targetY);
      targetMonster = monsters
        .filter((m) => m.hp > 0 && Number(m.floor || 1) === floor)
        .map((m) => ({ m, d: Math.hypot(m.x - tx, m.y - ty) }))
        .filter((entry) => entry.d <= 64)
        .sort((a, b) => a.d - b.d)[0]?.m || null;
    }
    if (!targetMonster) targetMonster = nearestMonster(player, range);
    if (!targetMonster) {
      addEffect({ type: "hit", x: player.x, y: player.y, text: "Selecione um alvo" });
      return false;
    }
    if (Math.hypot(targetMonster.x - player.x, targetMonster.y - player.y) > range) {
      addEffect({ type: "hit", x: player.x, y: player.y, text: "Fora de alcance" });
      return false;
    }
    const damage = calculateRunePower(player, "sd", equippedDamageBonus(player));
    consumeInventoryItem(player, runeItem);
    player.runeCooldownUntil = now + Number(runeItem.runeCooldown || 1600);
    player.stats = { ...baseStats(), ...(player.stats || {}) };
    player.stats.itemsUsed += 1;
    gainProficiency(player, "magic", 3);
    addEffect({ type: "rune-sd", x: player.x, y: player.y, tx: targetMonster.x, ty: targetMonster.y, floor });
    damageMonster(player, targetMonster, damage, "💀 SD");
    addHistory(player, "item", `Disparou ${runeItem.icon} ${runeItem.name} em ${targetMonster.type} (-${damage}).`, { itemId: runeItem.id });
    persistPlayer(player);
    return true;
  }

  if (runeItem.runeType === "gfb") {
    let cx = Number(body.targetX);
    let cy = Number(body.targetY);
    if (!Number.isFinite(cx) || !Number.isFinite(cy)) {
      const fallbackTarget = (body.targetId && monsters.find((m) => m.id === body.targetId && m.hp > 0 && Number(m.floor || 1) === floor))
        || nearestMonster(player, range)
        || player;
      cx = fallbackTarget.x;
      cy = fallbackTarget.y;
    }
    cx = clamp(cx, 40, WORLD.width - 40);
    cy = clamp(cy, 40, WORLD.height - 40);
    if (Math.hypot(cx - player.x, cy - player.y) > range) {
      addEffect({ type: "hit", x: player.x, y: player.y, text: "Fora de alcance" });
      return false;
    }
    const radius = Number(runeItem.runeRadius || 105);
    const damage = calculateRunePower(player, "gfb", equippedDamageBonus(player));
    consumeInventoryItem(player, runeItem);
    player.runeCooldownUntil = now + Number(runeItem.runeCooldown || 1600);
    player.stats = { ...baseStats(), ...(player.stats || {}) };
    player.stats.itemsUsed += 1;
    gainProficiency(player, "magic", 3);

    for (const monster of monsters) {
      if (monster.hp > 0 && Number(monster.floor || 1) === floor && Math.hypot(monster.x - cx, monster.y - cy) <= radius) {
        damageMonster(player, monster, damage, "☄️ GFB");
      }
    }
    for (const target of players.values()) {
      if (canPvp(player, target) && Math.hypot(target.x - cx, target.y - cy) <= radius) {
        player.pvpLockedUntil = now + 12000;
        target.pvpLockedUntil = now + 12000;
        damagePlayer(target, Math.max(1, Math.round(damage * 0.65)), player, "Grande Bola de Fogo");
      }
    }
    addEffect({ type: "rune-gfb", x: cx, y: cy, radius, text: "☄️ GFB", floor });
    addHistory(player, "item", `Lançou ${runeItem.icon} ${runeItem.name} em área.`, { itemId: runeItem.id });
    persistPlayer(player);
    return true;
  }

  if (runeItem.runeType === "mwall") {
    let rawX = Number(body.targetX);
    let rawY = Number(body.targetY);
    if (!Number.isFinite(rawX) || !Number.isFinite(rawY)) {
      const dirOffsets = { north: [0, -80], south: [0, 80], east: [80, 0], west: [-80, 0] };
      const [ox, oy] = dirOffsets[player.direction] || [0, 80];
      rawX = player.x + ox;
      rawY = player.y + oy;
    }
    const snapped = snapMagicWallPosition(clamp(rawX, 60, WORLD.width - 60), clamp(rawY, 60, WORLD.height - 60), 40);
    if (Math.hypot(snapped.x - player.x, snapped.y - player.y) > range) {
      addEffect({ type: "hit", x: player.x, y: player.y, text: "Fora de alcance" });
      return false;
    }
    if (insideSafeBounds({ x: snapped.x, y: snapped.y, floor }, 32)) {
      addEffect({ type: "hit", x: snapped.x, y: snapped.y, text: "Zona protegida", floor });
      return false;
    }
    const currentFloorCfg = floorConfig(floor);
    const nearPortal = [currentFloorCfg?.portal, currentFloorCfg?.returnPortal]
      .filter(Boolean)
      .some((portal) => Math.hypot(snapped.x - portal.x, snapped.y - portal.y) <= 68);
    if (nearPortal) {
      addEffect({ type: "hit", x: snapped.x, y: snapped.y, text: "Perto do portal", floor });
      return false;
    }
    if (collidesWithWorld(snapped.x, snapped.y, floor, 16)) {
      addEffect({ type: "hit", x: snapped.x, y: snapped.y, text: "Local bloqueado", floor });
      return false;
    }
    const occupiedByPlayer = Array.from(players.values()).some(
      (p) => !p.dead && Number(p.floor || 1) === floor && Math.hypot(p.x - snapped.x, p.y - snapped.y) < 28
    );
    const occupiedByMonster = monsters.some(
      (m) => m.hp > 0 && Number(m.floor || 1) === floor && Math.hypot(m.x - snapped.x, m.y - snapped.y) < 26
    );
    if (occupiedByPlayer || occupiedByMonster) {
      addEffect({ type: "hit", x: snapped.x, y: snapped.y, text: "Espaço ocupado", floor });
      return false;
    }

    consumeInventoryItem(player, runeItem);
    player.runeCooldownUntil = now + Number(runeItem.runeCooldown || 1800);
    player.stats = { ...baseStats(), ...(player.stats || {}) };
    player.stats.itemsUsed += 1;
    gainProficiency(player, "magic", 3);
    const duration = Number(runeItem.wallDuration || 20000);
    magicWalls.push({
      id: `mwall-${crypto.randomUUID()}`,
      x: snapped.x,
      y: snapped.y,
      width: snapped.width,
      height: snapped.height,
      floor,
      casterId: player.id,
      casterName: player.name,
      createdAt: now,
      expiresAt: now + duration,
    });
    addEffect({ type: "skill", x: snapped.x, y: snapped.y, text: "🧱 Magic Wall", floor });
    addHistory(player, "item", `Ergueu uma ${runeItem.icon} ${runeItem.name} por 20s.`, { itemId: runeItem.id });
    persistPlayer(player);
    return true;
  }

  return false;
}

function useItem(player, itemUid) {
  if (!player) return;
  const item = player.inventory.find((entry) => entry.uid === itemUid || entry.id === itemUid);
  if (!item) return;

  if (item.id === "blank-rune") {
    addEffect({ type: "skill", x: player.x, y: player.y, text: "Botão direito p/ gravar" });
    addChat("Magia", "Use o botão direito na Runa em Branco ou diga 'adura vita', 'adori mas flam', 'adevo grav tera' ou 'adori gran mort'.", { channel: "system" });
    return;
  }

  if (item.runeType) {
    useRune(player, { itemUid: item.uid, runeId: item.id });
    return;
  }

  if (item.kind === "equipamento" && item.equipSlot) {
    player.equipment = player.equipment || {};
    const previous = player.equipment[item.equipSlot];
    const equipped = { ...item, qty: 1 };
    consumeInventoryItem(player, item);
    if (previous) addItem(player, { ...previous, uid: crypto.randomUUID(), qty: 1 });
    player.equipment[item.equipSlot] = equipped;
    if (equipped.maxHpBonus) {
      player.maxHp += Number(equipped.maxHpBonus || 0) - Number(previous?.maxHpBonus || 0);
      player.hp = Math.min(player.maxHp, player.hp + Number(equipped.maxHpBonus || 0));
    }
    if (equipped.manaBonus) {
      player.maxMana += Number(equipped.manaBonus || 0) - Number(previous?.manaBonus || 0);
      player.mana = Math.min(player.maxMana, player.mana + Number(equipped.manaBonus || 0));
    }
    if (equipped.shieldBonus) player.shield = Math.min(80, (player.shield || 0) + Number(equipped.shieldBonus || 0));
    addHistory(player, "equip", `Equipou ${equipped.icon} ${equipped.name}.`, { itemId: equipped.id, slot: equipped.equipSlot });
    persistPlayer(player);
    addChat("Equipamento", `${player.name} equipou ${equipped.icon} ${equipped.name}.`);
    addEffect({ type: "skill", x: player.x, y: player.y, text: equipped.bonus || "Equipado" });
    return;
  }

  if (!item.usable) {
    addChat("Inventário", `${item.name} ainda não pode ser usado.`);
    return;
  }

  if (item.heal) player.hp = Math.min(player.maxHp, player.hp + item.heal);
  if (item.manaHeal) player.mana = Math.min(player.maxMana, (player.mana || 0) + item.manaHeal);
  if (item.shield) player.shield = Math.min(80, player.shield + item.shield);
  if (item.goldValue) {
    player.gold += Number(item.goldValue || 0);
    player.stats = { ...baseStats(), ...(player.stats || {}) };
    player.stats.goldEarned += Number(item.goldValue || 0);
  }
  player.stats = { ...baseStats(), ...(player.stats || {}) };
  player.stats.itemsUsed += 1;
  consumeInventoryItem(player, item);
  addHistory(player, "item", `Usou ${item.icon} ${item.name}.`, { itemId: item.id });
  persistPlayer(player);
  addChat("Inventário", `${player.name} usou ${item.icon} ${item.name}.`);
  addEffect({ type: "skill", x: player.x, y: player.y, text: item.goldValue ? `+${item.goldValue} ouro` : item.heal ? `+${item.heal} vida` : item.manaHeal ? `+${item.manaHeal} mana` : `+${item.shield} escudo` });
}

function refineItem(player, dustUid, targetUid) {
  if (!player) return;
  const dust = player.inventory.find((entry) => entry.uid === dustUid);
  if (!dust || dust.kind !== "refinação") return;

  let target = player.inventory.find((entry) => entry.uid === targetUid);
  let isEquipped = false;
  if (!target) {
    const equipSlot = Object.keys(player.equipment || {}).find(slot => player.equipment[slot].uid === targetUid);
    if (equipSlot) {
      target = player.equipment[equipSlot];
      isEquipped = true;
    }
  }

  if (!target || target.kind !== "equipamento") {
    return;
  }

  const currentLevel = target.refineLevel || 0;
  if (currentLevel >= dust.maxRefine) {
    return;
  }

  consumeInventoryItem(player, dust);

  const successChance = currentLevel < 3 ? 1.0 : 0.5;
  const isSuccess = Math.random() <= successChance;

  if (isEquipped) {
    if (target.maxHpBonus) player.maxHp -= Number(target.maxHpBonus);
    if (target.manaBonus) player.maxMana -= Number(target.manaBonus);
    if (target.shieldBonus) player.shield = Math.max(0, player.shield - Number(target.shieldBonus));
  }

  const template = ITEM_POOL.find(i => i.id === target.id) || target;

  if (isSuccess) {
    applyRefinedStats(target, template, currentLevel + 1);
    
    addHistory(player, "refine-success", `Refinou ${target.name} para +${target.refineLevel}.`, { itemId: target.id });
    addChat("Inventário", `${player.name} refinou ${target.icon} ${target.name} para +${target.refineLevel}!`);
    addEffect({ type: "skill", x: player.x, y: player.y, text: `+${target.refineLevel}!` });
  } else {
    // Falha apenas consome a poeira e mantém o nível de refinação atual
    addHistory(player, "refine-fail", `Falhou ao refinar ${target.name}. Manteve +${currentLevel}.`, { itemId: target.id });
    addChat("Inventário", `${player.name} falhou ao refinar ${target.icon} ${target.name}.`);
    addEffect({ type: "damage", x: player.x, y: player.y, text: "Falhou" });
  }

  if (isEquipped) {
    if (target.maxHpBonus) player.maxHp += Number(target.maxHpBonus);
    if (target.manaBonus) player.maxMana += Number(target.manaBonus);
    if (target.shieldBonus) player.shield = Math.min(80, player.shield + Number(target.shieldBonus));
    player.hp = Math.min(player.maxHp, player.hp);
    player.mana = Math.min(player.maxMana, player.mana);
  }

  persistPlayer(player);
}

function forgeUpgradeItem(player, targetUid) {
  if (!player || player.dead) return;
  if (!isInSafeArea(player)) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: "Use a Forja dentro da área segura da cidade!" });
    return;
  }
  let target = (player.inventory || []).find((entry) => entry && entry.uid === targetUid);
  let isEquipped = false;
  if (!target) {
    const equipSlot = Object.keys(player.equipment || {}).find((slot) => player.equipment[slot]?.uid === targetUid);
    if (equipSlot) {
      target = player.equipment[equipSlot];
      isEquipped = true;
    }
  }
  if (!target || target.kind !== "equipamento") {
    addEffect({ type: "hit", x: player.x, y: player.y, text: "Equipamento inválido para forja." });
    return;
  }
  const currentLevel = Number(target.refineLevel || 0);
  const recipe = getForgeRecipe(currentLevel);
  if (!recipe) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: "Equipamento já está no nível máximo (+9)!" });
    return;
  }
  if (Number(player.gold || 0) < recipe.gold) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: `Ouro insuficiente (${recipe.gold}g).` });
    return;
  }
  const payment = resolveMaterialPayment(player.inventory, recipe);
  if (!payment) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: `Material necessário: ${recipe.materialLabel}.` });
    return;
  }

  player.gold -= recipe.gold;
  consumeMaterials(player.inventory, payment.itemId, payment.qty);

  const isSuccess = Math.random() <= recipe.chance;
  const template = ITEM_POOL.find((i) => i.id === target.id) || target;

  if (isEquipped) {
    if (target.maxHpBonus) player.maxHp -= Number(target.maxHpBonus);
    if (target.manaBonus) player.maxMana -= Number(target.manaBonus);
    if (target.shieldBonus) player.shield = Math.max(0, player.shield - Number(target.shieldBonus));
  }

  if (isSuccess) {
    applyRefinedStats(target, template, currentLevel + 1);
    unlockAchievement(player, "first-forge", "Aprendiz de Ferreiro", `Aprimorou ${target.name} na Forja da Cidade.`);
    if (target.refineLevel >= 5) {
      unlockAchievement(player, "master-smith", "Mestre da Forja", `Forjou um equipamento para +${target.refineLevel}!`);
    }
    addHistory(player, "forge-success", `Forjou ${target.name} para +${target.refineLevel} (-${recipe.gold}g).`, { itemId: target.id, level: target.refineLevel });
    addChat("Forja", `🔨 ${player.name} forjou ${target.icon} ${target.name} para +${target.refineLevel}!`, { channel: target.refineLevel >= 5 ? "global" : "local" });
    addEffect({ type: "loot", x: player.x, y: player.y, text: `🔨 ${target.name} +${target.refineLevel}!` });
  } else {
    addHistory(player, "forge-fail", `Falha na forja de ${target.name} (+${currentLevel} mantido, -${recipe.gold}g).`, { itemId: target.id, level: currentLevel });
    addChat("Forja", `${player.name} falhou ao forjar ${target.name} (+${currentLevel} mantido).`, { channel: "local" });
    addEffect({ type: "hit", x: player.x, y: player.y, text: `Falha na Forja (+${currentLevel} mantido)` });
  }

  if (isEquipped) {
    if (target.maxHpBonus) player.maxHp += Number(target.maxHpBonus);
    if (target.manaBonus) player.maxMana += Number(target.manaBonus);
    if (target.shieldBonus) player.shield = Math.min(120, player.shield + Number(target.shieldBonus));
    player.hp = Math.min(player.maxHp, player.hp);
    player.mana = Math.min(player.maxMana, player.mana);
  }

  persistPlayer(player);
}

function changeFloor(player, floor) {
  if (!player) return;
  if (!Number.isFinite(Number(floor))) return;
  const nextFloor = clamp(Math.round(Number(floor || 1)), 1, WORLD.floors.length);
  if ((player.floor || 1) === nextFloor) return;
  const targetCfg = floorConfig(nextFloor);
  const isSmokeOrAdmin = isTestCharacter(player.name, player) || canUseDevCommands(player);
  if (!isSmokeOrAdmin && (player.level || 1) < (targetCfg.reqLevel || 1)) {
    addEffect({ type: "hit", x: player.x, y: player.y, text: `Exige Nv.${targetCfg.reqLevel}` });
    addChat("Guarda", `Acesso bloqueado: você precisa ser nível ${targetCfg.reqLevel} para adentrar o ${targetCfg.name}.`);
    return;
  }
  player.floor = nextFloor;
  player.movementIntent = null;
  const spawn = spawnForFloor(nextFloor);
  player.x = spawn.x + Math.random() * 70 - 35;
  player.y = spawn.y + Math.random() * 70 - 35;
  player.shield = Math.max(0, Math.floor((player.shield || 0) * 0.5));
  addHistory(player, "floor", `Entrou no andar ${nextFloor} (${targetCfg.name}).`, { floor: nextFloor });
  addChat("Sistema", `${player.name} adentrou o ${targetCfg.name}. ${targetCfg.lore ? `"${targetCfg.lore}"` : ""}`);
  addEffect({ type: "skill", x: player.x, y: player.y, text: `${targetCfg.name}` });
  persistPlayer(player);
}



function rescuePlayer(player) {
  if (!player) return;
  const now = Date.now();
  if (player.dead) {
    respawnPlayer(player);
    return;
  }
  const nextAt = Number(player.rescueAvailableAt || 0);
  if (nextAt > now) {
    const seconds = Math.ceil((nextAt - now) / 1000);
    addEffect({ type: "hit", x: player.x, y: player.y, text: `${seconds}s` });
    return;
  }
  player.floor = 1;
  player.movementIntent = null;
  const spawn = spawnForFloor(player.floor || 1);
  player.x = spawn.x;
  player.y = spawn.y;
  player.hp = Math.max(1, Math.min(player.maxHp, Math.floor(player.maxHp * 0.7)));
  player.mana = Math.max(1, Math.min(player.maxMana, Math.floor(player.maxMana * 0.45)));
  player.shield = 0;
  player.rescueAvailableAt = now + 45000;
  addHistory(player, "rescue", "Usou resgate para voltar ao C?rculo Lunar.");
  addEffect({ type: "skill", x: player.x, y: player.y, text: "Resgate" });
  addChat("Sistema", `${player.name} foi resgatado para o C?rculo Lunar.`);
  persistPlayer(player);
}
function handleCommand(player, body) {
  if (!player) return;
  player.lastSeen = Date.now();
  if (body.type === "respawn") {
    respawnPlayer(player);
    return;
  }
  if (body.type === "rescue") {
    rescuePlayer(player);
    return;
  }
  if (body.type === "allocateAttribute") {
    allocateAttribute(player, String(body.attribute || ""));
    return;
  }
  if (body.type === "togglePvp") {
    togglePvp(player);
    return;
  }
  if (body.type === "claimQuest") {
    claimQuest(player, String(body.questId || ""));
    return;
  }
  if (body.type === "startTask") {
    handleStartTask(player, String(body.taskId || ""));
    return;
  }
  if (body.type === "cancelTask") {
    handleCancelTask(player);
    return;
  }
  if (body.type === "claimTask") {
    handleClaimTask(player);
    return;
  }
  if (body.type === "summonTaskBoss") {
    handleSummonTaskBoss(player, String(body.taskId || ""));
    return;
  }
  if (body.type === "sellItem") {
    sellInventoryItem(player, String(body.itemUid || ""));
    return;
  }
  if (body.type === "sellAllLoot") {
    sellAllLoot(player);
    return;
  }
  if (body.type === "depotDeposit") {
    depotDepositItem(player, String(body.itemUid || ""));
    return;
  }
  if (body.type === "depotWithdraw") {
    depotWithdrawItem(player, String(body.itemUid || ""));
    return;
  }
  if (body.type === "buyItem") {
    buyShopItem(player, String(body.npcId || ""), String(body.itemId || ""));
    return;
  }
  if (body.type === "buyBlessing") {
    buyBlessing(player, String(body.blessingId || "all"), String(body.npcId || ""));
    return;
  }
  if (body.type === "deleteItem") {
    deleteInventoryItem(player, String(body.itemUid || ""));
    return;
  }
  if (typeof body.botActive === "boolean") {
    player.botActive = body.botActive;
  }
  if (body.type === "setBot") {
    player.botActive = Boolean(body.botActive);
    return;
  }
  if (body.type === "loot_corpse") {
    lootCorpse(player, String(body.corpseId || ""), Boolean(body.takeAll), body.itemUid ? String(body.itemUid) : null, Boolean(body.lootGold));
    return;
  }
  if (body.type === "input") setMovementIntent(player, body.dx, body.dy, Date.now(), body.destination);
  if (body.type === "floor") changeFloor(player, body.floor);
  if (player.dead && !["chat", "floor"].includes(body.type)) return;
  if (body.type === "attack") basicAttack(player, body.attackId);
  if (body.type === "skill") useSkill(player, body.skillId, body.targetId, body.targetX, body.targetY);
  if (body.type === "useRune") useRune(player, body);
  if (body.type === "conjureRune") conjureRune(player, body.runeId || body.words || "");
  if (body.type === "useItem") useItem(player, body.itemUid);
  if (body.type === "refineItem") refineItem(player, body.dustUid, body.targetUid);
  if (body.type === "forgeUpgrade") {
    forgeUpgradeItem(player, String(body.targetUid || ""));
    return;
  }
  if (body.type === "partyCreate") {
    const res = createParty(parties, player.id);
    if (!res.ok) addEffect({ type: "hit", x: player.x, y: player.y, text: res.error });
    else addChat("Grupo", `👥 ${player.name} criou um grupo (até 4 jogadores · +15% XP por aliado próximo).`, { channel: "local" });
    return;
  }
  if (body.type === "partyInvite") {
    const target = players.get(String(body.targetId || ""));
    if (!target) {
      addEffect({ type: "hit", x: player.x, y: player.y, text: "Jogador não encontrado online." });
      return;
    }
    const res = inviteToParty(parties, player.id, target.id);
    if (!res.ok) addEffect({ type: "hit", x: player.x, y: player.y, text: res.error });
    else addChat("Grupo", `👥 ${player.name} convidou ${target.name} para o grupo.`, { channel: "local" });
    return;
  }
  if (body.type === "partyAccept") {
    const res = acceptPartyInvite(parties, player.id);
    if (!res.ok) addEffect({ type: "hit", x: player.x, y: player.y, text: res.error });
    else addChat("Grupo", `👥 ${player.name} entrou no grupo!`, { channel: "local" });
    return;
  }
  if (body.type === "partyDecline") {
    declinePartyInvite(parties, player.id);
    return;
  }
  if (body.type === "partyLeave") {
    const res = leaveParty(parties, player.id);
    if (res.ok) addChat("Grupo", `👥 ${player.name} saiu do grupo.`, { channel: "local" });
    return;
  }
  if (body.type === "partyKick") {
    const target = players.get(String(body.targetId || ""));
    const res = kickFromParty(parties, player.id, String(body.targetId || ""));
    if (!res.ok) addEffect({ type: "hit", x: player.x, y: player.y, text: res.error });
    else addChat("Grupo", `👥 ${target?.name || "Membro"} foi removido do grupo.`, { channel: "local" });
    return;
  }
  if (body.type === "chat") {
    const now = Date.now();
    const text = String(body.text || "").replace(/\s+/g, " ").trim().slice(0, 160);
    if (!text || now - Number(player.lastChatAt || 0) < 800) return;
    player.lastChatAt = now;
    const lowerText = text.toLowerCase();
    if (lowerText.startsWith("/p ")) {
      const party = findPlayerParty(parties, player.id);
      if (!party) {
        addEffect({ type: "hit", x: player.x, y: player.y, text: "Você não está em um grupo." });
        return;
      }
      const msg = text.slice(3).trim();
      if (msg) {
        addChat(`[Grupo] ${player.name}`, msg, { channel: "local", kind: "player" });
      }
      return;
    }
    if (lowerText === "/pvp") {
      togglePvp(player);
      return;
    }
    if (lowerText === "/bless" || lowerText === "/bencaos" || lowerText === "/bençãos") {
      buyBlessing(player, "all");
      return;
    }
    if (!player.dead && findRuneSpell(lowerText)) {
      conjureRune(player, lowerText);
      return;
    }
    if (lowerText === "/give itens") {
      if (!canUseDevCommands(player)) return;
      for (let i = 0; i < 10; i++) {
        addItem(player, findItemTemplate("oriharukon-dust"));
        addItem(player, findItemTemplate("lac-dust"));
      }
      addItem(player, findItemTemplate("blank-rune"), 10);
      addItem(player, findItemTemplate("rune-uh"), 10);
      addItem(player, findItemTemplate("rune-gfb"), 10);
      addItem(player, findItemTemplate("rune-sd"), 10);
      addItem(player, findItemTemplate("rune-mwall"), 10);
      addItem(player, findItemTemplate("amulet-of-loss"));
      addItem(player, findItemTemplate("fire-sword"));
      addChat("Sistema", "Você recebeu poeiras, kit completo de Runas, Amuleto da Perda e a Espada de Fogo!", { channel: "local" });
      return;
    }
    addChat(player.name, text, { channel: "local", kind: "player" });
  }
}

function respawnPlayer(player) {
  player.movementIntent = null;
  player.dead = false;
  player.hp = Math.max(1, Math.floor(player.maxHp * 0.65));
  player.mana = Math.max(1, Math.floor(player.maxMana * 0.5));
  player.shield = 0;
  player.x = WORLD.spawn.x;
  player.y = WORLD.spawn.y;
  addHistory(player, "respawn", "Ressurgiu no Círculo Lunar.");
  addEffect({ type: "skill", x: player.x, y: player.y, text: "Ressurgiu" });
  addChat("Sistema", `${player.name} ressurgiu no Círculo Lunar.`);
  persistPlayer(player);
}

function damagePlayer(player, amount, attacker = null, label = null) {
  if (isInSafeArea(player)) return 0;
  const config = getClassConfig(player.className);
  const defenseLevel = Number(player.proficiencies?.defense?.level || 1);
  const resilience = Number(playerAttributes(player).resilience || 0);
  const flatDefense = Number(player.defense || 0);
  const totalDefense = config.armor + Math.floor(defenseLevel / 12) + resilience + flatDefense;
  let remaining = Math.max(1, amount - totalDefense);
  gainProficiency(player, "defense", 1);
  if (player.shield > 0 && remaining > 0) {
    const blocked = Math.min(player.shield, remaining);
    player.shield -= blocked;
    remaining -= blocked;
  }
  if (remaining > 0) {
    player.hp = Math.max(0, player.hp - remaining);
    player.lastDamagedAt = Date.now();
    if (attacker) player.lastPvpDamagedAt = Date.now();
  }
  addEffect({
    type: remaining > 0 ? "hit" : "skill",
    x: player.x,
    y: player.y,
    text: remaining > 0 ? `-${remaining}` : "🛡️ Bloqueado",
    ...(label ? { label } : {}),
  });
  if (player.hp <= 0) {
    const penalty = resolveDeathPenalty(player, xpNeededForLevel(player.level), {
      exempt: Boolean(player.isBot),
    });
    if (penalty.xpLost > 0) player.xp = Math.max(0, Number(player.xp || 0) - penalty.xpLost);
    if (penalty.goldLost > 0) player.gold = Math.max(0, Number(player.gold || 0) - penalty.goldLost);
    if (penalty.consumeBlessings) player.blessings = [];
    if (penalty.consumeAmulet && player.equipment?.amuleto?.id === "amulet-of-loss") {
      const brokenAol = player.equipment.amuleto;
      if (brokenAol.maxHpBonus) player.maxHp = Math.max(1, player.maxHp - Number(brokenAol.maxHpBonus));
      if (brokenAol.manaBonus) player.maxMana = Math.max(0, player.maxMana - Number(brokenAol.manaBonus));
      delete player.equipment.amuleto;
    }
    player.lastDeathReport = {
      at: Date.now(),
      killer: attacker ? attacker.name : (label || "combate"),
      xpLost: penalty.xpLost,
      goldLost: penalty.goldLost,
      protectedBy: penalty.protectedBy,
      blessingsUsed: penalty.blessingsUsed,
    };
    const deathProtectionNote = penalty.protectedBy === "blessings"
      ? " (Alma protegida pelas 5 Bênçãos!)"
      : penalty.protectedBy === "aol"
        ? " (Amuleto da Perda partiu-se e protegeu tudo!)"
        : (penalty.xpLost > 0 || penalty.goldLost > 0)
          ? ` (-${penalty.xpLost} XP${penalty.goldLost ? `, -${penalty.goldLost} ouro` : ""})`
          : "";
    addChat("Sistema", attacker ? `${attacker.name} derrotou ${player.name} em combate PvP.${deathProtectionNote}` : `${player.name} caiu e foi levado de volta ao círculo lunar.${deathProtectionNote}`, { channel: "system", kind: attacker ? "pvp" : "system" });
    player.stats = { ...baseStats(), ...(player.stats || {}) };
    player.stats.deaths += 1;
    player.dead = true;
    player.hp = 0;
    player.shield = 0;
    addHistory(player, attacker ? "pvp-defeat" : "death", `${attacker ? `Foi derrotado por ${attacker.name} em PvP.` : "Caiu em combate e aguarda ressurgimento."}${deathProtectionNote}`);
    if (attacker) addHistory(attacker, "pvp-victory", `Derrotou ${player.name} em PvP.`, { target: player.name });
    unlockAchievement(player, "first-death", "Quase uma Lenda", "Caiu pela primeira vez e viveu para contar.");
    if (player.isBot) player.respawnAt = Date.now() + 10000;
    persistPlayer(player);
  }
  return remaining;
}

let lastMovementTick = Date.now();
function tickWorld() {
  const now = Date.now();
  const elapsed = now - lastMovementTick;
  lastMovementTick = now;
  for (const player of players.values()) advanceMovement(player, elapsed, now, WORLD, collidesWithCitadelWall);
  for (let index = effects.length - 1; index >= 0; index -= 1) {
    const lifetime = effects[index].type === "loot" ? 2200 : (effects[index].duration || 1300);
    if (now - effects[index].at > lifetime) effects.splice(index, 1);
  }
  for (let index = corpses.length - 1; index >= 0; index -= 1) {
    if (now > corpses[index].decayAt) corpses.splice(index, 1);
  }
  for (let wIndex = magicWalls.length - 1; wIndex >= 0; wIndex -= 1) {
    if (now >= magicWalls[wIndex].expiresAt) magicWalls.splice(wIndex, 1);
  }

  for (let tIndex = telegraphs.length - 1; tIndex >= 0; tIndex -= 1) {
    const tele = telegraphs[tIndex];
    if (now >= tele.at + tele.duration) {
      telegraphs.splice(tIndex, 1);
      addEffect({ type: "hit", x: tele.x, y: tele.y, text: "💥 IMPACTO", floor: tele.floor });
      for (const p of players.values()) {
        if (!p.dead && !isInSafeArea(p) && (p.floor || 1) === tele.floor) {
          if (Math.hypot(p.x - tele.x, p.y - tele.y) <= tele.radius) {
            damagePlayer(p, tele.damage);
          }
        }
      }
    }
  }

  for (const player of players.values()) {
    if (player.dead || player.botActive) continue;
    const currentFloorCfg = floorConfig(player.floor || 1);
    if (currentFloorCfg) {
      if (currentFloorCfg.portal && Math.hypot(player.x - currentFloorCfg.portal.x, player.y - currentFloorCfg.portal.y) <= 45) {
        if (!player.lastPortalAt || now - player.lastPortalAt > 3500) {
          player.lastPortalAt = now;
          changeFloor(player, currentFloorCfg.portal.targetFloor);
        }
      } else if (currentFloorCfg.returnPortal && Math.hypot(player.x - currentFloorCfg.returnPortal.x, player.y - currentFloorCfg.returnPortal.y) <= 45) {
        if (!player.lastPortalAt || now - player.lastPortalAt > 3500) {
          player.lastPortalAt = now;
          changeFloor(player, currentFloorCfg.returnPortal.targetFloor);
        }
      }
    }
  }

  for (const monster of monsters) {
    if (monster.hp <= 0) continue;
    const nearest = Array.from(players.values())
      .filter((player) => !player.dead && !isInSafeArea(player) && (player.floor || 1) === (monster.floor || 1))
      .map((player) => ({ player, dist: Math.hypot(player.x - monster.x, player.y - monster.y) }))
      .sort((a, b) => a.dist - b.dist)[0];

    if (nearest && nearest.dist < 260) {
      monster.dir = Math.atan2(nearest.player.y - monster.y, nearest.player.x - monster.x);

      if ((monster.kind === "golem" || monster.kind === "drake" || monster.kind === "corrupted_knight" || monster.kind === "demon_lord" || monster.elite) && now > (monster.nextSkillAt || 0) && nearest.dist < 220) {
        monster.nextSkillAt = now + 7500 + Math.random() * 2500;
        const radius = monster.kind === "demon_lord" ? 125 : (monster.kind === "drake" ? 115 : 95);
        const damage = Math.round(monster.damage * 1.6);
        const skillName = monster.kind === "demon_lord" ? "Chamas do Apocalipse" : (monster.kind === "corrupted_knight" ? "Lâmina Devastadora" : "Golpe Sísmico");
        telegraphs.push({ x: nearest.player.x, y: nearest.player.y, radius, duration: 1200, at: now, damage, floor: monster.floor });
        addEffect({ type: "telegraph", x: nearest.player.x, y: nearest.player.y, radius, duration: 1200, at: now, floor: monster.floor });
        addChat("Combate", `⚠️ ${monster.type} canalizou ${skillName}! Saia da área vermelha!`, { channel: "local" });
      }

      if (["wisp", "specter", "drake", "cultist", "demon_lord"].includes(monster.kind) && nearest.dist >= 38 && nearest.dist <= 210 && now > monster.nextAttackAt) {
        monster.nextAttackAt = now + 1350;
        const rangedDamage = Math.round(monster.damage * 0.85);
        damagePlayer(nearest.player, rangedDamage, null, monster.type);
        addEffect({ type: "bolt", x: monster.x, y: monster.y, tx: nearest.player.x, ty: nearest.player.y, floor: monster.floor, at: now });
      }

      if (nearest.dist < 38 && now > monster.nextAttackAt) {
        monster.nextAttackAt = now + 1050;
        damagePlayer(nearest.player, monster.damage, null, monster.type);
        if (monster.kind === "spider" && Math.random() < 0.45) {
          nearest.player.status = nearest.player.status || {};
          nearest.player.status.slowedUntil = now + 2500;
          addEffect({ type: "hit", x: nearest.player.x, y: nearest.player.y, text: "🕸️ Teia!" });
        } else if (monster.kind === "crystal_scorpion" && Math.random() < 0.45) {
          nearest.player.status = nearest.player.status || {};
          nearest.player.status.slowedUntil = now + 2500;
          addEffect({ type: "hit", x: nearest.player.x, y: nearest.player.y, text: "💎 Ferrão!" });
        }
      }
    } else if (now > monster.nextTurn) {
      monster.dir = Math.random() * Math.PI * 2;
      monster.nextTurn = now + 1000 + Math.random() * 3500;
    }

    const speed = nearest && nearest.dist < 260 ? 1.75 : 1.05;
    const targetMx = clamp(monster.x + Math.cos(monster.dir) * speed, 120, WORLD.width - 120);
    const targetMy = clamp(monster.y + Math.sin(monster.dir) * speed, 120, WORLD.height - 120);
    if (!collidesWithWorld(targetMx, monster.y, monster.floor, 18)) monster.x = targetMx;
    if (!collidesWithWorld(monster.x, targetMy, monster.floor, 18)) monster.y = targetMy;
    if (insideSafeBounds(monster, 170)) {
      const area = Number(monster.floor || 1) === 1 ? WORLD.safeArea : floorConfig(monster.floor || 1).settlement;
      const left = area.x - area.width / 2 - 170;
      const right = area.x + area.width / 2 + 170;
      const top = area.y - area.height / 2 - 170;
      const bottom = area.y + area.height / 2 + 170;
      const exits = [
        { distance: Math.abs(monster.x - left), x: left, y: monster.y, dir: Math.PI },
        { distance: Math.abs(monster.x - right), x: right, y: monster.y, dir: 0 },
        { distance: Math.abs(monster.y - top), x: monster.x, y: top, dir: -Math.PI / 2 },
        { distance: Math.abs(monster.y - bottom), x: monster.x, y: bottom, dir: Math.PI / 2 },
      ].sort((a, b) => a.distance - b.distance);
      monster.x = exits[0].x;
      monster.y = exits[0].y;
      monster.dir = exits[0].dir;
      monster.nextTurn = now + 2200;
    }
  }

  for (const [id, player] of players) {
    if (player.isBot) continue;
    if (!player.dead && player.hp < player.maxHp && now - Number(player.lastPvpDamagedAt || 0) >= 1200 && now - Number(player.lastHpRegenAt || 0) >= 1000) {
      player.lastHpRegenAt = now;
      player.hp = Math.min(player.maxHp, player.hp + playerHpRegenAmount(player));
    }
    if (!player.dead && player.mana < player.maxMana && now - Number(player.lastManaRegenAt || 0) >= 1000) {
      player.lastManaRegenAt = now;
      player.mana = Math.min(player.maxMana, player.mana + playerManaRegenAmount(player));
    }
    const connected = Array.from(sockets).some((socket) => !socket.destroyed && socket.playerId === id);
    if (!connected && now - player.lastSeen > 45000) {
      players.delete(id);
      addChat("Sistema", `${player.name} deixou a clareira.`);
    }
  }
  tickSimulatedAdventurers(now);
}

const SIMULATED_ADVENTURERS = [
  { id: "bot-galahad", name: "Sir_Galahad", className: "Guardião", level: 3, floor: 1, x: 1180, y: 1220 },
  { id: "bot-lyra", name: "Lyra_Arcana", className: "Arcanista", level: 4, floor: 1, x: 1250, y: 1240 },
  { id: "bot-ragnar", name: "Ragnar_Patrulheiro", className: "Patrulheiro", level: 3, floor: 1, x: 1110, y: 1230 },
];

function initSimulatedAdventurers() {
  if (process.env.NODE_ENV === "test") return;
  for (const adv of SIMULATED_ADVENTURERS) {
    const config = getClassConfig(adv.className);
    const botPlayer = {
      id: adv.id,
      storageKey: `bot:${adv.id}`,
      userId: `bot-${adv.id}`,
      account: "NPC",
      name: adv.name,
      className: adv.className,
      x: adv.x,
      y: adv.y,
      hp: config.maxHp,
      maxHp: config.maxHp,
      mana: config.maxMana,
      maxMana: config.maxMana,
      shield: 0,
      dead: false,
      level: adv.level,
      xp: 0,
      gold: 50,
      floor: adv.floor,
      inventory: [],
      equipment: {},
      proficiencies: baseProficiencies(adv.className),
      talentPoints: 0,
      attributes: { power: 10, vitality: 10, focus: 10, resilience: 10 },
      stats: baseStats(),
      history: [],
      achievements: [],
      quests: [],
      createdAt: Date.now(),
      cooldowns: {},
      status: {},
      lastSeen: Date.now(),
      nextBasicAt: 0,
      direction: "south",
      movingUntil: 0,
      rescueAvailableAt: 0,
      pvpEnabled: false,
      pvpLockedUntil: 0,
      lastChatAt: 0,
      isBot: true,
      spawnX: adv.x,
      spawnY: adv.y,
    };
    players.set(botPlayer.id, botPlayer);
  }
}

let lastBotChatAt = 0;
const BOT_PHRASES = [
  "Cuidado com os lobos na floresta!",
  "A forja da vila tem ótimas armas e aprimoramentos.",
  "Esse golpe sísmico quase me acertou!",
  "Avante aventureiros, a Clareira Lunar resiste!",
  "Preciso de mais ervas lunares em breve...",
];

function tickSimulatedAdventurers(now) {
  if (process.env.NODE_ENV === "test") return;
  for (const adv of SIMULATED_ADVENTURERS) {
    const bot = players.get(adv.id);
    if (!bot) continue;
    bot.lastSeen = now;

    if (bot.dead) {
      if (now > (bot.respawnAt || 0)) {
        bot.dead = false;
        bot.hp = bot.maxHp;
        bot.x = bot.spawnX;
        bot.y = bot.spawnY;
        bot.vx = 0;
        bot.vy = 0;
      }
      continue;
    }

    if (bot.hp < bot.maxHp && Math.random() < 0.25) {
      bot.hp = Math.min(bot.maxHp, bot.hp + 12);
    }

    const floorMonsters = monsters.filter(
      (m) => m.hp > 0 && Number(m.floor || 1) === Number(bot.floor || 1)
    );
    if (!floorMonsters.length) continue;

    const nearest = floorMonsters
      .map((m) => ({ monster: m, dist: Math.hypot(m.x - bot.x, m.y - bot.y) }))
      .sort((a, b) => a.dist - b.dist)[0];

    if (!nearest) continue;

    const target = nearest.monster;
    const isRanged = bot.className === "Patrulheiro" || bot.className === "Arcanista";
    const range = isRanged ? 140 : 65;

    if (nearest.dist > range && nearest.dist < 460) {
      const angle = Math.atan2(target.y - bot.y, target.x - bot.x);
      const speed = 95;
      bot.vx = Math.cos(angle) * speed;
      bot.vy = Math.sin(angle) * speed;
      bot.movingUntil = now + 900;
      bot.direction = Math.abs(bot.vx) > Math.abs(bot.vy) ? (bot.vx > 0 ? "east" : "west") : (bot.vy > 0 ? "south" : "north");
    } else if (nearest.dist <= range) {
      bot.vx = 0;
      bot.vy = 0;
      bot.movingUntil = 0;
      if (now > (bot.nextAttackAt || 0)) {
        bot.nextAttackAt = now + 1200;
        const dmg = Math.floor(18 + bot.level * 4 + Math.random() * 8);
        damageMonster(bot, target, dmg, "Dano");
      }
    }
  }

  if (now - lastBotChatAt > 95000) {
    lastBotChatAt = now;
    const randomAdv = SIMULATED_ADVENTURERS[Math.floor(Math.random() * SIMULATED_ADVENTURERS.length)];
    const phrase = BOT_PHRASES[Math.floor(Math.random() * BOT_PHRASES.length)];
    addChat(randomAdv.name, phrase, { channel: "local", kind: "player" });
  }
}

initSimulatedAdventurers();

const AOI_RADIUS = 1350;

function statePayload(viewerId = "", viewerUserId = "") {
  const viewer = players.get(viewerId);
  const now = Date.now();
  let relevantMonsters = monsters;
  let relevantPlayers = Array.from(players.values());
  let relevantCorpses = corpses;
  let relevantEffects = effects;
  let relevantMagicWalls = magicWalls.filter((wall) => wall.expiresAt > now);

  if (viewer) {
    const viewerFloor = Number(viewer.floor || 1);
    relevantMonsters = monsters.filter(
      (monster) => Number(monster.floor || 1) === viewerFloor && Math.hypot(monster.x - viewer.x, monster.y - viewer.y) <= AOI_RADIUS
    );
    relevantCorpses = corpses.filter(
      (corpse) => Number(corpse.floor || 1) === viewerFloor && Math.hypot(corpse.x - viewer.x, corpse.y - viewer.y) <= AOI_RADIUS
    );
    relevantPlayers = relevantPlayers.filter(
      (p) => p.id === viewerId || (Number(p.floor || 1) === viewerFloor && Math.hypot(p.x - viewer.x, p.y - viewer.y) <= AOI_RADIUS)
    );
    relevantEffects = effects.filter(
      (e) => !e.floor || Number(e.floor) === viewerFloor
    );
    relevantMagicWalls = relevantMagicWalls.filter(
      (wall) => Number(wall.floor || 1) === viewerFloor && Math.hypot(wall.x - viewer.x, wall.y - viewer.y) <= AOI_RADIUS
    );
  }

  return {
    type: "state",
    now,
    world: WORLD,
    players: relevantPlayers.map((player) =>
      player.id === viewerId || (viewerUserId && player.userId === viewerUserId) ? publicPlayer(player) : publicPresence(player)
    ),
    npcs: publicNpcs(),
    monsters: relevantMonsters,
    corpses: relevantCorpses,
    magicWalls: relevantMagicWalls,
    chat,
    effects: relevantEffects,
  };
}

function broadcastState() {
  const now = Date.now();
  for (const socket of sockets) {
    if (socket.destroyed) continue;
    const player = players.get(socket.playerId);
    if (player) player.lastSeen = now;
  }
  for (const socket of sockets) {
    if (!socket.destroyed) sendWs(socket, JSON.stringify(statePayload(socket.playerId, socket.userId)));
  }
}

const worldTickTimer = setInterval(tickWorld, 80);
const broadcastTimer = setInterval(broadcastState, 90);
if (IS_VERCEL) {
  worldTickTimer.unref();
  broadcastTimer.unref();
}
setInterval(() => database.checkpoint(), 60_000).unref();

function contentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
  }[ext] || "application/octet-stream";
}

function serveStatic(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const requested = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname).replace(/^\/+/, "");
  const filePath = path.join(PUBLIC_DIR, path.normalize(requested));

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    res.writeHead(200, {
      "Content-Type": contentType(filePath),
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' ws: wss:; font-src 'self'; frame-ancestors 'none'",
    });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname === "/api/index" && url.searchParams.get("__route")
    ? url.searchParams.get("__route")
    : url.pathname;
  try {
    if (Date.now() - lastMovementTick >= 80) tickWorld();

    if (req.method === "GET" && pathname === "/api/auth-config") {
      return sendJson(res, 200, { mode: "local", url: SUPABASE_URL, publishableKey: SUPABASE_PUBLISHABLE_KEY });
    }

    if (req.method === "POST" && pathname === "/api/account") {
      await ensureStoreReady({ force: true });
      const body = await readBody(req);
      const authResult = await authenticateLocalAccount(body.username || body.account, body.password, body.create === true);
      emitMetric("asteria.auth", 1, { mode: body.create === true ? "signup" : "signin", outcome: "success" });
      return sendJson(res, 200, authResult);
    }

    if (pathname.startsWith("/api/")) {
      await ensureStoreReady();
      const user = await verifyAccessToken(bearerToken(req));

      if (req.method === "GET" && pathname === "/api/me") {
        return sendJson(res, 200, { user: { id: user.id, email: user.email, username: displayName(user) } });
      }
      if (req.method === "GET" && pathname === "/api/database-summary") {
        await ensureStoreReady({ force: true });
        const characters = savedCharactersList(user.id, { includeTests: true, accountName: displayName(user) })
          .map((character) => ({
            name: character.name,
            className: character.className,
            level: character.level,
            gold: character.gold,
            floor: character.floor,
            achievementsCount: character.achievementsCount,
            historyCount: character.historyCount,
            inventoryCount: character.inventoryCount,
            updatedAt: character.updatedAt,
          }));
        const dbHealth = await database.health();
        return sendJson(res, 200, { ok: true, database: dbHealth, account: displayName(user), characters });
      }
      if (req.method === "GET" && pathname === "/api/leaderboard") {
        await ensureStoreReady();
        const leaderboard = Object.entries(characterStore)
          .filter(([key, ch]) => ch && !isTestCharacter(key, ch))
          .map(([, ch]) => ({
            name: ch.name || "Viajante",
            className: ch.className || "Guardião",
            level: Number(ch.level || 1),
            xp: Number(ch.xp || 0),
            gold: Number(ch.gold || 0),
            floor: Number(ch.floor || 1),
            taskPoints: Number(ch.huntingTasks?.taskPoints || 0),
            bossKills: Number(ch.huntingTasks?.bossKills || 0),
            updatedAt: Number(ch.updatedAt || 0),
          }))
          .sort((a, b) => (b.level - a.level) || (b.xp - a.xp) || (b.gold - a.gold))
          .slice(0, 25)
          .map((entry, idx) => ({ rank: idx + 1, ...entry }));
        return sendJson(res, 200, { ok: true, leaderboard });
      }
      if (req.method === "GET" && pathname === "/api/market") {
        await ensureStoreReady({ force: true });
        const query = url.searchParams.get("q") || "";
        const onlyMine = url.searchParams.get("mine") === "1";
        const listings = listActiveListings(marketStore, {
          query,
          onlyUserId: onlyMine ? user.id : "",
        });
        return sendJson(res, 200, {
          ok: true,
          listings,
          maxListings: MAX_LISTINGS_PER_PLAYER,
          feeRate: 0.05,
        });
      }
      if (req.method === "POST" && pathname === "/api/market/list") {
        await ensureStoreReady({ force: true });
        const body = await readBody(req);
        const player = ownedPlayer(body.id, user.id);
        if (!player) return sendJson(res, 404, { error: "Personagem não está conectado." });
        if (!isInSafeArea(player)) return sendJson(res, 400, { error: "Anuncie itens apenas dentro da área segura da cidade." });
        const currentMine = listActiveListings(marketStore, { onlyUserId: user.id });
        if (currentMine.length >= MAX_LISTINGS_PER_PLAYER) {
          return sendJson(res, 400, { error: `Limite de ${MAX_LISTINGS_PER_PLAYER} anúncios ativos atingido.` });
        }
        const idx = (player.inventory || []).findIndex((entry) => entry && entry.uid === String(body.itemUid || ""));
        if (idx < 0) return sendJson(res, 404, { error: "Item não encontrado na mochila." });
        const item = player.inventory[idx];
        const created = createMarketListing({
          sellerUserId: user.id,
          sellerKey: player.storageKey || characterKey(player.userId, player.name, player.className),
          sellerName: player.name,
          item,
          price: body.price,
        });
        if (!created.ok) return sendJson(res, 400, { error: created.error });
        player.inventory.splice(idx, 1);
        marketStore[created.listing.id] = created.listing;
        if (typeof database.upsertMarketListing === "function") {
          await database.upsertMarketListing(created.listing);
        }
        addHistory(player, "market-list", `Anunciou ${item.name} no Market por ${created.listing.price} ouro.`);
        addChat("Market", `🏪 ${player.name} anunciou ${item.icon || "📦"} ${item.name}${item.refineLevel ? ` +${item.refineLevel}` : ""} por ${created.listing.price}g.`, { channel: "global" });
        persistPlayer(player);
        return sendJson(res, 200, { ok: true, listing: created.listing, player: publicPlayer(player) });
      }
      if (req.method === "POST" && pathname === "/api/market/buy") {
        await ensureStoreReady({ force: true });
        const body = await readBody(req);
        const player = ownedPlayer(body.id, user.id);
        if (!player) return sendJson(res, 404, { error: "Personagem não está conectado." });
        if (!isInSafeArea(player)) return sendJson(res, 400, { error: "Compre no Market apenas dentro da área segura da cidade." });
        const listingId = String(body.listingId || "");
        const listing = marketStore[listingId];
        if (!listing) return sendJson(res, 404, { error: "Este anúncio já foi vendido ou cancelado." });
        if (listing.sellerUserId === user.id) return sendJson(res, 400, { error: "Você não pode comprar o próprio anúncio. Use Cancelar." });
        if (Number(player.gold || 0) < Number(listing.price || 0)) return sendJson(res, 400, { error: "Ouro insuficiente." });
        if ((player.inventory || []).length >= 48) return sendJson(res, 400, { error: "Mochila cheia (48/48). Libere espaço antes de comprar." });
        if (typeof database.deleteMarketListing === "function") {
          const del = await database.deleteMarketListing(listingId);
          if (!del?.deleted) {
            delete marketStore[listingId];
            return sendJson(res, 409, { error: "Outro jogador acabou de comprar este item." });
          }
        }
        delete marketStore[listingId];
        player.gold -= Number(listing.price || 0);
        const boughtItem = { ...listing.item, uid: crypto.randomUUID() };
        player.inventory.push(boughtItem);
        const payout = calculateSellerPayout(listing.price);
        let creditedOnline = false;
        for (const online of players.values()) {
          const onlineKey = online.storageKey || characterKey(online.userId, online.name, online.className);
          if (onlineKey === listing.sellerKey) {
            online.gold = Number(online.gold || 0) + payout;
            addHistory(online, "market-sold", `Vendeu ${listing.item.name} para ${player.name} por ${listing.price}g (recebeu ${payout}g após 5% de taxa).`);
            persistPlayer(online);
            creditedOnline = true;
            break;
          }
        }
        if (!creditedOnline && listing.sellerKey && characterStore[listing.sellerKey]) {
          const savedSeller = characterStore[listing.sellerKey];
          savedSeller.gold = Number(savedSeller.gold || 0) + payout;
          savedSeller.history = Array.isArray(savedSeller.history) ? savedSeller.history : [];
          savedSeller.history.unshift({
            id: crypto.randomUUID(),
            at: Date.now(),
            type: "market-sold",
            text: `Vendeu ${listing.item.name} no Market para ${player.name} (+${payout}g líquidos).`,
          });
          savedSeller.history = savedSeller.history.slice(0, 80);
          savedSeller.updatedAt = Date.now();
          database.upsertCharacter(listing.sellerKey, savedSeller);
        }
        addHistory(player, "market-buy", `Comprou ${boughtItem.name} de ${listing.sellerName} por ${listing.price} ouro.`);
        addChat("Market", `💰 ${player.name} comprou ${boughtItem.icon || "📦"} ${boughtItem.name} de ${listing.sellerName} por ${listing.price}g.`, { channel: "global" });
        persistPlayer(player);
        return sendJson(res, 200, { ok: true, player: publicPlayer(player) });
      }
      if (req.method === "POST" && pathname === "/api/market/cancel") {
        await ensureStoreReady({ force: true });
        const body = await readBody(req);
        const player = ownedPlayer(body.id, user.id);
        if (!player) return sendJson(res, 404, { error: "Personagem não está conectado." });
        if (!isInSafeArea(player)) return sendJson(res, 400, { error: "Cancele anúncios dentro da área segura da cidade." });
        const listingId = String(body.listingId || "");
        const listing = marketStore[listingId];
        if (!listing) return sendJson(res, 404, { error: "Anúncio não encontrado." });
        if (listing.sellerUserId !== user.id) return sendJson(res, 403, { error: "Este anúncio pertence a outro jogador." });
        if ((player.inventory || []).length >= 48) return sendJson(res, 400, { error: "Mochila cheia (48/48). Libere espaço para recolher o item." });
        if (typeof database.deleteMarketListing === "function") {
          const del = await database.deleteMarketListing(listingId);
          if (!del?.deleted) {
            delete marketStore[listingId];
            return sendJson(res, 409, { error: "Anúncio já não está mais disponível." });
          }
        }
        delete marketStore[listingId];
        player.inventory.push({ ...listing.item, uid: crypto.randomUUID() });
        addHistory(player, "market-cancel", `Cancelou o anúncio de ${listing.item.name} no Market.`);
        persistPlayer(player);
        return sendJson(res, 200, { ok: true, player: publicPlayer(player) });
      }
      if (req.method === "GET" && pathname === "/api/characters") {
        await ensureStoreReady({ force: true });
        return sendJson(res, 200, { characters: savedCharactersList(user.id, { includeTests: url.searchParams.get("includeTests") === "1", accountName: displayName(user) }) });
      }
      if (req.method === "POST" && pathname === "/api/delete-character") {
        await ensureStoreReady({ force: true });
        const body = await readBody(req);
        const deleted = deleteSavedCharacter(user.id, body.key, body.name, body.className, displayName(user));
        if (!deleted) return sendJson(res, 404, { ok: false, error: "Personagem não encontrado" });
        addChat("Sistema", `${deleted.name} foi removido da lista de personagens.`);
        return sendJson(res, 200, { ok: true, deleted: { name: deleted.name, className: deleted.className } });
      }
      if (req.method === "POST" && pathname === "/api/join") {
        await ensureStoreReady({ force: true });
        const body = await readBody(req);
        const player = createPlayer(body, user);
        for (const [existingId, existing] of players) {
          if (existing.userId === user.id && existing.name === player.name && existing.className === player.className) players.delete(existingId);
        }
        players.set(player.id, player);
        emitMetric("asteria.join", 1, { className: player.className, outcome: "success" });
        addChat("Sistema", `${player.name} entrou no mundo como ${player.className}.`);
        return sendJson(res, 200, { player: publicPlayer(player), world: WORLD, skills: getClassConfig(player.className).skills });
      }
      if (req.method === "POST" && pathname === "/api/action") {
        const body = await readBody(req);
        const playerId = body.id || url.searchParams.get("id");
        const player = ownedPlayer(playerId, user.id);
        handleCommand(player, body);
        if (body.type === "input" && player.movementIntent) {
          const stepNow = Date.now();
          const lastStep = Number(player.lastActionStepAt || lastMovementTick || stepNow - 55);
          const delta = Math.min(100, Math.max(0, stepNow - lastStep));
          if (delta >= 12) {
            advanceMovement(player, delta, stepNow, WORLD, collidesWithCitadelWall);
            player.lastActionStepAt = stepNow;
          }
        }
        return sendJson(res, 200, { ok: true, state: statePayload(player.id, user.id) });
      }
      if (req.method === "POST" && pathname === "/api/input") {
        const body = await readBody(req);
        const player = ownedPlayer(body.id, user.id);
        handleCommand(player, { ...body, type: body.type || "input" });
        return sendJson(res, 200, { ok: true, player: publicPlayer(player) });
      }
      if (req.method === "POST" && pathname === "/api/chat") {
        const body = await readBody(req);
        const player = ownedPlayer(body.id, user.id);
        handleCommand(player, { type: "chat", text: body.text });
        return sendJson(res, 200, { ok: true });
      }
      if (req.method === "POST" && pathname === "/api/use-item") {
        const body = await readBody(req);
        const player = ownedPlayer(body.id, user.id);
        useItem(player, body.itemUid);
        return sendJson(res, 200, { ok: true, player: publicPlayer(player) });
      }
      if (req.method === "POST" && pathname === "/api/refine-item") {
        const body = await readBody(req);
        const player = ownedPlayer(body.id, user.id);
        refineItem(player, body.dustUid, body.targetUid);
        return sendJson(res, 200, { ok: true, player: publicPlayer(player) });
      }
      if (req.method === "POST" && pathname === "/api/respawn") {
        const body = await readBody(req);
        const player = ownedPlayer(body.id, user.id);
        respawnPlayer(player);
        return sendJson(res, 200, { ok: true, player: publicPlayer(player) });
      }
      if (req.method === "GET" && pathname === "/api/state") {
        const viewerId = url.searchParams.get("id") || "";
        return sendJson(res, 200, statePayload(viewerId, user.id));
      }
      return sendJson(res, 404, { error: "Rota de API não encontrada." });
    }

    return serveStatic(req, res);
  } catch (error) {
    if ((error.statusCode || 500) >= 500) {
      console.error("[Asteria API Error]", pathname, error);
    }
    return sendJson(res, error.statusCode || 500, { error: error.message });
  }
});

function webSocketToken(req) {
  const protocols = String(req.headers["sec-websocket-protocol"] || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  return protocols.find((value) => value !== "asteria") || "";
}

async function acceptWebSocket(req, socket) {
  await ensureStoreReady();
  let user;
  try {
    user = await verifyAccessToken(webSocketToken(req));
  } catch (_) {
    socket.write("HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n");
    socket.destroy();
    return;
  }

  const key = req.headers["sec-websocket-key"];
  if (!key) return socket.destroy();
  const accept = crypto
    .createHash("sha1")
    .update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
    .digest("base64");

  socket.write([
    "HTTP/1.1 101 Switching Protocols",
    "Upgrade: websocket",
    "Connection: Upgrade",
    `Sec-WebSocket-Accept: ${accept}`,
    "Sec-WebSocket-Protocol: asteria",
    "",
    "",
  ].join("\r\n"));

  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  socket.playerId = url.searchParams.get("id");
  socket.userId = user.id;
  const player = players.get(socket.playerId);
  if (!player || player.userId !== user.id) return socket.destroy();
  emitMetric("asteria.ws_connect", 1, { outcome: "success" });
  sockets.add(socket);
  socket.frameBuffer = Buffer.alloc(0);
  sendWs(socket, JSON.stringify(statePayload(socket.playerId, socket.userId)));

  socket.on("data", (buffer) => {
    if (socket.frameBuffer.length + buffer.length > 256 * 1024) {
      socket.destroy();
      return;
    }
    const parsed = parseWsFrames(Buffer.concat([socket.frameBuffer, buffer]), socket);
    socket.frameBuffer = parsed.remainder;
    for (const message of parsed.messages) {
      try {
        const body = JSON.parse(message);
        const currentPlayer = ownedPlayer(socket.playerId || body.id, socket.userId);
        handleCommand(currentPlayer, body);
      } catch (_) {
        // ignora frames inválidos ou comandos sem autorização
      }
    }
  });
  socket.on("close", () => sockets.delete(socket));
  socket.on("error", () => sockets.delete(socket));
}

function parseWsFrames(buffer, socket = null) {
  const messages = [];
  let offset = 0;
  while (offset + 2 <= buffer.length) {
    const opcode = buffer[offset] & 0x0f;
    const second = buffer[offset + 1];
    let length = second & 0x7f;
    let cursor = offset + 2;
    if (length === 126) {
      if (cursor + 2 > buffer.length) break;
      length = buffer.readUInt16BE(cursor);
      cursor += 2;
    } else if (length === 127) {
      if (cursor + 8 > buffer.length) break;
      length = Number(buffer.readBigUInt64BE(cursor));
      cursor += 8;
    }
    const masked = Boolean(second & 0x80);
    const mask = masked ? buffer.subarray(cursor, cursor + 4) : null;
    if (masked) cursor += 4;
    if (cursor + length > buffer.length) break;
    const payload = Buffer.from(buffer.subarray(cursor, cursor + length));
    if (masked) {
      for (let index = 0; index < payload.length; index += 1) payload[index] ^= mask[index % 4];
    }
    if (opcode === 0x1) {
      messages.push(payload.toString("utf8"));
    } else if (opcode === 0x8 && socket && !socket.destroyed) {
      socket.destroy();
    } else if (opcode === 0x9 && socket && !socket.destroyed) {
      sendWsRaw(socket, 0x8a, payload);
    }
    offset = cursor + length;
  }
  return { messages, remainder: buffer.subarray(offset) };
}

function sendWsRaw(socket, opcode, payload) {
  if (!socket || socket.destroyed) return;
  let header;
  if (payload.length < 126) {
    header = Buffer.from([opcode, payload.length]);
  } else if (payload.length < 65536) {
    header = Buffer.alloc(4);
    header[0] = opcode;
    header[1] = 126;
    header.writeUInt16BE(payload.length, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = opcode;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(payload.length), 2);
  }
  socket.write(Buffer.concat([header, payload]));
}

function sendWs(socket, data) {
  sendWsRaw(socket, 0x81, Buffer.from(data));
}

server.on("upgrade", (req, socket) => {
  if (req.headers.upgrade?.toLowerCase() === "websocket") {
    acceptWebSocket(req, socket).catch(() => socket.destroy());
  } else {
    socket.destroy();
  }
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Porta ${PORT} já está em uso. Feche o servidor antigo ou finalize o processo preso antes de iniciar novamente.`);
    process.exitCode = 1;
    return;
  }
  throw error;
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Asteria está online em http://localhost:${server.address().port}`);
  });
}

let shuttingDown = false;
function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`Encerrando Asteria com segurança (${signal})...`);
  for (const player of players.values()) persistPlayer(player);
  for (const socket of sockets) socket.destroy();
  if (IS_VERCEL) {
    database.close();
    return;
  }
  server.close(() => {
    database.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

module.exports = server;
module.exports.default = server;















