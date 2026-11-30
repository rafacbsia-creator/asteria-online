const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const minimapCanvas = document.querySelector("#minimap");
const minimapCtx = minimapCanvas?.getContext("2d");

const loginPanel = document.querySelector("#login-panel");
const characterPanel = document.querySelector("#character-panel");
const accountInput = document.querySelector("#account-input");
const passwordInput = document.querySelector("#password-input");
const loginButton = document.querySelector("#login-button");
const signupButton = document.querySelector("#signup-button");
const loginMessage = document.querySelector("#login-message");
const settingsButton = document.querySelector("#settings-button");
const characterSettingsButton = document.querySelector("#character-settings-button");
const backLoginButton = document.querySelector("#back-login-button");
const refreshCharactersButton = document.querySelector("#refresh-characters-button");
const savedCharacterList = document.querySelector("#saved-character-list");
const settingsPanel = document.querySelector("#settings-panel");
const closeSettingsButton = document.querySelector("#close-settings-button");
const gameMenuButton = document.querySelector("#game-menu-button");
const commandDock = document.querySelector("#command-dock");
const backCharacterButton = document.querySelector("#back-character-button");
const logoutButton = document.querySelector("#logout-button");
const showSafeAreaInput = document.querySelector("#show-safe-area-input");
const showHudInput = document.querySelector("#show-hud-input");
const showChatInput = document.querySelector("#show-chat-input");
const showBarsInput = document.querySelector("#show-bars-input");
const showSkillbarInput = document.querySelector("#show-skillbar-input");
const showSkillsPanelInput = document.querySelector("#show-skills-panel-input");
const skillsPanel = document.querySelector("#skills-panel");
const skillsList = document.querySelector("#skills-list");
const showNamesInput = document.querySelector("#show-names-input");
const nameInput = document.querySelector("#name-input");
const classInput = document.querySelector("#class-input");
const joinButton = document.querySelector("#join-button");
const classCards = document.querySelectorAll(".class-card");
const previewAvatar = document.querySelector(".preview-avatar");
const previewName = document.querySelector("#preview-name");
const previewClass = document.querySelector("#preview-class");
const hud = document.querySelector("#hud");
const rightSidebar = document.querySelector("#right-sidebar");
const bottomConsole = document.querySelector("#bottom-console");
const heroCard = document.querySelector("#hero-card");
const chatPanel = document.querySelector("#chat");
const chatLog = document.querySelector("#chat-log");
const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const chatCounter = document.querySelector("#chat-counter");
const chatChannelTitle = document.querySelector("#chat-channel-title");
const chatTabs = document.querySelector(".console-tabs");
const inventoryPanel = document.querySelector("#inventory");
const inventoryGrid = document.querySelector("#inventory-grid");
const inventorySlotsLabel = document.querySelector("#inventory-slots-label");
const inventoryQuickSellBtn = document.querySelector("#inventory-quick-sell-btn");
const inventoryGold = document.querySelector("#inventory-gold");
const skillbar = document.querySelector("#skillbar");
const deathPanel = document.querySelector("#death-panel");
const respawnButton = document.querySelector("#respawn-button");
const progressPanel = document.querySelector("#progress-panel");
const progressSummary = document.querySelector("#progress-summary");
const achievementList = document.querySelector("#achievement-list");
const historyList = document.querySelector("#history-list");
const questsPanel = document.querySelector("#quests-panel");
const questTabs = document.querySelector("#quest-tabs");
const questIntro = document.querySelector("#quest-intro");
const taskSummary = document.querySelector("#task-summary");
const questList = document.querySelector("#quest-list");
const shopPanel = document.querySelector("#shop-panel");
const shopTitle = document.querySelector("#shop-title");
const shopGold = document.querySelector("#shop-gold");
const shopList = document.querySelector("#shop-list");
const shopTabs = document.querySelector("#shop-panel .shop-tabs");
const templePanel = document.querySelector("#temple-panel");
const templeTitle = document.querySelector("#temple-title");
const templeGold = document.querySelector("#temple-gold");
const templeSummary = document.querySelector("#temple-summary");
const templeList = document.querySelector("#temple-list");
const depotPanel = document.querySelector("#depot-panel");
const depotSlotsLabel = document.querySelector("#depot-slots-label");
const depotStatusEl = document.querySelector("#depot-status");
const depotGrid = document.querySelector("#depot-grid");
const depotBagGrid = document.querySelector("#depot-bag-grid");
const forgePanel = document.querySelector("#forge-panel");
const forgeGold = document.querySelector("#forge-gold");
const forgeMaterials = document.querySelector("#forge-materials");
const forgeStatusEl = document.querySelector("#forge-status");
const forgeList = document.querySelector("#forge-list");
const marketPanel = document.querySelector("#market-panel");
const marketGold = document.querySelector("#market-gold");
const marketTabs = document.querySelector("#market-tabs");
const marketSearchInput = document.querySelector("#market-search-input");
const marketStatusEl = document.querySelector("#market-status");
const marketList = document.querySelector("#market-list");
const refreshMarketButton = document.querySelector("#refresh-market-button");
const partyPanel = document.querySelector("#party-panel");
const partyInviteBanner = document.querySelector("#party-invite-banner");
const partyMembersEl = document.querySelector("#party-members");
const partyNearbyEl = document.querySelector("#party-nearby");
const leaderboardPanel = document.querySelector("#leaderboard-panel");
const leaderboardList = document.querySelector("#leaderboard-list");
const refreshLeaderboardButton = document.querySelector("#refresh-leaderboard-button");
const deathPenaltySummary = document.querySelector("#death-penalty-summary");
const runeAimBanner = document.querySelector("#rune-aim-banner");
const topBars = document.querySelector("#top-bars");
const hpLabel = document.querySelector("#hp-label");
const mpLabel = document.querySelector("#mp-label");
const battlePanel = document.querySelector("#battle-panel");
const battleList = document.querySelector("#battle-list");
const battleCount = document.querySelector("#battle-count");
const corpsePanel = document.querySelector("#corpse-panel");
const corpseTitle = document.querySelector("#corpse-title");
const corpseGold = document.querySelector("#corpse-gold");
const corpseItemsGrid = document.querySelector("#corpse-items-grid");
const lootAllButton = document.querySelector("#loot-all-button");
const closeCorpseButton = document.querySelector("#close-corpse-button");
let activeCorpseId = null;

const statusPill = document.createElement("div");
statusPill.className = "connection-pill hidden";
statusPill.textContent = "Conectando...";
document.querySelector("#game-shell").appendChild(statusPill);

const itemContextMenu = document.createElement("div");
itemContextMenu.id = "item-context-menu";
itemContextMenu.className = "hidden";
itemContextMenu.setAttribute("role", "menu");
document.querySelector("#game-shell").appendChild(itemContextMenu);

const keys = new Set();
let me = null;
let ws = null;
let world = { width: 2400, height: 1600, spawn: { x: 1200, y: 820 } };
let state = { players: [], monsters: [], npcs: [], chat: [], effects: [] };
let lastAttackAt = 0;
let camera = { x: 0, y: 0, initialized: false };
let clickDestination = null;
let selectedSkillKey = "1";
let pendingMouseSkill = null;
let inventoryOpen = false;
let progressOpen = false;
let questsOpen = false;
let shopOpen = false;
let activeShopNpcId = "";
let activeShopTab = "buy";
let templeOpen = false;
let depotOpen = false;
let forgeOpen = false;
let marketOpen = false;
let partyOpen = false;
let activeMarketTab = "browse";
let marketListingsCache = [];
let leaderboardOpen = false;
let activeTempleNpcId = "";
let activeRuneAim = null;
let pendingRuneCast = null;
const mouseWorldState = { x: 1200, y: 820, inside: false };

const RUNE_HOTBAR_SLOTS = [
  { key: "4", runeId: "rune-uh", runeType: "uh", name: "UH", fullName: "Runa de Cura Suprema", icon: "💙", range: 210 },
  { key: "5", runeId: "rune-gfb", runeType: "gfb", name: "GFB", fullName: "Runa Grande Bola de Fogo", icon: "☄️", range: 230, radius: 105 },
  { key: "6", runeId: "rune-sd", runeType: "sd", name: "SD", fullName: "Runa da Morte Súbita", icon: "💀", range: 240 },
  { key: "7", runeId: "rune-mwall", runeType: "mwall", name: "MWall", fullName: "Runa de Muralha Mágica", icon: "🧱", range: 220 },
];
let lastInventorySignature = "";
let refiningDustUid = null;
let ccAtivo = false;
let ccTargetId = null;
let combatTargetId = null;
let botActive = false;
let botStatus = "Inativo";
let lastBotActionAt = 0;
let reconnectTimer = null;
let reconnectAttempts = 0;
let lastStateAt = Date.now();
let missingPlayerStates = 0;
let playerRecoveryPromise = null;
let activeChatChannel = "all";
let transportMode = "ws";
let httpPollTimer = null;
let httpPollInFlight = false;
let httpInputInFlight = false;
let queuedHttpInput = null;
let httpActionInFlight = false;
const httpActionQueue = [];
let lastAppliedServerNow = 0;
let lastSentDx = 0;
let lastSentDy = 0;
let lastInputSentAt = 0;
let lastCombatChaseSentAt = 0;
let combatWasChasing = false;
const pendingMessages = [];
const settings = { showSafeArea: true, showHud: true, showChat: true, showBars: true, showSkillbar: true, showSkillsPanel: false, showNames: true, showBattleList: true };
function isAuthScreenOpen() {
  return !loginPanel.classList.contains("hidden") || !characterPanel.classList.contains("hidden");
}

function enterGameMode() {
  loginPanel.classList.add("hidden");
  characterPanel.classList.add("hidden");
  settingsPanel.classList.add("hidden");
  document.body.classList.add("game-active");
  document.body.classList.remove("auth-active");
  requestAnimationFrame(() => {
    resize(true);
    drawWorld();
  });
}

function enterAuthMode() {
  document.body.classList.add("auth-active");
  document.body.classList.remove("game-active");
}

function closeFloatingGamePanels() {
  inventoryOpen = false;
  progressOpen = false;
  questsOpen = false;
  shopOpen = false;
  activeShopNpcId = "";
  templeOpen = false;
  activeTempleNpcId = "";
  depotOpen = false;
  forgeOpen = false;
  marketOpen = false;
  partyOpen = false;
  leaderboardOpen = false;
  activeRuneAim = null;
  pendingRuneCast = null;
  canvas.classList.remove("rune-crosshair");
  runeAimBanner?.classList.add("hidden");
  lastInventorySignature = "";
  settings.showSkillsPanel = false;
  inventoryPanel.classList.add("hidden");
  progressPanel.classList.add("hidden");
  questsPanel.classList.add("hidden");
  shopPanel.classList.add("hidden");
  templePanel?.classList.add("hidden");
  depotPanel?.classList.add("hidden");
  forgePanel?.classList.add("hidden");
  marketPanel?.classList.add("hidden");
  partyPanel?.classList.add("hidden");
  leaderboardPanel?.classList.add("hidden");
  skillsPanel.classList.add("hidden");
  deathPanel.classList.add("hidden");
  rightSidebar.classList.add("hidden");
  bottomConsole.classList.add("hidden");
  topBars.classList.add("hidden");
  skillbar.classList.add("hidden");
  gameMenuButton.classList.add("hidden");
  commandDock.classList.add("hidden");
}

const classStyles = {
  Guardião: { color: "#ffd36f", accent: "#fff0b0", icon: "🛡️", shape: "shield" },
  Arcanista: { color: "#b58cff", accent: "#7de7ff", icon: "🔮", shape: "robe" },
  Patrulheiro: { color: "#7ee58c", accent: "#d7ff9b", icon: "🏹", shape: "hood" },
  Clérigo: { color: "#fff7c2", accent: "#8fffe0", icon: "✨", shape: "halo" },
};

const campDecor = [
  { type: "temple", x: 1180, y: 715, size: 1, city: true },
  { type: "market", x: 875, y: 835, size: 1, city: true },
  { type: "forge", x: 1485, y: 845, size: 1, city: true },
  { type: "gatehouse", x: 1180, y: 1090, size: 1, city: true },
  { type: "wagon", x: 825, y: 960, size: 0.72, city: true },
  { type: "crate", x: 980, y: 930, size: 0.7, city: true },
  { type: "barrel", x: 950, y: 960, size: 0.72, city: true },
  { type: "campfire", x: 1375, y: 970, size: 0.68, city: true },
  { type: "crate", x: 1515, y: 965, size: 0.7, city: true },
  { type: "sign", x: 1300, y: 1035, size: 0.72, city: true },
];

function activeSettlement() {
  return world.floors?.find((floor) => Number(floor.id) === Number(me?.floor || 1))?.settlement || world.citadel;
}

function activeSettlementDecor() {
  const city = activeSettlement();
  if (!city) return [];
  return campDecor.map((item) => ({ ...item, x: city.x + (item.x - 1180), y: city.y + (item.y - 840), theme: city.theme }));
}

const groundPebbles = Array.from({ length: 360 }, (_, index) => {
  const a = Math.sin(index * 321.7 + 1.3) * 10000;
  const b = Math.sin(index * 654.3 + 2.7) * 10000;
  return {
    x: 60 + (a - Math.floor(a)) * 4680,
    y: 60 + (b - Math.floor(b)) * 3080,
    r: 2 + (index % 3),
    color: index % 4 === 0 ? "rgba(255,225,160,0.09)" : "rgba(0,0,0,0.08)",
  };
});

// Distribuição orgânica em grade com jitter cobrindo todo o mapa 4800x3200
const decor = (() => {
  const items = [];
  const cols = 16;
  const rows = 12;
  const cellW = 4560 / cols;
  const cellH = 2960 / rows;
  let idx = 0;
  for (let gx = 0; gx < cols; gx += 1) {
    for (let gy = 0; gy < rows; gy += 1) {
      const s1 = Math.sin((idx + 1) * 999.13) * 10000;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin((idx + 1) * 733.71) * 10000;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin((idx + 1) * 419.37) * 10000;
      const r3 = s3 - Math.floor(s3);
      items.push({
        x: Math.round(120 + gx * cellW + (0.15 + r1 * 0.7) * cellW),
        y: Math.round(120 + gy * cellH + (0.15 + r2 * 0.7) * cellH),
        type: idx % 13 === 0 ? "crystal" : idx % 5 === 0 ? "stone" : "tree",
        size: 0.82 + r3 * 0.42,
      });
      idx += 1;
    }
  }
  return items;
})();

function resize(force = false) {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = Math.floor(rect.width * ratio);
  const height = Math.floor(rect.height * ratio);
  if (!force && (width < 2 || height < 2)) return;
  const fallbackWidth = Math.floor(Math.max(320, window.innerWidth - 250) * ratio);
  const fallbackHeight = Math.floor(Math.max(240, window.innerHeight - 226) * ratio);
  canvas.width = width >= 2 ? width : fallbackWidth;
  canvas.height = height >= 2 ? height : fallbackHeight;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

window.addEventListener("resize", resize);
resize();

const SESSION_STORAGE_KEY = "asteria.local.session";
let supabaseConfig = null;
let authSession = null;
let refreshPromise = null;

function saveSession(session) {
  authSession = session || null;
  if (authSession && !authSession.expires_at) {
    authSession.expires_at = Math.floor(Date.now() / 1000) + Number(authSession.expires_in || 3600);
  }
  if (authSession) localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(authSession));
  else localStorage.removeItem(SESSION_STORAGE_KEY);
}

async function loadSupabaseConfig() {
  if (supabaseConfig) return supabaseConfig;
  const response = await fetch("/api/auth-config", { cache: "no-store" });
  if (!response.ok) throw new Error("Configuração do Supabase indisponível.");
  supabaseConfig = await response.json();
  return supabaseConfig;
}

async function supabaseAuthRequest(path, body, accessToken) {
  const config = await loadSupabaseConfig();
  const response = await fetch(`${config.url}/auth/v1/${path}`, {
    method: "POST",
    headers: {
      apikey: config.publishableKey,
      Authorization: `Bearer ${accessToken || config.publishableKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body || {}),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.msg || payload.message || payload.error_description || "Falha na autenticação.");
  return payload;
}

async function refreshSession() {
  if (!authSession?.refresh_token) throw new Error("Faça login para continuar.");
  if (!refreshPromise) {
    refreshPromise = supabaseAuthRequest("token?grant_type=refresh_token", { refresh_token: authSession.refresh_token })
      .then((session) => {
        saveSession(session);
        return session;
      })
      .catch((error) => {
        saveSession(null);
        throw error;
      })
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

async function accessToken(forceRefresh = false) {
  if (!authSession) throw new Error("Faça login para continuar.");
  const expiresSoon = Number(authSession.expires_at || 0) * 1000 < Date.now() + 60_000;
  if (forceRefresh || expiresSoon) await refreshSession();
  return authSession.access_token;
}

async function api(path, options = {}, retry = true) {
  const token = await accessToken();
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  });
  if (response.status === 401 && retry && authSession?.refresh_token) {
    await accessToken(true);
    return api(path, options, false);
  }
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}

async function signOut() {
  saveSession(null);
}

async function restoreSession() {
  try {
    const stored = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!stored) {
      enterAuthMode();
      loginPanel.classList.remove("hidden");
      characterPanel.classList.add("hidden");
      return;
    }
    const parsed = JSON.parse(stored);
    if (parsed?.user?.username || parsed?.username) {
      accountInput.value = parsed.user?.username || parsed.username;
    }
    // Exige autenticação explícita na tela de login a cada novo acesso
    saveSession(null);
    enterAuthMode();
    loginPanel.classList.remove("hidden");
    characterPanel.classList.add("hidden");
  } catch (_) {
    saveSession(null);
    enterAuthMode();
    loginPanel.classList.remove("hidden");
    characterPanel.classList.add("hidden");
  }
}

function friendlyError(error) {
  try {
    const parsed = JSON.parse(error.message);
    return parsed.error || error.message;
  } catch (_) {
    return error.message || "Não foi possível validar a conta.";
  }
}

const CLASS_PREVIEW_INFO = {
  Guardião: {
    summary: "Guardião · Vanguarda de escudo, vida elevada e impacto em área",
    skills: ["⚔️ Golpe Solar", "🛡️ Bastião", "💥 Provocar"],
  },
  Arcanista: {
    summary: "Arcanista · Magia rúnica à distância, explosão em área e pulso vital",
    skills: ["✨ Faísca Arcana", "🔮 Nova Rúnica", "🌀 Pulso Vital"],
  },
  Patrulheiro: {
    summary: "Patrulheiro · Disparos velozes, saraivada de flechas e esquiva tática",
    skills: ["🏹 Flecha Precisa", "☄️ Saraivada", "💨 Rolamento"],
  },
  Clérigo: {
    summary: "Clérigo · Luz sagrada, cura restauradora e proteção divina",
    skills: ["🌟 Castigo Solar", "☀️ Luz da Aurora", "➕ Prece Curativa"],
  },
};
let cachedSavedCharacters = [];

function updateCharacterPreview() {
  const chosenClass = classInput.value || "Guardião";
  const heroName = (nameInput.value || "").trim() || "Novo Herói";
  const info = CLASS_PREVIEW_INFO[chosenClass] || CLASS_PREVIEW_INFO.Guardião;
  previewAvatar.textContent = "";
  previewAvatar.dataset.class = chosenClass;
  previewAvatar.classList.add("atlas-avatar");
  previewName.textContent = heroName;
  previewClass.textContent = info.summary;

  const previewSkillsEl = document.querySelector("#preview-skills");
  if (previewSkillsEl) {
    previewSkillsEl.innerHTML = info.skills.map((skill) => `<span>${skill}</span>`).join("");
  }

  const matched = cachedSavedCharacters.find(
    (c) => String(c.name || "").toLowerCase() === heroName.toLowerCase() && c.className === chosenClass
  );
  const badgeEl = document.querySelector("#preview-mode-badge");
  if (badgeEl) {
    if (matched) {
      badgeEl.textContent = `Salvo · Nv. ${matched.level || 1}`;
      badgeEl.classList.add("is-saved");
    } else {
      badgeEl.textContent = "Novo Herói";
      badgeEl.classList.remove("is-saved");
    }
  }

  if (savedCharacterList) {
    savedCharacterList.querySelectorAll(".saved-character-card").forEach((card) => {
      const isSelected = Boolean(
        matched &&
        String(card.dataset.name || "").toLowerCase() === heroName.toLowerCase() &&
        card.dataset.class === chosenClass
      );
      card.classList.toggle("selected", isSelected);
    });
  }

  if (joinButton) {
    joinButton.textContent = matched
      ? `Entrar no mundo com ${matched.name} (${matched.className} · Nv. ${matched.level || 1})`
      : `Criar e entrar no mundo · ${heroName} (${chosenClass})`;
  }
}

function classIcon(className) {
  return (classStyles[className] || classStyles.Guardião).icon;
}

async function loadSavedCharacters() {
  const account = encodeURIComponent(accountInput.value.trim() || "");
  savedCharacterList.innerHTML = `<div class="empty-state">Carregando personagens...</div>`;
  const countBadge = document.querySelector("#saved-characters-count");
  try {
    const payload = await api(`/api/characters?account=${account}`);
    const characters = payload.characters || [];
    cachedSavedCharacters = characters;
    if (countBadge) countBadge.textContent = String(characters.length);
    if (!characters.length) {
      savedCharacterList.innerHTML = `<div class="empty-state">Nenhum personagem salvo nesta conta ainda. Escolha o nome e a classe abaixo para criar seu primeiro herói!</div>`;
      nameInput.value = (accountInput.value || "").trim().slice(0, 18);
      classInput.value = "Guardião";
      classCards.forEach((item) => item.classList.toggle("selected", item.dataset.class === "Guardião"));
      updateCharacterPreview();
      return;
    }
    savedCharacterList.innerHTML = characters.map((character) => {
      const last = character.lastHistory?.[0]?.text || "Pronto para continuar a jornada em Asteria.";
      const defenseValue = character.defense ?? (character.proficiencies?.defense?.level || 1);
      return `
        <article class="saved-character-card" data-key="${escapeHtml(character.key)}" data-name="${escapeHtml(character.name)}" data-class="${escapeHtml(character.className)}">
          <button class="saved-character-select" type="button" aria-label="Selecionar ${escapeHtml(character.name)}">
            <span class="saved-character-avatar atlas-avatar" data-class="${escapeHtml(character.className)}"></span>
            <span class="saved-character-main">
              <strong>${escapeHtml(character.name)} <em class="saved-class-pill">${classIcon(character.className)} ${escapeHtml(character.className)}</em></strong>
              <span>Nível ${character.level} · 🛡️ Defesa ${defenseValue} · 🪙 ${character.gold} ouro · 🏆 ${character.achievementsCount} conquistas</span>
              <span class="saved-character-history">${escapeHtml(last)}</span>
            </span>
            <span class="saved-character-meta">⚔️ ${character.stats?.kills || 0} abates<br>🎒 ${character.inventoryCount || 0} itens</span>
          </button>
          <div class="saved-character-actions">
            <button class="play-character-button" type="button" title="Entrar diretamente com este personagem">▶ Jogar</button>
            <button class="delete-character-button" type="button" title="Excluir personagem">Excluir</button>
          </div>
        </article>`;
    }).join("");

    const currentName = (nameInput.value || "").trim().toLowerCase();
    const hasExactMatch = characters.some(
      (c) => String(c.name || "").toLowerCase() === currentName && c.className === classInput.value
    );
    if (!hasExactMatch && characters[0]) {
      nameInput.value = characters[0].name;
      classInput.value = characters[0].className;
      classCards.forEach((item) => item.classList.toggle("selected", item.dataset.class === classInput.value));
    }
    updateCharacterPreview();
  } catch (error) {
    cachedSavedCharacters = [];
    if (countBadge) countBadge.textContent = "0";
    savedCharacterList.innerHTML = `<div class="empty-state">Não foi possível carregar personagens salvos.</div>`;
    updateCharacterPreview();
  }
}

async function showCharacterSelect(mode = "signin") {
  const username = accountInput.value.trim();
  const password = passwordInput.value;
  loginMessage.textContent = "";
  loginMessage.classList.remove("error", "success");
  if (username.length < 3) {
    loginMessage.textContent = "Digite uma conta com pelo menos 3 caracteres.";
    loginMessage.classList.add("error");
    accountInput.focus();
    return;
  }
  if (!password || password.length < 6) {
    loginMessage.textContent = "A senha precisa ter pelo menos 6 caracteres.";
    loginMessage.classList.add("error");
    passwordInput.focus();
    return;
  }

  loginButton.disabled = true;
  signupButton.disabled = true;
  loginButton.textContent = mode === "signup" ? "Criando conta..." : "Entrando...";
  try {
    const response = await fetch("/api/account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, create: mode === "signup" }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "Falha na autenticação local.");
    const session = payload.session || (payload.access_token ? payload : null);
    saveSession(session);
    const displayUsername = payload.user?.user_metadata?.username || username;
    accountInput.value = displayUsername;
    nameInput.value = displayUsername.slice(0, 18);
    passwordInput.value = "";
    loginMessage.textContent = mode === "signup" ? "Conta criada e autenticada." : "Login realizado com segurança.";
    loginMessage.classList.add("success");
    updateCharacterPreview();
    enterAuthMode();
    loginPanel.classList.add("hidden");
    characterPanel.classList.remove("hidden");
    await loadSavedCharacters();
  } catch (error) {
    loginMessage.textContent = friendlyError(error);
    loginMessage.classList.add("error");
  } finally {
    loginButton.disabled = false;
    signupButton.disabled = false;
    loginButton.textContent = "Entrar";
  }
}

loginButton.addEventListener("click", () => showCharacterSelect("signin"));
signupButton.addEventListener("click", () => showCharacterSelect("signup"));
passwordInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") showCharacterSelect("signin");
});
accountInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") passwordInput.focus();
});
backLoginButton.addEventListener("click", async () => {
  await signOut();
  closeFloatingGamePanels();
  enterAuthMode();
  characterPanel.classList.add("hidden");
  loginPanel.classList.remove("hidden");
});

refreshCharactersButton.addEventListener("click", loadSavedCharacters);
savedCharacterList.addEventListener("click", async (event) => {
  const card = event.target.closest(".saved-character-card");
  if (!card) return;

  if (event.target.closest(".delete-character-button")) {
    const ok = confirm(`Excluir ${card.dataset.name} (${card.dataset.class})? Essa ação não pode ser desfeita.`);
    if (!ok) return;
    await api("/api/delete-character", {
      method: "POST",
      body: JSON.stringify({ key: card.dataset.key, name: card.dataset.name, className: card.dataset.class }),
    });
    await loadSavedCharacters();
    return;
  }

  nameInput.value = card.dataset.name;
  classInput.value = card.dataset.class;
  classCards.forEach((item) => item.classList.toggle("selected", item.dataset.class === classInput.value));
  updateCharacterPreview();

  if (event.target.closest(".play-character-button")) {
    joinButton.click();
  }
});

savedCharacterList.addEventListener("dblclick", (event) => {
  const card = event.target.closest(".saved-character-card");
  if (!card || event.target.closest(".delete-character-button")) return;
  nameInput.value = card.dataset.name;
  classInput.value = card.dataset.class;
  classCards.forEach((item) => item.classList.toggle("selected", item.dataset.class === classInput.value));
  updateCharacterPreview();
  joinButton.click();
});

if (settingsButton) settingsButton.addEventListener("click", () => settingsPanel.classList.remove("hidden"));
if (characterSettingsButton) characterSettingsButton.addEventListener("click", () => settingsPanel.classList.remove("hidden"));
if (gameMenuButton) gameMenuButton.addEventListener("click", () => settingsPanel.classList.remove("hidden"));
if (closeSettingsButton) closeSettingsButton.addEventListener("click", () => settingsPanel.classList.add("hidden"));
function disconnectFromWorld() {
  me = null;
  clearTimeout(reconnectTimer);
  reconnectTimer = null;
  if (httpPollTimer) {
    clearInterval(httpPollTimer);
    httpPollTimer = null;
  }
  httpPollInFlight = false;
  httpInputInFlight = false;
  queuedHttpInput = null;
  httpActionInFlight = false;
  httpActionQueue.length = 0;
  lastAppliedServerNow = 0;
  pendingMessages.length = 0;
  lastSentDx = 0;
  lastSentDy = 0;
  if (ws) {
    try { ws.close(1000, "leaving"); } catch (_) {}
  }
  ws = null;
}

function hideWorldUi() {
  settingsPanel.classList.add("hidden");
  statusPill.classList.add("hidden");
  closeFloatingGamePanels();
}

async function returnToCharacterSelect() {
  disconnectFromWorld();
  hideWorldUi();
  enterAuthMode();
  loginPanel.classList.add("hidden");
  characterPanel.classList.remove("hidden");
  await loadSavedCharacters();
}

async function returnToLogin() {
  disconnectFromWorld();
  hideWorldUi();
  await signOut();
  enterAuthMode();
  characterPanel.classList.add("hidden");
  loginPanel.classList.remove("hidden");
}

backCharacterButton.addEventListener("click", returnToCharacterSelect);
logoutButton.addEventListener("click", returnToLogin);

function applyWindowVisibility() {
  gameMenuButton.classList.toggle("hidden", !me);
  commandDock.classList.toggle("hidden", !me);
  if (me) {
    rightSidebar.classList.toggle("hidden", !settings.showHud);
    bottomConsole.classList.toggle("hidden", !settings.showChat);
    topBars.classList.toggle("hidden", !settings.showBars);
    skillbar.classList.toggle("hidden", !settings.showSkillbar);
    skillsPanel.classList.toggle("hidden", !settings.showSkillsPanel);
    battlePanel?.classList.toggle("hidden", !settings.showBattleList || !settings.showHud);
  }
  showHudInput.checked = settings.showHud;
  showChatInput.checked = settings.showChat;
  showBarsInput.checked = settings.showBars;
  showSkillbarInput.checked = settings.showSkillbar;
  showNamesInput.checked = settings.showNames;
  showSkillsPanelInput.checked = settings.showSkillsPanel;
  showSafeAreaInput.checked = settings.showSafeArea;
  syncCommandDock();
}

function syncCommandDock() {
  if (!commandDock) return;
  commandDock.querySelector('[data-command="inventory"]')?.classList.toggle("active", inventoryOpen);
  commandDock.querySelector('[data-command="progress"]')?.classList.toggle("active", progressOpen);
  commandDock.querySelector('[data-command="quests"]')?.classList.toggle("active", questsOpen);
  commandDock.querySelector('[data-command="shop"]')?.classList.toggle("active", shopOpen);
  commandDock.querySelector('[data-command="temple"]')?.classList.toggle("active", templeOpen);
  commandDock.querySelector('[data-command="depot"]')?.classList.toggle("active", depotOpen);
  commandDock.querySelector('[data-command="forge"]')?.classList.toggle("active", forgeOpen);
  commandDock.querySelector('[data-command="market"]')?.classList.toggle("active", marketOpen);
  commandDock.querySelector('[data-command="party"]')?.classList.toggle("active", partyOpen);
  commandDock.querySelector('[data-command="leaderboard"]')?.classList.toggle("active", leaderboardOpen);
  commandDock.querySelector('[data-command="skills"]')?.classList.toggle("active", settings.showSkillsPanel);
  commandDock.querySelector('[data-command="battle"]')?.classList.toggle("active", settings.showBattleList);
  commandDock.querySelector('[data-command="bot"]')?.classList.toggle("active", botActive);
  commandDock.querySelector('[data-command="hud"]')?.classList.toggle("active", settings.showHud);
}

function toggleBattlePanel() {
  settings.showBattleList = !settings.showBattleList;
  applyWindowVisibility();
  if (settings.showBattleList) renderBattleList();
}

function toggleInventoryPanel() {
  inventoryOpen = !inventoryOpen;
  inventoryPanel.classList.toggle("hidden", !inventoryOpen);
  if (inventoryOpen) renderInventory(true);
  syncCommandDock();
}

function toggleProgressPanel() {
  progressOpen = !progressOpen;
  progressPanel.classList.toggle("hidden", !progressOpen);
  if (progressOpen) renderProgress();
  syncCommandDock();
}

function toggleQuestsPanel() {
  questsOpen = !questsOpen;
  questsPanel.classList.toggle("hidden", !questsOpen);
  if (questsOpen) renderQuests();
  syncCommandDock();
}

function nearestShopNpc(range = 280) {
  if (!me) return null;
  return (state.npcs || [])
    .filter((npc) => npc.shop && Number(npc.floor || 1) === Number(me.floor || 1))
    .map((npc) => ({ npc, distance: Math.hypot(npc.x - me.x, npc.y - me.y) }))
    .filter((entry) => entry.distance <= range)
    .sort((a, b) => a.distance - b.distance)[0]?.npc || null;
}

function shopNpcAtPoint(point, radius = 58) {
  if (!me) return null;
  return (state.npcs || [])
    .filter((npc) => npc.shop && Number(npc.floor || 1) === Number(me.floor || 1))
    .map((npc) => ({ npc, distance: Math.hypot(npc.x - point.x, npc.y - point.y) }))
    .filter((entry) => entry.distance <= radius)
    .sort((a, b) => a.distance - b.distance)[0]?.npc || null;
}

function openShopPanel(npc = nearestShopNpc(280)) {
  if (!npc) {
    activeShopNpcId = "";
    shopOpen = true;
    shopPanel.classList.remove("hidden");
    renderShop();
    syncCommandDock();
    return;
  }
  activeShopNpcId = npc.id;
  shopOpen = true;
  shopPanel.classList.remove("hidden");
  renderShop();
  syncCommandDock();
}

function toggleShopPanel() {
  if (shopOpen) {
    shopOpen = false;
    activeShopNpcId = "";
    shopPanel.classList.add("hidden");
    syncCommandDock();
    return;
  }
  openShopPanel();
}

function nearestTempleNpc(range = 280) {
  if (!me) return null;
  return (state.npcs || [])
    .filter((npc) => npc.temple && Number(npc.floor || 1) === Number(me.floor || 1))
    .map((npc) => ({ npc, distance: Math.hypot(npc.x - me.x, npc.y - me.y) }))
    .filter((entry) => entry.distance <= range)
    .sort((a, b) => a.distance - b.distance)[0]?.npc || null;
}

function templeNpcAtPoint(point, radius = 58) {
  if (!me) return null;
  return (state.npcs || [])
    .filter((npc) => npc.temple && Number(npc.floor || 1) === Number(me.floor || 1))
    .map((npc) => ({ npc, distance: Math.hypot(npc.x - point.x, npc.y - point.y) }))
    .filter((entry) => entry.distance <= radius)
    .sort((a, b) => a.distance - b.distance)[0]?.npc || null;
}

function openTemplePanel(npc = nearestTempleNpc(280)) {
  if (!templePanel) return;
  activeTempleNpcId = npc?.id || "";
  templeOpen = true;
  templePanel.classList.remove("hidden");
  renderTemple();
  syncCommandDock();
}

function toggleTemplePanel() {
  if (!templePanel) return;
  if (templeOpen) {
    templeOpen = false;
    activeTempleNpcId = "";
    templePanel.classList.add("hidden");
    syncCommandDock();
    return;
  }
  openTemplePanel();
}

function toggleDepotPanel() {
  if (!depotPanel) return;
  depotOpen = !depotOpen;
  depotPanel.classList.toggle("hidden", !depotOpen);
  if (depotOpen) {
    lastDepotSignature = "";
    renderDepot(true);
  }
  syncCommandDock();
}

function toggleForgePanel() {
  if (!forgePanel) return;
  forgeOpen = !forgeOpen;
  forgePanel.classList.toggle("hidden", !forgeOpen);
  if (forgeOpen) {
    lastForgeSignature = "";
    renderForge(true);
  }
  syncCommandDock();
}

async function loadMarket() {
  if (!marketList) return;
  if (activeMarketTab === "browse") {
    marketList.innerHTML = `<div class="shop-empty">Carregando anúncios do Market...</div>`;
  }
  try {
    const q = encodeURIComponent(marketSearchInput?.value?.trim() || "");
    const response = await fetch(`/api/market${q ? `?q=${q}` : ""}`, { credentials: "same-origin" });
    const data = await response.json();
    if (!response.ok || !data?.ok) {
      if (activeMarketTab === "browse") {
        marketList.innerHTML = `<div class="shop-empty">Não foi possível carregar o Market agora.</div>`;
      }
      return;
    }
    marketListingsCache = Array.isArray(data.listings) ? data.listings : [];
    renderMarket();
  } catch {
    if (activeMarketTab === "browse") {
      marketList.innerHTML = `<div class="shop-empty">Falha de conexão ao buscar anúncios.</div>`;
    }
  }
}

function toggleMarketPanel() {
  if (!marketPanel) return;
  marketOpen = !marketOpen;
  marketPanel.classList.toggle("hidden", !marketOpen);
  if (marketOpen) {
    renderMarket();
    loadMarket();
  }
  syncCommandDock();
}

function togglePartyPanel() {
  if (!partyPanel) return;
  partyOpen = !partyOpen;
  partyPanel.classList.toggle("hidden", !partyOpen);
  if (partyOpen) {
    renderParty();
  }
  syncCommandDock();
}

async function loadLeaderboard() {
  if (!leaderboardList) return;
  leaderboardList.innerHTML = `<div class="shop-empty">Carregando ranking online...</div>`;
  try {
    const response = await fetch("/api/leaderboard", { credentials: "same-origin" });
    const data = await response.json();
    if (!response.ok || !data?.ok) {
      leaderboardList.innerHTML = `<div class="shop-empty">Não foi possível carregar o ranking agora.</div>`;
      return;
    }
    const rows = Array.isArray(data.leaderboard) ? data.leaderboard : [];
    if (!rows.length) {
      leaderboardList.innerHTML = `<div class="shop-empty">Nenhum herói registrado ainda.</div>`;
      return;
    }
    leaderboardList.innerHTML = rows.map((entry) => {
      const medal = entry.rank === 1 ? "🥇" : entry.rank === 2 ? "🥈" : entry.rank === 3 ? "🥉" : `#${entry.rank}`;
      const isMe = me && entry.name === me.name;
      return `
        <div class="leaderboard-row${isMe ? " is-self" : ""}">
          <span class="leaderboard-rank">${medal}</span>
          <div class="leaderboard-hero">
            <strong>${escapeHtml(entry.name)}</strong>
            <small>${escapeHtml(entry.className)} · Andar ${Number(entry.floor || 1)}</small>
          </div>
          <div class="leaderboard-stats">
            <strong>Nv. ${Number(entry.level || 1)}</strong>
            <small>${Number(entry.gold || 0)}g${Number(entry.taskPoints || 0) > 0 ? ` · ${Number(entry.taskPoints)} pts` : ""}</small>
          </div>
        </div>
      `;
    }).join("");
  } catch {
    leaderboardList.innerHTML = `<div class="shop-empty">Falha de conexão ao buscar ranking.</div>`;
  }
}

function toggleLeaderboardPanel() {
  if (!leaderboardPanel) return;
  leaderboardOpen = !leaderboardOpen;
  leaderboardPanel.classList.toggle("hidden", !leaderboardOpen);
  if (leaderboardOpen) {
    loadLeaderboard();
  }
  syncCommandDock();
}

function cancelRuneAim() {
  if (!activeRuneAim && !pendingRuneCast) return;
  activeRuneAim = null;
  pendingRuneCast = null;
  canvas.classList.remove("rune-crosshair");
  runeAimBanner?.classList.add("hidden");
  renderSkillbar();
}

function inventoryRuneCount(runeId) {
  return (me?.inventory || [])
    .filter((entry) => entry.id === runeId)
    .reduce((sum, entry) => sum + Number(entry.qty || 1), 0);
}

function startRuneAim(runeId, itemUid = null) {
  if (!me || me.dead) return false;
  const meta = RUNE_HOTBAR_SLOTS.find((slot) => slot.runeId === runeId);
  if (!meta) return false;
  const count = inventoryRuneCount(runeId);
  if (count <= 0) {
    addChat("Magia", `Você não possui ${meta.fullName} na mochila. Compre no mercador ou grave em uma Runa em Branco!`, { channel: "system" });
    return false;
  }
  activeRuneAim = { ...meta, itemUid };
  canvas.classList.add("rune-crosshair");
  if (runeAimBanner) {
    const modeHint = meta.runeType === "uh"
      ? "Clique em você ou aliado (ou aperte 4 novamente para se curar)"
      : meta.runeType === "sd"
        ? "Clique no alvo para disparar SD (ou aperte 6 novamente no alvo focado)"
        : meta.runeType === "gfb"
          ? "Clique no chão para explodir GFB em área"
          : "Clique em um espaço livre para erguer a Muralha Mágica (20s)";
    runeAimBanner.textContent = `🎯 ${meta.icon} ${meta.fullName} (x${count}) · ${modeHint} · Botão dir. / Esc cancela`;
    runeAimBanner.classList.remove("hidden");
  }
  renderSkillbar();
  return true;
}

function toggleSkillsPanel() {
  settings.showSkillsPanel = !settings.showSkillsPanel;
  applyWindowVisibility();
  if (settings.showSkillsPanel) renderSkillsPanel();
}

function closeTopGamePanel() {
  if (activeRuneAim) { cancelRuneAim(); return; }
  if (!itemContextMenu.classList.contains("hidden")) { closeItemContextMenu(); return; }
  if (!settingsPanel.classList.contains("hidden")) return settingsPanel.classList.add("hidden");
  if (!corpsePanel.classList.contains("hidden")) { closeCorpsePanel(); return; }
  if (templePanel && !templePanel.classList.contains("hidden")) { templeOpen = false; activeTempleNpcId = ""; templePanel.classList.add("hidden"); syncCommandDock(); return; }
  if (depotPanel && !depotPanel.classList.contains("hidden")) { depotOpen = false; depotPanel.classList.add("hidden"); syncCommandDock(); return; }
  if (forgePanel && !forgePanel.classList.contains("hidden")) { forgeOpen = false; forgePanel.classList.add("hidden"); syncCommandDock(); return; }
  if (marketPanel && !marketPanel.classList.contains("hidden")) { marketOpen = false; marketPanel.classList.add("hidden"); syncCommandDock(); return; }
  if (partyPanel && !partyPanel.classList.contains("hidden")) { partyOpen = false; partyPanel.classList.add("hidden"); syncCommandDock(); return; }
  if (leaderboardPanel && !leaderboardPanel.classList.contains("hidden")) { leaderboardOpen = false; leaderboardPanel.classList.add("hidden"); syncCommandDock(); return; }
  if (!inventoryPanel.classList.contains("hidden")) { inventoryOpen = false; inventoryPanel.classList.add("hidden"); syncCommandDock(); return; }
  if (!progressPanel.classList.contains("hidden")) { progressOpen = false; progressPanel.classList.add("hidden"); syncCommandDock(); return; }
  if (!questsPanel.classList.contains("hidden")) { questsOpen = false; questsPanel.classList.add("hidden"); syncCommandDock(); return; }
  if (!shopPanel.classList.contains("hidden")) { shopOpen = false; activeShopNpcId = ""; shopPanel.classList.add("hidden"); syncCommandDock(); return; }
  if (!skillsPanel.classList.contains("hidden")) { settings.showSkillsPanel = false; applyWindowVisibility(); }
}

commandDock.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-command]");
  if (!button || !me) return;
  const command = button.dataset.command;
  if (command === "inventory") toggleInventoryPanel();
  if (command === "progress") toggleProgressPanel();
  if (command === "quests") toggleQuestsPanel();
  if (command === "shop") toggleShopPanel();
  if (command === "depot") toggleDepotPanel();
  if (command === "forge") toggleForgePanel();
  if (command === "market") toggleMarketPanel();
  if (command === "party") togglePartyPanel();
  if (command === "temple") toggleTemplePanel();
  if (command === "leaderboard") toggleLeaderboardPanel();
  if (command === "skills") toggleSkillsPanel();
  if (command === "battle") toggleBattlePanel();
  if (command === "bot") toggleBot();
  if (command === "settings") settingsPanel.classList.remove("hidden");
  if (command === "hud") { settings.showHud = !settings.showHud; applyWindowVisibility(); }
  if (command === "close") closeTopGamePanel();
});

function toggleBot() {
  botActive = !botActive;
  lastBotNavGoal = null;
  lastBotNavAt = 0;
  if (typeof botIgnoredMonsters !== "undefined") botIgnoredMonsters.clear();
  if (botActive) {
    botStatus = "Procurando alvos...";
    if (me) send({ type: "setBot", botActive: true });
    addChat("Bot", "🤖 Modo Bot [Auto-Hunt] ATIVADO! Caçando monstros, desviando de perigos e coletando despojos automaticamente.", { channel: "local" });
  } else {
    botStatus = "Inativo";
    clickDestination = null;
    combatTargetId = null;
    if (me) {
      send({ type: "setBot", botActive: false });
      if (ws?.readyState === WebSocket.OPEN) send({ type: "input", dx: 0, dy: 0 });
    }
    addChat("Bot", "🤖 Modo Bot DESATIVADO.", { channel: "local" });
  }
  syncCommandDock();
  renderHud();
}

document.querySelector("#cc-macro-button")?.addEventListener("click", () => {
  ccAtivo = !ccAtivo;
  document.querySelector("#cc-macro-button").classList.toggle("active", ccAtivo);
  if (!ccAtivo) {
    clickDestination = null;
    ccTargetId = null;
  }
});

showSafeAreaInput.addEventListener("change", () => { settings.showSafeArea = showSafeAreaInput.checked; });
showHudInput.addEventListener("change", () => { settings.showHud = showHudInput.checked; applyWindowVisibility(); });
showChatInput.addEventListener("change", () => { settings.showChat = showChatInput.checked; applyWindowVisibility(); });
showBarsInput.addEventListener("change", () => { settings.showBars = showBarsInput.checked; applyWindowVisibility(); });
showSkillbarInput.addEventListener("change", () => { settings.showSkillbar = showSkillbarInput.checked; applyWindowVisibility(); });
showSkillsPanelInput.addEventListener("change", () => { settings.showSkillsPanel = showSkillsPanelInput.checked; applyWindowVisibility(); });
showNamesInput.addEventListener("change", () => { settings.showNames = showNamesInput.checked; });

nameInput.addEventListener("input", updateCharacterPreview);
classCards.forEach((card) => {
  card.addEventListener("click", () => {
    classCards.forEach((item) => item.classList.remove("selected"));
    card.classList.add("selected");
    classInput.value = card.dataset.class;
    updateCharacterPreview();
  });
});

updateCharacterPreview();
enterAuthMode();
restoreSession();

joinButton.addEventListener("click", async () => {
  const heroName = (nameInput.value || "").trim();
  if (!heroName) {
    nameInput.focus();
    return;
  }
  const payload = {
    account: accountInput.value.trim() || heroName,
    name: heroName,
    className: classInput.value,
  };
  try {
    joinButton.disabled = true;
    joinButton.textContent = "Entrando no mundo...";
    const joined = await api("/api/join", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    me = joined.player;
    world = joined.world;
    lastInventorySignature = "";
    closeFloatingGamePanels();
    enterGameMode();
    applyWindowVisibility();
    connectSocket();
  } catch (err) {
    alert("Não foi possível entrar no mundo: " + (err.message || err));
  } finally {
    joinButton.disabled = false;
    updateCharacterPreview();
  }
});

function setConnectionStatus(text, hide = false) {
  statusPill.classList.remove("hidden");
  statusPill.textContent = text;
  if (hide) setTimeout(() => statusPill.classList.add("hidden"), 1300);
}

function flushPendingMessages() {
  while (pendingMessages.length && ws?.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(pendingMessages.shift()));
  }
}

async function flushPendingHttpMessages() {
  while (pendingMessages.length) {
    const msg = pendingMessages.shift();
    await sendHttpAction(msg);
  }
}

function startHttpPollingMode() {
  transportMode = "http";
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (ws) {
    try { ws.close(); } catch (_) {}
    ws = null;
  }
  setConnectionStatus("Online (HTTP)", true);
  if (httpPollTimer) clearInterval(httpPollTimer);
  httpPollTimer = setInterval(pollWorldStateHttp, 120);
  pollWorldStateHttp();
  flushPendingHttpMessages();
}

async function pollWorldStateHttp() {
  if (!me || transportMode !== "http" || httpPollInFlight) return;
  httpPollInFlight = true;
  try {
    const token = await accessToken();
    if (!token) return;
    const res = await fetch(`/api/state?id=${encodeURIComponent(me.id)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      returnToLogin();
      return;
    }
    if (res.ok) {
      const payload = await res.json();
      applyWorldState(payload);
      lastStateAt = Date.now();
    }
  } catch (_) {
    // Falha pontual de rede HTTP, tenta no próximo ciclo
  } finally {
    httpPollInFlight = false;
  }
}

async function postHttpPayload(payload) {
  try {
    const token = await accessToken();
    if (!token || !me) return;
    const res = await fetch("/api/action", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    if (res.status === 401) {
      returnToLogin();
      return;
    }
    if (res.ok) {
      const data = await res.json();
      if (data.state) {
        applyWorldState(data.state);
        lastStateAt = Date.now();
      }
    }
  } catch (err) {
    console.warn("[Asteria] Falha no comando HTTP:", err);
  }
}

async function pumpHttpInput() {
  if (httpInputInFlight || !queuedHttpInput || !me) return;
  httpInputInFlight = true;
  try {
    while (queuedHttpInput && me) {
      const next = queuedHttpInput;
      queuedHttpInput = null;
      await postHttpPayload(next);
    }
  } finally {
    httpInputInFlight = false;
  }
}

async function pumpHttpActions() {
  if (httpActionInFlight || !httpActionQueue.length || !me) return;
  httpActionInFlight = true;
  try {
    while (httpActionQueue.length && me) {
      const next = httpActionQueue.shift();
      await postHttpPayload(next);
    }
  } finally {
    httpActionInFlight = false;
  }
}

function sendHttpAction(payload) {
  if (payload.type === "input") {
    queuedHttpInput = payload;
    pumpHttpInput();
    return;
  }
  if (httpActionQueue.length < 30) {
    httpActionQueue.push(payload);
  }
  pumpHttpActions();
}

function scheduleReconnect(reason = "Conexão instável") {
  if (!me || reconnectTimer) return;
  if (transportMode === "http") return;
  reconnectAttempts += 1;
  if (reconnectAttempts >= 2) {
    startHttpPollingMode();
    return;
  }
  const delay = Math.min(8000, 600 * reconnectAttempts);
  setConnectionStatus(`${reason} — reconectando em ${(delay / 1000).toFixed(1)}s`);
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connectSocket(true);
  }, delay);
}

async function connectSocket(isReconnect = false) {
  if (!me) return;
  if (transportMode === "http") {
    startHttpPollingMode();
    return;
  }
  if (ws && [WebSocket.OPEN, WebSocket.CONNECTING].includes(ws.readyState)) return;
  setConnectionStatus(isReconnect ? "Reconectando personagem..." : "Conectando em tempo real...");
  const protocol = location.protocol === "https:" ? "wss" : "ws";
  const token = await accessToken();
  let connectTimeout = null;
  try {
    ws = new WebSocket(`${protocol}://${location.host}/ws?id=${me.id}`, ["asteria", token]);
  } catch (_) {
    startHttpPollingMode();
    return;
  }

  connectTimeout = setTimeout(() => {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      startHttpPollingMode();
    }
  }, 1200);

  ws.addEventListener("open", () => {
    if (connectTimeout) clearTimeout(connectTimeout);
    reconnectAttempts = 0;
    transportMode = "ws";
    lastStateAt = Date.now();
    setConnectionStatus("Online em tempo real", true);
    if (botActive) send({ type: "setBot", botActive: true });
    flushPendingMessages();
  });

  ws.addEventListener("message", (event) => {
    lastStateAt = Date.now();
    try {
      const payload = JSON.parse(event.data);
      applyWorldState(payload);
    } catch (_) {}
  });

  ws.addEventListener("close", () => {
    if (connectTimeout) clearTimeout(connectTimeout);
    if (transportMode === "ws" && reconnectAttempts > 0) {
      startHttpPollingMode();
    } else {
      scheduleReconnect("Conexão caiu");
    }
  });

  ws.addEventListener("error", () => {
    if (connectTimeout) clearTimeout(connectTimeout);
    startHttpPollingMode();
  });
}

function applyWorldState(payload) {
  if (!payload) return;
  const serverNow = Number(payload.now || 0);
  if (serverNow && serverNow < lastAppliedServerNow) return;
  if (serverNow) lastAppliedServerNow = serverNow;
  state = payload;
  if (payload.world) world = payload.world;
  const current = state.players?.find((player) => player.id === me?.id);
  if (current) {
    me = current;
    missingPlayerStates = 0;
  } else if (me) {
    missingPlayerStates += 1;
    if (missingPlayerStates >= 4) recoverMissingPlayer();
  }
  renderHud();
  renderBattleList();
  renderChat();
  renderInventory();
  renderSkillbar();
  renderProgress();
  renderQuests();
  renderShop();
  renderTemple();
  renderDepot();
  renderForge();
  renderParty();
  renderTopBars();
  renderSkillsPanel();
  renderCorpsePanel();
  renderDeathPanel();
  if (me?.dead && activeRuneAim) cancelRuneAim();
  if (activeRuneAim && inventoryRuneCount(activeRuneAim.runeId) <= 0) cancelRuneAim();
  deathPanel.classList.toggle("hidden", !me?.dead);
}

async function recoverMissingPlayer() {
  if (!me || playerRecoveryPromise) return playerRecoveryPromise;
  const character = { name: me.name, className: me.className };
  setConnectionStatus("Restaurando personagem no mapa...");
  playerRecoveryPromise = api("/api/join", {
    method: "POST",
    body: JSON.stringify({
      account: accountInput.value.trim() || "Viajante",
      name: character.name,
      className: character.className,
    }),
  }).then((joined) => {
    me = joined.player;
    world = joined.world;
    missingPlayerStates = 0;
    if (ws) {
      try { ws.close(); } catch (_) {}
    }
    ws = null;
    connectSocket(true);
    return me;
  }).catch(() => {
    scheduleReconnect("Personagem fora do mapa");
    return null;
  }).finally(() => {
    playerRecoveryPromise = null;
  });
  return playerRecoveryPromise;
}

function send(message) {
  const payload = { id: me?.id, ...message };
  if (ws?.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
    return;
  }
  if (transportMode === "http") {
    sendHttpAction(payload);
    return;
  }
  if (pendingMessages.length < 20) pendingMessages.push(payload);
  scheduleReconnect("Comando em fila");
}

setInterval(() => {
  if (!me) return;
  if (transportMode === "ws" && ws && ws.readyState === WebSocket.OPEN) {
    if (Date.now() - lastStateAt > 5000) {
      try { ws.close(); } catch (_) {}
      scheduleReconnect("Estado do mundo travou");
    }
  }
}, 1500);

setInterval(() => {
  if (me && ws?.readyState === WebSocket.OPEN) send({ type: "heartbeat" });
}, 15000);

window.addEventListener("online", () => scheduleReconnect("Rede voltou"));
window.addEventListener("offline", () => setConnectionStatus("Sem rede — aguardando reconexão"));

window.addEventListener("keydown", (event) => {
  if (typeof event.key !== "string") return;
  if (isAuthScreenOpen()) {
    const activeTag = document.activeElement?.tagName?.toLowerCase();
    const typing = activeTag === "input" || activeTag === "textarea" || activeTag === "select";
    if (event.key === "Escape") {
      if (!settingsPanel.classList.contains("hidden")) {
        settingsPanel.classList.add("hidden");
        event.preventDefault();
        return;
      }
      if (!characterPanel.classList.contains("hidden")) {
        characterPanel.classList.add("hidden");
        loginPanel.classList.remove("hidden");
        event.preventDefault();
        return;
      }
    }
    if (event.key === "Enter" && document.activeElement === passwordInput) return;
    if (event.key === "Enter" && !characterPanel.classList.contains("hidden") && settingsPanel.classList.contains("hidden")) {
      event.preventDefault();
      joinButton.click();
      return;
    }
    if (!typing || ["F1", "F2", "F3", "F4", " "].includes(event.key)) event.preventDefault();
    closeFloatingGamePanels();
    return;
  }

  if (["F1", "F2", "F3", "F4"].includes(event.key)) {
    event.preventDefault();
    if (event.key === "F1") settings.showHud = !settings.showHud;
    if (event.key === "F2") settings.showChat = !settings.showChat;
    if (event.key === "F3") settings.showBars = !settings.showBars;
    if (event.key === "F4") settings.showSkillbar = !settings.showSkillbar;
    applyWindowVisibility();
    return;
  }

  if (document.activeElement === chatInput) {
    if (event.key === "Escape") {
      event.preventDefault();
      chatInput.value = "";
      if (chatCounter) chatCounter.textContent = "0/160";
      chatInput.blur();
      canvas.focus();
      return;
    }
    if (event.key === "Enter" && !chatInput.value.trim()) {
      event.preventDefault();
      chatInput.blur();
      canvas.focus();
      return;
    }
    return;
  }

  const focusedTag = document.activeElement?.tagName?.toLowerCase();
  if (focusedTag === "input" || focusedTag === "textarea" || focusedTag === "select") {
    if (event.key === "Escape") {
      document.activeElement.blur();
      canvas.focus();
    }
    return;
  }

  if (event.key === "Enter") {
    event.preventDefault();
    if (!settings.showChat) {
      settings.showChat = true;
      applyWindowVisibility();
    }
    chatInput.focus();
    return;
  }

  if (event.key === "Escape") {
    if (!deathPanel.classList.contains("hidden")) return;
    chatInput.blur();
    if (activeRuneAim) {
      cancelRuneAim();
      return;
    }
    closeTopGamePanel();
    combatTargetId = null;
    return;
  }

  const key = event.key.toLowerCase();
  if (key === "c") {
    toggleSkillsPanel();
    return;
  }
  if (key === "t") {
    toggleTemplePanel();
    return;
  }
  if (key === "v") {
    toggleDepotPanel();
    return;
  }
  if (key === "g") {
    toggleForgePanel();
    return;
  }
  if (key === "m") {
    toggleMarketPanel();
    return;
  }
  if (key === "p") {
    togglePartyPanel();
    return;
  }
  if (key === "l") {
    toggleLeaderboardPanel();
    return;
  }
  if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
    clickDestination = null;
    pendingMouseSkill = null;
    pendingRuneCast = null;
  }
  if (key === "i") {
    toggleInventoryPanel();
    return;
  }

  if (key === "h") {
    toggleProgressPanel();
    return;
  }

  if (key === "q") {
    toggleQuestsPanel();
    return;
  }

  if (key === "b") {
    toggleBattlePanel();
    return;
  }

  if (key === "z") {
    toggleBot();
    return;
  }

  if (key === "o") {
    if (settingsPanel.classList.contains("hidden")) {
      settingsPanel.classList.remove("hidden");
    } else {
      settingsPanel.classList.add("hidden");
    }
    return;
  }

  if (event.key === "Tab") {
    event.preventDefault();
    cycleBattleTarget();
    return;
  }

  if (["1", "2", "3"].includes(key)) {
    event.preventDefault();
    selectedSkillKey = key;
    useSkill(key);
    return;
  }

  const runeSlot = RUNE_HOTBAR_SLOTS.find((slot) => slot.key === key);
  if (runeSlot) {
    event.preventDefault();
    if (activeRuneAim && activeRuneAim.runeId === runeSlot.runeId) {
      quickCastActiveRune();
    } else {
      startRuneAim(runeSlot.runeId);
    }
    return;
  }

  keys.add(key);
  if (event.code === "Space") {
    event.preventDefault();
    attackNearest();
  }
});

window.addEventListener("keyup", (event) => {
  if (typeof event.key === "string") keys.delete(event.key.toLowerCase());
});
window.addEventListener("blur", () => {
  keys.clear();
  clickDestination = null;
  pendingMouseSkill = null;
  if (me && ws?.readyState === WebSocket.OPEN) send({ type: "input", dx: 0, dy: 0 });
});

heroCard.addEventListener("click", (event) => {
  const botButton = event.target.closest(".bot-toggle");
  if (botButton && me) {
    toggleBot();
    return;
  }
  const pvpButton = event.target.closest(".pvp-toggle");
  if (pvpButton && me) {
    send({ type: "togglePvp" });
    return;
  }
  const rescueButton = event.target.closest(".rescue-button");
  if (rescueButton && me) {
    send({ type: "rescue" });
    return;
  }
  const button = event.target.closest(".floor-button[data-floor]");
  if (!button || !me) return;
  send({ type: "floor", floor: Number(button.dataset.floor) });
});

let itemHoverTooltipEl = null;

function ensureItemHoverTooltip() {
  if (!itemHoverTooltipEl) {
    itemHoverTooltipEl = document.getElementById("item-hover-tooltip");
  }
  if (!itemHoverTooltipEl && document.body) {
    itemHoverTooltipEl = document.createElement("div");
    itemHoverTooltipEl.id = "item-hover-tooltip";
    itemHoverTooltipEl.className = "item-hover-tooltip hidden";
    itemHoverTooltipEl.setAttribute("role", "tooltip");
    document.body.appendChild(itemHoverTooltipEl);
  }
  return itemHoverTooltipEl;
}

function hideItemHoverTooltip() {
  const el = ensureItemHoverTooltip();
  if (el) el.classList.add("hidden");
}

function formatItemStatLines(item) {
  if (!item) return [];
  const stats = [];
  if (Number(item.damageBonus) > 0) stats.push(`⚔️ Ataque: +${item.damageBonus} dano`);
  if (Number(item.maxHpBonus) > 0) stats.push(`❤️ Vida Máxima: +${item.maxHpBonus} HP`);
  if (Number(item.manaBonus) > 0) stats.push(`💧 Mana Máxima: +${item.manaBonus} MP`);
  if (Number(item.shieldBonus) > 0) stats.push(`🛡️ Defesa / Escudo: +${item.shieldBonus}`);
  if (Number(item.shield) > 0 && !item.shieldBonus) stats.push(`🛡️ Escudo Temporário: +${item.shield}`);
  if (Number(item.speedBonus) > 0) stats.push(`⚡ Velocidade: +${Math.round(Number(item.speedBonus) * 100)}%`);
  if (Number(item.heal) > 0) stats.push(`🧪 Cura de Vida: +${item.heal} HP`);
  if (Number(item.manaHeal) > 0) stats.push(`🔮 Restaura Mana: +${item.manaHeal} MP`);
  if (Number(item.maxRefine) > 0) stats.push(`🔨 Refino Máx.: +${item.maxRefine}`);
  if (Number(item.refineLevel) > 0) stats.push(`✨ Nível de Refino: +${item.refineLevel}`);
  if (Number(item.goldValue) > 0) stats.push(`🪙 Ouro contido: ${item.goldValue}`);
  if (stats.length === 0 && item.bonus) stats.push(`✦ Bônus: ${item.bonus}`);
  return stats;
}

function buildItemTooltipHtml(item, actionHint = "") {
  if (!item) return "";
  const stats = formatItemStatLines(item);
  const slotLabel = item.slot ? ` · Slot: ${item.slot}` : "";
  const qtyBadge = Number(item.qty || 1) > 1 ? ` <small>x${item.qty}</small>` : "";
  const priceLine = Number(item.price) > 0
    ? `Preço: ${Number(item.price)} ouro · Venda: ${Number(item.sellValue || 0)} ouro`
    : `Valor de venda: ${Number(item.sellValue || 0)} ouro`;
  return `
    <div class="tooltip-head">
      <strong>${escapeHtml(item.name)}${qtyBadge}</strong>
      <small>${escapeHtml(item.kind || "item")} · ${escapeHtml(item.rarity || "comum")}${escapeHtml(slotLabel)}</small>
    </div>
    ${stats.length ? `<div class="tooltip-stats">${stats.map((line) => `<div class="tooltip-stat-line">${escapeHtml(line)}</div>`).join("")}</div>` : ""}
    ${item.bonus && stats.length ? `<div class="tooltip-bonus-summary">${escapeHtml(item.bonus)}</div>` : ""}
    <div class="tooltip-desc">${escapeHtml(item.text || "Item encontrado nas terras de Asteria.")}</div>
    <div class="tooltip-meta">${escapeHtml(priceLine)}</div>
    ${actionHint ? `<div class="tooltip-hint">${escapeHtml(actionHint)}</div>` : ""}
  `;
}

function resolveHoveredItem(target) {
  if (!target || !me || typeof target.closest !== "function") return null;
  const invSlot = target.closest(".item-slot[data-uid]");
  if (invSlot) {
    const uid = invSlot.dataset.uid;
    const item = (me.inventory || []).find((entry) => (entry.uid || entry.id) === uid);
    if (item) {
      const action = item.usable || item.kind === "equipamento"
        ? "Clique: usar/equipar · Shift+Clique: vender rápido · Dir.: menu"
        : "Shift+Clique: vender rápido · Botão direito: vender ou descartar";
      return { item, action };
    }
  }
  const depotSlot = target.closest(".depot-slot[data-depot-uid], .depot-slot[data-bag-uid]");
  if (depotSlot) {
    if (depotSlot.dataset.depotUid) {
      const item = (me.depot || []).find((entry) => (entry.uid || entry.id) === depotSlot.dataset.depotUid);
      if (item) return { item, action: "Clique para retirar para a mochila" };
    }
    if (depotSlot.dataset.bagUid) {
      const item = (me.inventory || []).find((entry) => (entry.uid || entry.id) === depotSlot.dataset.bagUid);
      if (item) return { item, action: "Clique para guardar no Baú Seguro" };
    }
  }
  const equipSlot = target.closest(".equip-slot[data-slot], .equipment-chip[data-slot]");
  if (equipSlot) {
    const slotKey = equipSlot.dataset.slot;
    const item = me.equipment?.[slotKey];
    if (item) {
      return { item, action: `Equipado em ${slotKey}` };
    }
  }
  const corpseSlot = target.closest("[data-corpse-item-uid]");
  if (corpseSlot && activeCorpseId) {
    const corpse = (state.corpses || []).find((c) => c.id === activeCorpseId);
    const item = (corpse?.items || []).find((entry) => entry.uid === corpseSlot.dataset.corpseItemUid);
    if (item) {
      return { item, action: "Clique para recolher este item" };
    }
  }
  const shopRow = target.closest(".shop-row[data-shop-item-id], .shop-row[data-shop-item-uid]");
  if (shopRow) {
    if (shopRow.dataset.shopItemUid) {
      const item = (me.inventory || []).find((entry) => (entry.uid || entry.id) === shopRow.dataset.shopItemUid);
      if (item) return { item, action: "Disponível para venda no mercador" };
    }
    if (shopRow.dataset.shopItemId) {
      const npc = (state.npcs || []).find((entry) => entry.id === activeShopNpcId) || nearestShopNpc(280);
      const item = (npc?.shopItems || []).find((entry) => entry.id === shopRow.dataset.shopItemId);
      if (item) return { item, action: "Disponível para compra no mercador" };
    }
  }
  return null;
}

window.addEventListener("pointermove", (event) => {
  const resolved = resolveHoveredItem(event.target);
  const tooltip = ensureItemHoverTooltip();
  if (!tooltip) return;
  if (!resolved || !resolved.item) {
    tooltip.classList.add("hidden");
    return;
  }
  tooltip.className = `item-hover-tooltip rarity-${escapeHtml(resolved.item.rarity || "comum")}`;
  tooltip.innerHTML = buildItemTooltipHtml(resolved.item, resolved.action);
  const tooltipWidth = tooltip.offsetWidth || 205;
  const tooltipHeight = tooltip.offsetHeight || 130;
  const left = event.clientX + tooltipWidth + 20 > window.innerWidth
    ? event.clientX - tooltipWidth - 14
    : event.clientX + 14;
  const top = Math.max(8, Math.min(window.innerHeight - tooltipHeight - 8, event.clientY - 12));
  tooltip.style.left = `${Math.max(8, left)}px`;
  tooltip.style.top = `${top}px`;
});
window.addEventListener("blur", hideItemHoverTooltip);
document.addEventListener("pointerleave", hideItemHoverTooltip);

function openItemContextMenu(item, clientX, clientY) {
  if (!item) return;
  itemContextMenu.dataset.uid = item.uid || item.id;
  const blankRuneButtons = item.id === "blank-rune"
    ? `
      <button type="button" data-conjure-rune="rune-uh">💙 Gravar UH · adura vita (40 MP)</button>
      <button type="button" data-conjure-rune="rune-gfb">☄️ Gravar GFB · adori mas flam (50 MP)</button>
      <button type="button" data-conjure-rune="rune-mwall">🧱 Gravar Magic Wall · adevo grav tera (60 MP)</button>
      <button type="button" data-conjure-rune="rune-sd">💀 Gravar SD · adori gran mort (75 MP)</button>
    `
    : "";
  const aimRuneButton = item.runeType
    ? `<button type="button" data-aim-rune="${escapeHtml(item.id)}">🎯 Ativar Mira Crosshair</button>`
    : "";
  itemContextMenu.innerHTML = `
    <div class="item-context-title">${globalThis.ASTERIA_ITEMS?.markup(item, "context-item-icon") || escapeHtml(item.icon || "◌")}<span><strong>${escapeHtml(item.name)}</strong><small>x${Number(item.qty || 1)} · ${escapeHtml(item.rarity || "comum")}</small></span></div>
    ${blankRuneButtons}
    ${aimRuneButton}
    <button type="button" data-item-action="sell">🪙 Vender por ${Number(item.sellValue || 1)} ouro</button>
    <button type="button" data-item-action="delete" class="danger">🗑️ Descartar 1 unidade</button>
    <button type="button" data-item-action="cancel">Cancelar</button>`;
  itemContextMenu.classList.remove("hidden");
  const menuWidth = 255;
  const menuHeight = item.id === "blank-rune" ? 275 : 170;
  itemContextMenu.style.left = `${Math.max(8, Math.min(window.innerWidth - menuWidth - 8, clientX))}px`;
  itemContextMenu.style.top = `${Math.max(8, Math.min(window.innerHeight - menuHeight - 8, clientY))}px`;
}

inventoryQuickSellBtn?.addEventListener("click", () => {
  if (!me || inventoryQuickSellBtn.disabled) return;
  lastInventorySignature = "";
  send({ type: "sellAllLoot" });
});

inventoryGrid.addEventListener("click", (event) => {
  const slot = event.target.closest(".item-slot[data-uid]");
  if (!slot || !me) return;
  hideItemHoverTooltip();
  const item = (me.inventory || []).find((entry) => (entry.uid || entry.id) === slot.dataset.uid);
  if (!item) return;
  if (event.shiftKey) {
    lastInventorySignature = "";
    send({ type: "sellItem", itemUid: slot.dataset.uid });
    return;
  }
  if (item.id === "blank-rune") {
    openItemContextMenu(item, event.clientX, event.clientY);
    return;
  }
  if (item.runeType) {
    startRuneAim(item.id, item.uid);
    return;
  }
  lastInventorySignature = "";
  send({ type: "useItem", itemUid: slot.dataset.uid });
});

function closeItemContextMenu() {
  itemContextMenu.classList.add("hidden");
  itemContextMenu.innerHTML = "";
  delete itemContextMenu.dataset.uid;
}

inventoryGrid.addEventListener("contextmenu", (event) => {
  const slot = event.target.closest(".item-slot[data-uid]");
  if (!slot || !me) return;
  event.preventDefault();
  hideItemHoverTooltip();
  const item = (me.inventory || []).find((entry) => (entry.uid || entry.id) === slot.dataset.uid);
  if (!item) return;
  openItemContextMenu(item, event.clientX, event.clientY);
});

itemContextMenu.addEventListener("click", (event) => {
  const conjureBtn = event.target.closest("button[data-conjure-rune]");
  if (conjureBtn) {
    lastInventorySignature = "";
    send({ type: "conjureRune", runeId: conjureBtn.dataset.conjureRune });
    closeItemContextMenu();
    return;
  }
  const aimBtn = event.target.closest("button[data-aim-rune]");
  if (aimBtn) {
    startRuneAim(aimBtn.dataset.aimRune, itemContextMenu.dataset.uid);
    closeItemContextMenu();
    return;
  }
  const button = event.target.closest("button[data-item-action]");
  if (!button) return;
  const uid = itemContextMenu.dataset.uid;
  if (uid && button.dataset.itemAction === "sell") { lastInventorySignature = ""; send({ type: "sellItem", itemUid: uid }); }
  if (uid && button.dataset.itemAction === "delete") { lastInventorySignature = ""; send({ type: "deleteItem", itemUid: uid }); }
  closeItemContextMenu();
});

window.addEventListener("pointerdown", (event) => {
  if (!itemContextMenu.classList.contains("hidden") && !event.target.closest("#item-context-menu") && !event.target.closest(".item-slot[data-uid]")) closeItemContextMenu();
  if (!resolveHoveredItem(event.target)) hideItemHoverTooltip();
});

let activeQuestTab = "quests";

questTabs?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-quest-tab]");
  if (!button) return;
  activeQuestTab = button.dataset.questTab || "quests";
  questTabs.querySelectorAll("[data-quest-tab]").forEach((tab) => tab.classList.toggle("active", tab === button));
  renderQuests();
});

questList.addEventListener("click", (event) => {
  if (!me) return;
  const questBtn = event.target.closest("button[data-quest-id]");
  if (questBtn && !questBtn.disabled) {
    send({ type: "claimQuest", questId: questBtn.dataset.questId });
    return;
  }
  const startBtn = event.target.closest("button[data-start-task]");
  if (startBtn && !startBtn.disabled) {
    send({ type: "startTask", taskId: startBtn.dataset.startTask });
    return;
  }
  const cancelBtn = event.target.closest("button[data-cancel-task]");
  if (cancelBtn && !cancelBtn.disabled) {
    send({ type: "cancelTask" });
    return;
  }
  const claimTaskBtn = event.target.closest("button[data-claim-task]");
  if (claimTaskBtn && !claimTaskBtn.disabled) {
    send({ type: "claimTask" });
    return;
  }
  const summonBtn = event.target.closest("button[data-summon-boss]");
  if (summonBtn && !summonBtn.disabled) {
    send({ type: "summonTaskBoss", taskId: summonBtn.dataset.summonBoss });
  }
});

shopTabs?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-shop-tab]");
  if (!button) return;
  activeShopTab = button.dataset.shopTab || "buy";
  shopTabs.querySelectorAll("[data-shop-tab]").forEach((tab) => tab.classList.toggle("active", tab === button));
  renderShop();
});

shopList?.addEventListener("click", (event) => {
  const sellAllButton = event.target.closest("button[data-sell-all-loot]");
  const buyButton = event.target.closest("button[data-buy-item]");
  const sellButton = event.target.closest("button[data-sell-item]");
  if (!me) return;
  if (sellAllButton) {
    lastInventorySignature = "";
    send({ type: "sellAllLoot" });
    return;
  }
  if (buyButton) {
    lastInventorySignature = "";
    send({ type: "buyItem", npcId: activeShopNpcId, itemId: buyButton.dataset.buyItem });
    return;
  }
  if (sellButton) { lastInventorySignature = ""; send({ type: "sellItem", itemUid: sellButton.dataset.sellItem }); }
});

depotGrid?.addEventListener("click", (event) => {
  const slot = event.target.closest("[data-depot-uid]");
  if (!slot || slot.disabled || !me) return;
  lastInventorySignature = "";
  lastDepotSignature = "";
  send({ type: "depotWithdraw", itemUid: slot.dataset.depotUid });
});

depotBagGrid?.addEventListener("click", (event) => {
  const slot = event.target.closest("[data-bag-uid]");
  if (!slot || slot.disabled || !me) return;
  lastInventorySignature = "";
  lastDepotSignature = "";
  send({ type: "depotDeposit", itemUid: slot.dataset.bagUid });
});

forgeList?.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-forge-uid]");
  if (!button || button.disabled || !me) return;
  lastInventorySignature = "";
  lastForgeSignature = "";
  send({ type: "forgeUpgrade", targetUid: button.dataset.forgeUid });
});

marketTabs?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-market-tab]");
  if (!button) return;
  activeMarketTab = button.dataset.marketTab || "browse";
  marketTabs.querySelectorAll("[data-market-tab]").forEach((tab) => tab.classList.toggle("active", tab === button));
  renderMarket();
  if (activeMarketTab === "browse") loadMarket();
});

marketSearchInput?.addEventListener("input", () => {
  if (activeMarketTab === "browse") renderMarket();
});

refreshMarketButton?.addEventListener("click", () => {
  loadMarket();
});

partyPanel?.addEventListener("click", (event) => {
  if (!me) return;
  if (event.target.closest("[data-party-create]")) { send({ type: "partyCreate" }); return; }
  if (event.target.closest("[data-party-accept]")) { send({ type: "partyAccept" }); return; }
  if (event.target.closest("[data-party-decline]")) { send({ type: "partyDecline" }); return; }
  if (event.target.closest("[data-party-leave]")) { send({ type: "partyLeave" }); return; }
  const inviteBtn = event.target.closest("[data-party-invite]");
  if (inviteBtn && !inviteBtn.disabled) {
    send({ type: "partyInvite", targetId: inviteBtn.dataset.partyInvite });
    return;
  }
  const kickBtn = event.target.closest("[data-party-kick]");
  if (kickBtn && !kickBtn.disabled) {
    send({ type: "partyKick", targetId: kickBtn.dataset.partyKick });
  }
});

marketList?.addEventListener("click", async (event) => {
  if (!me) return;
  const buyBtn = event.target.closest("button[data-market-buy]");
  if (buyBtn && !buyBtn.disabled) {
    buyBtn.disabled = true;
    try {
      const res = await fetch("/api/market/buy", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: me.id, listingId: buyBtn.dataset.marketBuy }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        addChat("Market", data?.error || "Não foi possível comprar este item.");
      } else {
        if (data.player) { me = data.player; lastInventorySignature = ""; renderInventory(); renderHud(); }
        addChat("Market", "Compra concluída com sucesso!");
      }
    } catch {
      addChat("Market", "Falha de conexão ao comprar no Market.");
    }
    loadMarket();
    return;
  }
  const cancelBtn = event.target.closest("button[data-market-cancel]");
  if (cancelBtn && !cancelBtn.disabled) {
    cancelBtn.disabled = true;
    try {
      const res = await fetch("/api/market/cancel", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: me.id, listingId: cancelBtn.dataset.marketCancel }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        addChat("Market", data?.error || "Não foi possível cancelar este anúncio.");
      } else {
        if (data.player) { me = data.player; lastInventorySignature = ""; renderInventory(); renderHud(); }
        addChat("Market", "Anúncio cancelado e item devolvido à mochila.");
      }
    } catch {
      addChat("Market", "Falha de conexão ao cancelar anúncio.");
    }
    loadMarket();
    return;
  }
  const listBtn = event.target.closest("button[data-market-list]");
  if (listBtn && !listBtn.disabled) {
    const row = listBtn.closest(".forge-row");
    const priceInput = row?.querySelector(".market-price-input");
    const price = Math.floor(Number(priceInput?.value || 0));
    if (!Number.isFinite(price) || price < 1) {
      addChat("Market", "Informe um preço válido em ouro (mínimo 1g).");
      return;
    }
    listBtn.disabled = true;
    try {
      const res = await fetch("/api/market/list", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: me.id, itemUid: listBtn.dataset.marketList, price }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        addChat("Market", data?.error || "Não foi possível anunciar este item.");
      } else {
        if (data.player) { me = data.player; lastInventorySignature = ""; renderInventory(); renderHud(); }
        addChat("Market", `Item anunciado no Market por ${price}g!`);
        activeMarketTab = "browse";
        marketTabs?.querySelectorAll("[data-market-tab]").forEach((tab) => tab.classList.toggle("active", tab.dataset.marketTab === "browse"));
      }
    } catch {
      addChat("Market", "Falha de conexão ao anunciar no Market.");
    }
    loadMarket();
  }
});

refreshLeaderboardButton?.addEventListener("click", () => {
  loadLeaderboard();
});

templePanel?.addEventListener("click", (event) => {
  const blessButton = event.target.closest("button[data-buy-blessing]");
  if (!blessButton || blessButton.disabled || !me) return;
  send({
    type: "buyBlessing",
    blessingId: blessButton.dataset.buyBlessing || "all",
    npcId: activeTempleNpcId,
  });
});

respawnButton.addEventListener("click", () => {
  send({ type: "respawn" });
});

let localChatMessages = [];
let chatClearedBefore = 0;
let lastRenderedChatSig = "";

function addChat(name, text, options = {}) {
  const entry = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    at: Date.now(),
    name: name || "Sistema",
    text: String(text || ""),
    channel: options.channel || "system",
    kind: options.kind || (name === "Bot" ? "bot" : "system"),
  };
  localChatMessages.push(entry);
  if (localChatMessages.length > 30) localChatMessages.shift();
  renderChat(true);
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const raw = chatInput.value.trim();
  if (!me || !raw) {
    chatInput.blur();
    canvas.focus();
    return;
  }
  const cmd = raw.toLowerCase();
  if (cmd === "/limpar" || cmd === "/clear") {
    chatClearedBefore = Date.now();
    localChatMessages = [];
    chatInput.value = "";
    if (chatCounter) chatCounter.textContent = "0/160";
    renderChat(true);
    chatInput.blur();
    canvas.focus();
    return;
  }
  if (cmd === "/bot") {
    chatInput.value = "";
    if (chatCounter) chatCounter.textContent = "0/160";
    toggleBot();
    chatInput.blur();
    canvas.focus();
    return;
  }
  if (cmd === "/pvp") {
    send({ type: "togglePvp" });
    chatInput.value = "";
    if (chatCounter) chatCounter.textContent = "0/160";
    chatInput.blur();
    canvas.focus();
    return;
  }
  send({ type: "chat", text: raw });
  chatInput.value = "";
  if (chatCounter) chatCounter.textContent = "0/160";
  chatInput.blur();
  canvas.focus();
});

chatInput.addEventListener("input", () => {
  if (chatCounter) chatCounter.textContent = `${chatInput.value.length}/160`;
});

chatTabs?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-chat-channel]");
  if (!button) return;
  activeChatChannel = button.dataset.chatChannel || "all";
  chatTabs.querySelectorAll("[data-chat-channel]").forEach((tab) => tab.classList.toggle("active", tab === button));
  if (chatChannelTitle) chatChannelTitle.textContent = activeChatChannel === "local" ? "Canal de jogadores" : activeChatChannel === "system" ? "Eventos do sistema" : "Todos os canais";
  renderChat(true);
});

skillsList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-attribute]");
  if (!button || !me || Number(me.talentPoints || 0) <= 0) return;
  send({ type: "allocateAttribute", attribute: button.dataset.attribute });
});

skillbar.addEventListener("click", (event) => {
  const runeButton = event.target.closest("[data-rune-id]");
  if (runeButton) {
    const runeId = runeButton.dataset.runeId;
    if (activeRuneAim && activeRuneAim.runeId === runeId) {
      cancelRuneAim();
    } else {
      startRuneAim(runeId);
    }
    return;
  }
  const button = event.target.closest("[data-skill-key]");
  if (!button) return;
  selectedSkillKey = button.dataset.skillKey;
  renderSkillbar();
});

function mapPointFromMouse(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(Number(world.width || 2400), event.clientX - rect.left + camera.x)),
    y: Math.max(0, Math.min(Number(world.height || 1600), event.clientY - rect.top + camera.y)),
  };
}

canvas.addEventListener("mousemove", (event) => {
  const pt = mapPointFromMouse(event);
  mouseWorldState.x = pt.x;
  mouseWorldState.y = pt.y;
  mouseWorldState.inside = true;
});

canvas.addEventListener("mouseleave", () => {
  mouseWorldState.inside = false;
});

function playerAtPoint(point, radius = 48) {
  if (!me) return null;
  const currentFloor = Number(me.floor || 1);
  return (state.players || [])
    .filter((p) => !p.dead && Number(p.floor || 1) === currentFloor)
    .map((p) => ({ p, d: Math.hypot(p.x - point.x, p.y - point.y) }))
    .filter((entry) => entry.d <= radius)
    .sort((a, b) => a.d - b.d)[0]?.p || null;
}

function castRuneWithWalkOrImmediate(aim, point, explicitTarget = null) {
  if (!aim || !me || me.dead) return;
  const range = Number(aim.range || 220);
  let targetId = explicitTarget?.id || "";
  let tx = point.x;
  let ty = point.y;

  if (aim.runeType === "uh") {
    const ally = explicitTarget || playerAtPoint(point, 52) || me;
    targetId = ally.id;
    tx = ally.x;
    ty = ally.y;
  } else if (aim.runeType === "sd") {
    const victim = explicitTarget || targetAtPoint(point, 56) || getActiveTarget();
    if (!victim) {
      addChat("Magia", "Clique sobre uma criatura ou oponente PvP para disparar a Runa SD.", { channel: "system" });
      return;
    }
    targetId = victim.id;
    tx = victim.x;
    ty = victim.y;
  } else if (aim.runeType === "mwall") {
    tx = Math.round(point.x / 40) * 40;
    ty = Math.round(point.y / 40) * 40;
  }

  const dist = Math.hypot(tx - me.x, ty - me.y);
  if (dist <= range - 8) {
    lastInventorySignature = "";
    send({
      type: "useRune",
      runeId: aim.runeId,
      itemUid: aim.itemUid || undefined,
      targetId: targetId || undefined,
      targetX: tx,
      targetY: ty,
    });
    return;
  }

  pendingRuneCast = {
    runeId: aim.runeId,
    itemUid: aim.itemUid || undefined,
    runeType: aim.runeType,
    targetId,
    targetX: tx,
    targetY: ty,
    range,
    setAt: Date.now(),
  };
  clickDestination = { x: tx, y: ty, setAt: Date.now(), lastDistance: Infinity, stalledSince: 0 };
  processPendingRuneCast();
}

function quickCastActiveRune() {
  if (!activeRuneAim || !me || me.dead) return;
  const aim = { ...activeRuneAim };
  cancelRuneAim();
  if (aim.runeType === "uh") {
    castRuneWithWalkOrImmediate(aim, { x: me.x, y: me.y }, me);
    return;
  }
  if (aim.runeType === "sd" || aim.runeType === "gfb") {
    const target = getActiveTarget() || nearestCombatTarget(aim.range || 230);
    if (!target) {
      addChat("Magia", "Nenhum alvo próximo para disparo rápido da runa.", { channel: "system" });
      return;
    }
    castRuneWithWalkOrImmediate(aim, { x: target.x, y: target.y }, target);
    return;
  }
  if (aim.runeType === "mwall" && mouseWorldState.inside) {
    castRuneWithWalkOrImmediate(aim, { x: mouseWorldState.x, y: mouseWorldState.y });
  }
}

function processPendingRuneCast() {
  if (!pendingRuneCast || !me || me.dead) return false;
  if (Date.now() - pendingRuneCast.setAt > 6000) {
    pendingRuneCast = null;
    clickDestination = null;
    return false;
  }
  const tracked = pendingRuneCast.targetId
    ? [...(state.monsters || []), ...(state.players || [])].find((e) => e.id === pendingRuneCast.targetId && !e.dead && e.hp !== 0)
    : null;
  if (pendingRuneCast.targetId && !tracked) {
    pendingRuneCast = null;
    clickDestination = null;
    return false;
  }
  const dest = tracked || { x: pendingRuneCast.targetX, y: pendingRuneCast.targetY };
  const distance = Math.hypot(dest.x - me.x, dest.y - me.y);
  const castDist = Math.max(40, pendingRuneCast.range - 12);
  if (distance <= castDist) {
    send({ type: "input", dx: 0, dy: 0 });
    lastInventorySignature = "";
    send({
      type: "useRune",
      runeId: pendingRuneCast.runeId,
      itemUid: pendingRuneCast.itemUid,
      targetId: pendingRuneCast.targetId || undefined,
      targetX: dest.x,
      targetY: dest.y,
    });
    pendingRuneCast = null;
    clickDestination = null;
    return true;
  }
  clickDestination = { ...(clickDestination || {}), x: dest.x, y: dest.y };
  send({ type: "input", dx: (dest.x - me.x) / distance, dy: (dest.y - me.y) / distance });
  return true;
}

canvas.addEventListener("mousedown", (event) => {
  if (!me || me.dead || event.button !== 0) return;
  const point = mapPointFromMouse(event);
  if (activeRuneAim) {
    const aim = { ...activeRuneAim };
    cancelRuneAim();
    pendingMouseSkill = null;
    castRuneWithWalkOrImmediate(aim, point);
    canvas.focus();
    return;
  }
  const templeNpc = templeNpcAtPoint(point);
  if (templeNpc && Math.hypot(templeNpc.x - me.x, templeNpc.y - me.y) <= 280) {
    openTemplePanel(templeNpc);
    clickDestination = null;
    pendingMouseSkill = null;
    pendingRuneCast = null;
    canvas.focus();
    return;
  }
  const shopNpc = shopNpcAtPoint(point);
  if (shopNpc && Math.hypot(shopNpc.x - me.x, shopNpc.y - me.y) <= 280) {
    openShopPanel(shopNpc);
    clickDestination = null;
    pendingMouseSkill = null;
    pendingRuneCast = null;
    canvas.focus();
    return;
  }
  const clickedTarget = targetAtPoint(point, 42);
  if (clickedTarget) {
    combatTargetId = clickedTarget.id;
    clickDestination = null;
    pendingMouseSkill = null;
    pendingRuneCast = null;
    canvas.focus();
    return;
  }
  const clickedCorpse = corpseAtPoint(point, 36);
  if (clickedCorpse) {
    const dist = Math.hypot(clickedCorpse.x - me.x, clickedCorpse.y - me.y);
    if (dist <= 120) {
      openCorpsePanel(clickedCorpse);
      clickDestination = null;
    } else {
      setNavDestination(clickedCorpse, clickedCorpse.id);
    }
    pendingMouseSkill = null;
    pendingRuneCast = null;
    canvas.focus();
    return;
  }
  pendingMouseSkill = null;
  pendingRuneCast = null;
  setNavDestination(point);
  canvas.focus();
});

canvas.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  if (!me || me.dead) return;
  if (activeRuneAim) {
    cancelRuneAim();
    return;
  }
  const point = mapPointFromMouse(event);
  useSelectedSkillAt(point);
});

function movementVector() {
  let dx = 0;
  let dy = 0;
  if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
  if (keys.has("d") || keys.has("arrowright")) dx += 1;
  if (keys.has("w") || keys.has("arrowup")) dy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) dy += 1;
  return { dx, dy };
}

function sendInput() {
  if (!me || me.dead) return;
  const { dx, dy } = movementVector();
  const now = Date.now();
  if (dx || dy) {
    clickDestination = null;
    pendingMouseSkill = null;
    pendingRuneCast = null;
    if (transportMode === "http") {
      if (dx === lastSentDx && dy === lastSentDy && now - lastInputSentAt < 105) {
        return;
      }
      lastSentDx = dx;
      lastSentDy = dy;
      lastInputSentAt = now;
    }
    send({ type: "input", dx, dy });
    return;
  }
  if (processPendingRuneCast()) return;
  if (processPendingMouseSkill()) return;
  if (!clickDestination) {
    if (lastSentDx !== 0 || lastSentDy !== 0) {
      lastSentDx = 0;
      lastSentDy = 0;
      lastInputSentAt = now;
      send({ type: "input", dx: 0, dy: 0 });
    }
    return;
  }

  const currentTarget = { x: clickDestination.x, y: clickDestination.y };
  const distance = Math.hypot(currentTarget.x - me.x, currentTarget.y - me.y);

  if (distance <= 24 && clickDestination.waypoints && clickDestination.waypoints.length > 1) {
    clickDestination.waypoints.shift();
    clickDestination.x = clickDestination.waypoints[0].x;
    clickDestination.y = clickDestination.waypoints[0].y;
    clickDestination.lastDistance = Infinity;
    clickDestination.stalledSince = 0;
    return;
  }

  if (distance <= 14) {
    if (clickDestination.pendingCorpseId) {
      const corpse = (state.corpses || []).find((c) => c.id === clickDestination.pendingCorpseId);
      if (corpse) openCorpsePanel(corpse);
    }
    clickDestination = null;
    lastSentDx = 0;
    lastSentDy = 0;
    lastInputSentAt = now;
    send({ type: "input", dx: 0, dy: 0 });
    return;
  }
  if (clickDestination.lastMeX === undefined) {
    clickDestination.lastMeX = me.x;
    clickDestination.lastMeY = me.y;
    clickDestination.lastMovedAt = now;
  }
  const movedDist = Math.hypot(me.x - clickDestination.lastMeX, me.y - clickDestination.lastMeY);
  if (movedDist > 3.5) {
    clickDestination.lastMeX = me.x;
    clickDestination.lastMeY = me.y;
    clickDestination.lastMovedAt = now;
  } else if (now - clickDestination.lastMovedAt > 2200) {
    clickDestination = null;
    lastSentDx = 0;
    lastSentDy = 0;
    lastInputSentAt = now;
    send({ type: "input", dx: 0, dy: 0 });
    return;
  }
  clickDestination.lastDistance = distance;
  const moveDx = (clickDestination.x - me.x) / distance;
  const moveDy = (clickDestination.y - me.y) / distance;
  if (transportMode === "http") {
    if (now - lastInputSentAt < 105) return;
    lastInputSentAt = now;
    lastSentDx = moveDx;
    lastSentDy = moveDy;
  }
  send({ type: "input", dx: moveDx, dy: moveDy, destination: { x: clickDestination.x, y: clickDestination.y } });
}

function nearestMonster(range = 220) {
  const player = state.players.find((item) => item.id === me?.id) || me;
  if (!player) return null;
  return state.monsters
    .filter((monster) => monster.hp > 0 && Number(monster.floor || 1) === Number(player.floor || me?.floor || 1))
    .map((monster) => ({ monster, dist: Math.hypot(monster.x - player.x, monster.y - player.y) }))
    .filter((entry) => entry.dist < range)
    .sort((a, b) => a.dist - b.dist)[0]?.monster;
}

function nearestPvpPlayer(range = 220) {
  if (!me?.pvpEnabled || me.inSafeArea) return null;
  return state.players
    .filter((player) => player.id !== me.id && player.pvpEnabled && !player.dead && !player.inSafeArea && Number(player.floor || 1) === Number(me.floor || 1))
    .map((player) => ({ player, dist: Math.hypot(player.x - me.x, player.y - me.y) }))
    .filter((entry) => entry.dist <= range)
    .sort((a, b) => a.dist - b.dist)[0]?.player;
}

function nearestCombatTarget(range = 220) {
  const pvpTarget = nearestPvpPlayer(range);
  const monsterTarget = nearestMonster(range);
  if (!pvpTarget) return monsterTarget;
  if (!monsterTarget) return pvpTarget;
  const pvpDistance = Math.hypot(pvpTarget.x - me.x, pvpTarget.y - me.y);
  const monsterDistance = Math.hypot(monsterTarget.x - me.x, monsterTarget.y - me.y);
  return pvpDistance <= monsterDistance ? pvpTarget : monsterTarget;
}

function getActiveTarget() {
  if (!combatTargetId || !me || me.dead) return null;
  const candidates = [
    ...(state.monsters || []),
    ...(state.players || []),
  ];
  const target = candidates.find(
    (item) => item.id === combatTargetId && !item.dead && item.hp > 0 && Number(item.floor || 1) === Number(me.floor || 1)
  );
  if (!target) {
    combatTargetId = null;
    return null;
  }
  return target;
}

function attackNearest() {
  if (!me || me.dead || Date.now() - lastAttackAt < 280) return;
  lastAttackAt = Date.now();
  const target = getActiveTarget() || nearestCombatTarget(220);
  send({ type: "attack", attackId: target?.id });
}

function useSkill(key) {
  if (me?.dead) return;
  const skill = me?.skills?.find((item) => item.key === key);
  if (!skill) return;
  const target = skill.type === "self" ? null : (getActiveTarget() || nearestCombatTarget(skill.range || 220));
  send({ type: "skill", skillId: skill.id, targetId: target?.id });
}

function targetAtPoint(point, radius = 54) {
  const candidates = [
    ...(state.monsters || []).filter((monster) => monster.hp > 0 && Number(monster.floor || 1) === Number(me.floor || 1)),
    ...(state.players || []).filter((player) => player.id !== me.id && !player.dead && Number(player.floor || 1) === Number(me.floor || 1)),
  ];
  return candidates
    .map((target) => ({ target, distance: Math.hypot(target.x - point.x, target.y - point.y) }))
    .filter((entry) => entry.distance <= radius)
    .sort((a, b) => a.distance - b.distance)[0]?.target;
}

function useSelectedSkillAt(point) {
  const skill = me?.skills?.find((item) => item.key === selectedSkillKey) || me?.skills?.[0];
  if (!skill) return;
  const target = skill.type === "self" ? null : targetAtPoint(point) || nearestCombatTarget(skill.range || 220);
  if (skill.type === "self") {
    send({ type: "skill", skillId: skill.id });
    return;
  }
  const targetIsPlayer = target && "className" in target;
  if (targetIsPlayer && (!me.pvpEnabled || !target.pvpEnabled || me.inSafeArea || target.inSafeArea)) {
    send({ type: "skill", skillId: skill.id, targetId: target.id, targetX: point.x, targetY: point.y });
    return;
  }
  pendingMouseSkill = {
    skillId: skill.id,
    targetId: target?.id || "",
    targetX: point.x,
    targetY: point.y,
    range: Number(skill.range || 90),
    type: skill.type,
    setAt: Date.now(),
  };
  clickDestination = { x: target?.x ?? point.x, y: target?.y ?? point.y, setAt: Date.now(), lastDistance: Infinity, stalledSince: 0 };
  processPendingMouseSkill();
}

function processPendingMouseSkill() {
  if (!pendingMouseSkill || !me || me.dead) return false;
  if (Date.now() - pendingMouseSkill.setAt > 6000) {
    pendingMouseSkill = null;
    clickDestination = null;
    return false;
  }
  const target = pendingMouseSkill.targetId
    ? [...(state.monsters || []), ...(state.players || [])].find((item) => item.id === pendingMouseSkill.targetId && !item.dead && item.hp !== 0)
    : null;
  if (pendingMouseSkill.targetId && !target) {
    pendingMouseSkill = null;
    clickDestination = null;
    return false;
  }
  const point = target || { x: pendingMouseSkill.targetX, y: pendingMouseSkill.targetY };
  const distance = Math.hypot(point.x - me.x, point.y - me.y);
  const castDistance = Math.max(38, pendingMouseSkill.range - 12);
  if (distance <= castDistance) {
    send({ type: "input", dx: 0, dy: 0 });
    send({
      type: "skill",
      skillId: pendingMouseSkill.skillId,
      targetId: pendingMouseSkill.targetId,
      targetX: point.x,
      targetY: point.y,
    });
    pendingMouseSkill = null;
    clickDestination = null;
    return true;
  }
  clickDestination = { ...(clickDestination || {}), x: point.x, y: point.y };
  send({ type: "input", dx: (point.x - me.x) / distance, dy: (point.y - me.y) / distance });
  return true;
}

function getClientColliders(floor = 1, options = {}) {
  const city = activeSettlement();
  if (!city) return [];
  const left = city.x - city.width / 2;
  const right = city.x + city.width / 2;
  const top = city.y - city.height / 2;
  const bottom = city.y + city.height / 2;
  if (options.treatCityAsSolidBox) {
    return [{ x: left, y: top, width: city.width, height: city.height }];
  }
  const thickness = city.wallThickness || 28;
  const gateLeft = (city.gate?.x || city.x) - (city.gate?.width || 150) / 2;
  const gateRight = (city.gate?.x || city.x) + (city.gate?.width || 150) / 2;
  const colliders = [
    { x: left, y: top, width: city.width, height: thickness },
    { x: left, y: top, width: thickness, height: city.height },
    { x: right - thickness, y: top, width: thickness, height: city.height },
    { x: left, y: bottom - thickness, width: gateLeft - left, height: thickness },
    { x: gateRight, y: bottom - thickness, width: right - gateRight, height: thickness },
  ];
  if (globalThis.ASTERIA_REGIONS?.settlementBuildings) {
    const buildings = globalThis.ASTERIA_REGIONS.settlementBuildings(city);
    for (const b of buildings) {
      colliders.push({ x: b.x, y: b.y, width: b.width, height: b.height });
    }
  }
  const now = state.now || Date.now();
  for (const wall of state.magicWalls || []) {
    if (Number(wall.floor || 1) === Number(floor || 1) && wall.expiresAt > now) {
      const w = Number(wall.width || 40);
      const h = Number(wall.height || 40);
      colliders.push({ x: wall.x - w / 2, y: wall.y - h / 2, width: w, height: h });
    }
  }
  return colliders;
}

function pointCollidesWithObstacle(x, y, radius = 16, colliders = null) {
  const rects = colliders || getClientColliders(me?.floor || 1);
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    if (x + radius > r.x && x - radius < r.x + r.width &&
        y + radius > r.y && y - radius < r.y + r.height) {
      return true;
    }
  }
  return false;
}

function lineIntersectsBox(x1, y1, x2, y2, box, pad = 16) {
  const minX = box.x - pad;
  const maxX = box.x + box.width + pad;
  const minY = box.y - pad;
  const maxY = box.y + box.height + pad;

  if (Math.max(x1, x2) < minX || Math.min(x1, x2) > maxX ||
      Math.max(y1, y2) < minY || Math.min(y1, y2) > maxY) {
    return false;
  }

  const dx = x2 - x1;
  const dy = y2 - y1;
  let t0 = 0.04;
  let t1 = 0.96;
  const p = [-dx, dx, -dy, dy];
  const q = [x1 - minX, maxX - x1, y1 - minY, maxY - y1];

  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return false;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) {
        if (t > t1) return false;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return false;
        if (t < t1) t1 = t;
      }
    }
  }
  return t0 <= t1;
}

function isLineClear(x1, y1, x2, y2, colliders, pad = 16) {
  for (let i = 0; i < colliders.length; i++) {
    if (lineIntersectsBox(x1, y1, x2, y2, colliders[i], pad)) return false;
  }
  return true;
}

function findPath(start, goal, colliders, pad = 22) {
  if (isLineClear(start.x, start.y, goal.x, goal.y, colliders, pad)) {
    return [goal];
  }

  const maxW = Number(world.width || 4800) - 60;
  const maxH = Number(world.height || 3200) - 60;
  const inBounds = (pt) => pt.x >= 60 && pt.x <= maxW && pt.y >= 60 && pt.y <= maxH;
  const nodes = [start];
  const cornerPad = Math.max(30, pad + 12);
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    const pts = [
      { x: c.x - cornerPad, y: c.y - cornerPad },
      { x: c.x + c.width + cornerPad, y: c.y - cornerPad },
      { x: c.x + c.width + cornerPad, y: c.y + c.height + cornerPad },
      { x: c.x - cornerPad, y: c.y + c.height + cornerPad },
    ];
    for (const pt of pts) {
      if (inBounds(pt) && !pointCollidesWithObstacle(pt.x, pt.y, 16, colliders)) {
        nodes.push(pt);
      }
    }
  }
  const city = activeSettlement();
  if (city) {
    const gateWaypoints = [
      { x: city.x, y: city.y + city.height / 2 - 42 },
      { x: city.x, y: city.y + city.height / 2 + 44 },
      { x: city.x + 76, y: city.y + city.height / 2 + 68 },
      { x: city.x - 76, y: city.y + city.height / 2 + 68 },
    ];
    for (const pt of gateWaypoints) {
      if (!pointCollidesWithObstacle(pt.x, pt.y, 13, colliders)) {
        nodes.push(pt);
      }
    }
  }
  nodes.push(goal);

  const n = nodes.length;
  const startIndex = 0;
  const goalIndex = n - 1;

  const dist = new Array(n).fill(Infinity);
  const prev = new Array(n).fill(-1);
  const visited = new Uint8Array(n);
  dist[startIndex] = 0;

  for (let step = 0; step < n; step++) {
    let u = -1;
    let bestF = Infinity;
    for (let i = 0; i < n; i++) {
      if (!visited[i] && dist[i] < Infinity) {
        const h = Math.hypot(nodes[i].x - goal.x, nodes[i].y - goal.y);
        const f = dist[i] + h;
        if (f < bestF) {
          bestF = f;
          u = i;
        }
      }
    }
    if (u === -1 || u === goalIndex) break;
    visited[u] = 1;

    for (let v = 0; v < n; v++) {
      if (visited[v] || u === v) continue;
      if (isLineClear(nodes[u].x, nodes[u].y, nodes[v].x, nodes[v].y, colliders, pad)) {
        const edgeDist = Math.hypot(nodes[u].x - nodes[v].x, nodes[u].y - nodes[v].y);
        const alt = dist[u] + edgeDist;
        if (alt < dist[v]) {
          dist[v] = alt;
          prev[v] = u;
        }
      }
    }
  }

  if (dist[goalIndex] === Infinity) {
    if (pad > 12) return findPath(start, goal, colliders, 12);
    return [goal];
  }

  const path = [];
  let curr = goalIndex;
  while (curr !== -1) {
    path.push(nodes[curr]);
    curr = prev[curr];
  }
  path.reverse();

  if (path.length > 2) {
    const smoothed = [path[0]];
    let idx = 0;
    while (idx < path.length - 1) {
      let nextIdx = path.length - 1;
      while (nextIdx > idx + 1) {
        if (isLineClear(path[idx].x, path[idx].y, path[nextIdx].x, path[nextIdx].y, colliders, pad)) {
          break;
        }
        nextIdx--;
      }
      smoothed.push(path[nextIdx]);
      idx = nextIdx;
    }
    return smoothed.slice(1);
  }

  return path.slice(1);
}

function setNavDestination(target, pendingCorpseId = null, navOptions = {}) {
  if (!me) return;
  const colliders = getClientColliders(Number(me.floor || 1), navOptions);
  const start = { x: me.x, y: me.y };
  const goal = { x: target.x, y: target.y };
  const waypoints = findPath(start, goal, colliders);
  const prev = navOptions.preserveProgress && clickDestination ? clickDestination : null;
  clickDestination = {
    x: waypoints[0]?.x ?? goal.x,
    y: waypoints[0]?.y ?? goal.y,
    goalX: goal.x,
    goalY: goal.y,
    waypoints,
    pendingCorpseId,
    setAt: Date.now(),
    lastDistance: Infinity,
    stalledSince: 0,
    lastMeX: prev?.lastMeX ?? me.x,
    lastMeY: prev?.lastMeY ?? me.y,
    lastMovedAt: prev?.lastMovedAt ?? Date.now(),
  };
}

function getVisibleTargets(range = 520) {
  if (!me || me.dead) return [];
  const currentFloor = Number(me.floor || 1);
  const monsters = (state.monsters || [])
    .filter((m) => !m.dead && m.hp > 0 && Number(m.floor || 1) === currentFloor)
    .map((m) => ({
      id: m.id,
      name: m.type,
      kind: m.kind,
      elite: Boolean(m.elite),
      hp: m.hp,
      maxHp: m.maxHp,
      x: m.x,
      y: m.y,
      distance: Math.hypot(m.x - me.x, m.y - me.y),
      isPlayer: false,
    }))
    .filter((entry) => entry.distance <= range);

  let pvpEnemies = [];
  if (me.pvpEnabled && !me.inSafeArea) {
    pvpEnemies = (state.players || [])
      .filter((p) => p.id !== me.id && !p.dead && p.hp > 0 && p.pvpEnabled && Number(p.floor || 1) === currentFloor)
      .map((p) => ({
        id: p.id,
        name: p.name,
        kind: p.className,
        elite: false,
        hp: p.hp,
        maxHp: p.maxHp,
        x: p.x,
        y: p.y,
        distance: Math.hypot(p.x - me.x, p.y - me.y),
        isPlayer: true,
      }))
      .filter((entry) => entry.distance <= range);
  }

  return [...monsters, ...pvpEnemies].sort((a, b) => a.distance - b.distance);
}

function cycleBattleTarget() {
  const targets = getVisibleTargets();
  if (!targets.length) {
    combatTargetId = null;
    renderBattleList();
    return;
  }
  const currentIndex = targets.findIndex((t) => t.id === combatTargetId);
  const nextIndex = (currentIndex + 1) % targets.length;
  combatTargetId = targets[nextIndex].id;
  renderBattleList();
}

function battleHpColor(pct) {
  if (pct > 65) return "#2ecc71";
  if (pct > 30) return "#f1c40f";
  if (pct > 10) return "#e67e22";
  return "#e74c3c";
}

function renderBattleList() {
  if (!battleList || !battlePanel || battlePanel.classList.contains("hidden")) return;
  const targets = getVisibleTargets();
  if (battleCount) {
    battleCount.textContent = `${targets.length} alvo${targets.length === 1 ? "" : "s"}`;
  }
  if (!targets.length) {
    battleList.innerHTML = `<div class="battle-empty">Nenhum alvo próximo</div>`;
    return;
  }
  battleList.innerHTML = targets
    .map((target) => {
      const hpPct = Math.max(0, Math.min(100, Math.round((target.hp / target.maxHp) * 100)));
      const color = battleHpColor(hpPct);
      const isLocked = target.id === combatTargetId;
      const icon = target.isPlayer ? "⚔️" : (target.elite ? "👑" : "💀");
      const title = `${target.name}${target.elite ? " (Elite)" : ""}`;
      return `
        <div class="battle-row ${isLocked ? "target-locked" : ""}" data-target-id="${target.id}" title="${escapeHtml(title)} - ${target.hp}/${target.maxHp} HP">
          <span class="battle-icon">${icon}</span>
          <div class="battle-info">
            <span class="battle-name">${escapeHtml(target.name)}${target.elite ? " ⭐" : ""}</span>
            <div class="battle-hp-bar">
              <span style="width:${hpPct}%; background:${color}"></span>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

battleList?.addEventListener("click", (event) => {
  const row = event.target.closest(".battle-row");
  if (!row) return;
  const targetId = row.dataset.targetId;
  combatTargetId = combatTargetId === targetId ? null : targetId;
  renderBattleList();
});

function corpseAtPoint(point, radius = 36) {
  if (!state.corpses || !me) return null;
  const currentFloor = Number(me.floor || 1);
  return state.corpses.find(
    (c) => Number(c.floor || 1) === currentFloor && Math.hypot(c.x - point.x, c.y - point.y) <= radius
  );
}

function openCorpsePanel(corpse) {
  if (!corpse) return;
  activeCorpseId = corpse.id;
  corpsePanel.classList.remove("hidden");
  renderCorpsePanel();
}

function closeCorpsePanel() {
  activeCorpseId = null;
  corpsePanel.classList.add("hidden");
}

function renderCorpsePanel() {
  if (!activeCorpseId || !corpsePanel || corpsePanel.classList.contains("hidden")) return;
  const corpse = (state.corpses || []).find((c) => c.id === activeCorpseId);
  if (!corpse) {
    closeCorpsePanel();
    return;
  }
  corpseTitle.textContent = `Despojos: ${corpse.monsterType}`;
  corpseGold.textContent = `${corpse.gold || 0}🪙`;

  const items = corpse.items || [];
  if (!items.length && !corpse.gold) {
    corpseItemsGrid.innerHTML = `<div style="grid-column: 1 / -1; font-size: 10px; color: #7d8783; font-style: italic; text-align: center; padding: 12px 0;">Corpo vazio</div>`;
    lootAllButton.disabled = true;
    lootAllButton.style.opacity = "0.5";
    return;
  }

  lootAllButton.disabled = false;
  lootAllButton.style.opacity = "1";

  if (!items.length) {
    corpseItemsGrid.innerHTML = `<div style="grid-column: 1 / -1; font-size: 10px; color: #d6b45e; text-align: center; padding: 12px 0;">Apenas ouro restante</div>`;
    return;
  }

  corpseItemsGrid.innerHTML = items
    .map((item) => {
      const rarityClass = item.rarity ? `rarity-${item.rarity.toLowerCase()}` : "rarity-comum";
      const iconMarkup = globalThis.ASTERIA_ITEMS?.markup
        ? globalThis.ASTERIA_ITEMS.markup(item, "inventory-atlas-icon")
        : `<span class="inventory-icon">${escapeHtml(item.icon || "📦")}</span>`;
      const qtyBadge = item.qty && Number(item.qty) > 1 ? `<span class="inventory-qty">${item.qty}</span>` : "";
      return `
        <div class="inventory-slot ${rarityClass}" data-corpse-item-uid="${item.uid}" title="${escapeHtml(item.name)} (Clique para recolher)">
          ${iconMarkup}
          ${qtyBadge}
        </div>
      `;
    })
    .join("");
}

closeCorpseButton?.addEventListener("click", closeCorpsePanel);

lootAllButton?.addEventListener("click", () => {
  if (!activeCorpseId) return;
  send({ type: "loot_corpse", corpseId: activeCorpseId, takeAll: true });
});

corpseItemsGrid?.addEventListener("click", (event) => {
  const slot = event.target.closest("[data-corpse-item-uid]");
  if (!slot || !activeCorpseId) return;
  send({ type: "loot_corpse", corpseId: activeCorpseId, itemUid: slot.dataset.corpseItemUid });
});

corpseGold?.parentElement?.addEventListener("click", () => {
  if (!activeCorpseId) return;
  send({ type: "loot_corpse", corpseId: activeCorpseId, lootGold: true });
});

function checkActiveCorpseDistance() {
  if (!activeCorpseId || !me) return;
  const corpse = (state.corpses || []).find((c) => c.id === activeCorpseId);
  if (!corpse || Number(corpse.floor || 1) !== Number(me.floor || 1) || Math.hypot(corpse.x - me.x, corpse.y - me.y) > 170) {
    closeCorpsePanel();
  }
}

function drawCorpse(corpse) {
  const p = toScreen(corpse);
  if (p.x < -60 || p.x > canvas.width + 60 || p.y < -60 || p.y > canvas.height + 60) return;

  const hasLoot = (corpse.gold || 0) > 0 || (corpse.items && corpse.items.length > 0);
  const isSelected = activeCorpseId === corpse.id;

  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 4, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = corpse.elite ? "#8c6b2d" : "#5a5048";
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, 14, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = corpse.elite ? "#d4af37" : "#2d2621";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.strokeStyle = "#ded5c5";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(p.x - 6, p.y - 2);
  ctx.lineTo(p.x + 6, p.y + 2);
  ctx.moveTo(p.x - 4, p.y + 3);
  ctx.lineTo(p.x + 4, p.y - 3);
  ctx.stroke();

  if (hasLoot) {
    const pulse = 0.8 + 0.2 * Math.sin(Date.now() / 250);
    ctx.fillStyle = "#ffd666";
    ctx.beginPath();
    ctx.arc(p.x + 8, p.y - 8, 4 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#b38600";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.font = "bold 9px Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("💰", p.x + 8, p.y - 12);
  }

  if (isSelected) {
    ctx.strokeStyle = "#ffe066";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 20, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const dist = me ? Math.hypot(corpse.x - me.x, corpse.y - me.y) : 999;
  if (dist < 140 || isSelected) {
    ctx.font = "bold 9px Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillText(corpse.monsterType, p.x + 1, p.y - 17);
    ctx.fillStyle = hasLoot ? "#ffeb99" : "#a89f91";
    ctx.fillText(corpse.monsterType, p.x, p.y - 18);
  }

  ctx.restore();
}

function renderTopBars() {
  if (!me) return;
  const hpPct = Math.max(0, Math.min(100, (me.hp / me.maxHp) * 100));
  const mpPct = Math.max(0, Math.min(100, ((me.mana || 0) / (me.maxMana || 1)) * 100));
  document.querySelector(".top-bar.hp").style.setProperty("--value", `${hpPct}%`);
  document.querySelector(".top-bar.mp").style.setProperty("--value", `${mpPct}%`);
  hpLabel.textContent = `${me.hp} / ${me.maxHp}`;
  mpLabel.textContent = `${me.mana || 0} / ${me.maxMana || 0}`;
}

function renderHud() {
  if (!me) return;
  const style = classStyles[me.className] || classStyles.Guardião;
  const rescueLeft = Math.max(0, Math.ceil((Number(me.rescueAvailableAt || 0) - Date.now()) / 1000));
  const rescueLabel = rescueLeft ? `Resgate disponível em ${rescueLeft}s` : "Resgate de emergência";
  const pvpLock = Number(me.pvpLockSeconds || 0);
  const pvpLabel = me.pvpEnabled ? (pvpLock ? `PvP ativo · ${pvpLock}s` : (me.inSafeArea ? "PvP armado · cidade protegida" : "Desativar PvP")) : "Ativar PvP";
    const lvl = Math.max(1, Number(me.level || 1));
    const nextXp = Number(me.xpToNext || Math.round(50 + (lvl - 1) * 45 + Math.pow(lvl - 1, 2) * 14));
    const xpPct = Math.min(100, Math.max(0, Math.round(((me.xp || 0) / nextXp) * 100)));
    heroCard.innerHTML = `
    <div class="hero-top">
      <div class="hero-avatar atlas-avatar" data-class="${escapeHtml(me.className)}"></div>
      <div>
        <h2 style="margin:0">${escapeHtml(me.name)}</h2>
        <p class="muted" style="margin:4px 0 0">${escapeHtml(me.className)} · Nível ${me.level}</p>
      </div>
    </div>
    <div class="stat-line">Vida ${me.hp}/${me.maxHp}<div class="bar"><span style="width:${(me.hp / me.maxHp) * 100}%; background: linear-gradient(90deg, var(--green), ${style.accent})"></span></div></div>
    <div class="stat-line">Escudo ${me.shield || 0}<div class="bar"><span style="width:${Math.min(100, (me.shield || 0) * 2)}%; background: linear-gradient(90deg, var(--cyan), ${style.color})"></span></div></div>
    <div class="stat-line">XP ${me.xp}/${nextXp}<div class="bar"><span style="width:${xpPct}%; background: linear-gradient(90deg, var(--gold), ${style.color})"></span></div></div>
    <p style="margin: 12px 0 0">🪙 Ouro: ${me.gold} · 🛡️ Defesa: ${me.defense ?? (me.proficiencies?.defense?.level || 1)} · 🙏 ${(me.blessings || []).length}/5 · 🎒 ${(me.inventory || []).length}/24 · 🏆 ${(me.achievements || []).length} · ✦ ${me.talentPoints || 0}</p>
    <div class="conditions">${renderConditions(me.conditions || [])}</div>
    <div class="floor-switch" aria-label="Andares">
      <span>Andar</span>
      ${[1, 2, 3, 4, 5, 6].map((fl) => {
        const floorCfg = (world.floors || []).find((f) => Number(f.id) === fl);
        const reqLvl = floorCfg?.reqLevel || 1;
        const isLocked = Number(me.level || 1) < reqLvl;
        const isActive = Number(me.floor || 1) === fl;
        const title = isLocked ? `Andar ${fl} · Requer Nv. ${reqLvl}` : (floorCfg?.name || `Andar ${fl}`);
        return `<button type="button" class="floor-button ${isActive ? "active" : ""} ${isLocked ? "floor-locked" : ""}" data-floor="${fl}" title="${escapeHtml(title)}">${fl}${isLocked ? "🔒" : ""}</button>`;
      }).join("")}
    </div>
    <button type="button" class="bot-toggle ${botActive ? "active" : ""}">🤖 ${botActive ? `Bot Ativo · ${escapeHtml(botStatus)}` : "Ligar Bot [Z]"}</button>
    <button type="button" class="pvp-toggle ${me.pvpEnabled ? "active" : ""}">⚔️ ${pvpLabel}</button>
    <small class="pvp-help">Ambos precisam ativar. A cidade continua sem dano.</small>
    <button type="button" class="rescue-button" ${rescueLeft ? "disabled" : ""}>${rescueLabel}</button>
    <div class="equipment-line"><span>Equipado</span><div class="equipment-chips">${renderEquipment(me.equipment || {})}</div></div>
  `;
}

function totalItems(items) {
  return items.reduce((sum, item) => sum + Number(item.qty || 1), 0);
}

function renderConditions(conditions) {
  if (!conditions.length) return `<span class="condition">⚪ Normal</span>`;
  return conditions.map((item) => `<span class="condition" title="${escapeHtml(item.text || "")}">${escapeHtml(item.icon)} ${escapeHtml(item.name)}</span>`).join("");
}

function renderEquipment(equipment) {
  const equipped = Object.values(equipment).filter(Boolean);
  if (!equipped.length) return `<span class="equipment-empty">nenhum</span>`;
  return equipped
    .map((item) => `<span class="equipment-chip" title="${escapeHtml(item.name)}">${globalThis.ASTERIA_ITEMS?.markup(item, "equipment-atlas-icon") || escapeHtml(item.icon || "◌")}</span>`)
    .join("");
}

function renderChat(force = false) {
  if (!chatLog) return;
  const combined = [...(state.chat || []), ...localChatMessages]
    .filter((message) => (Number(message.at || 0) >= chatClearedBefore) && (activeChatChannel === "all" || message.channel === activeChatChannel))
    .sort((a, b) => Number(a.at || 0) - Number(b.at || 0));
  const recent = combined.slice(-45);
  const last = recent[recent.length - 1];
  const sig = `${activeChatChannel}::${chatClearedBefore}::${recent.length}::${last?.id || last?.at || 0}::${last?.text || ""}`;
  if (!force && sig === lastRenderedChatSig) return;
  lastRenderedChatSig = sig;

  const nearBottom = chatLog.scrollHeight - chatLog.scrollTop - chatLog.clientHeight < 42;
  chatLog.innerHTML = recent.map((message) => {
    const time = new Date(message.at || Date.now()).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    const rawKind = message.name === "Bot" ? "bot" : message.kind;
    const kind = ["player", "system", "pvp", "bot"].includes(rawKind) ? rawKind : "system";
    const isSelf = kind === "player" && me && message.name === me.name;
    return `<div class="chat-message ${kind}${isSelf ? " is-self" : ""}"><time>${time}</time><strong>${escapeHtml(message.name)}:</strong><span>${escapeHtml(message.text)}</span></div>`;
  }).join("") || `<div class="chat-empty">Nenhuma mensagem neste canal. Pressione Enter para conversar.</div>`;
  if (force || nearBottom || recent.length <= 6) {
    chatLog.scrollTop = chatLog.scrollHeight;
  }
}

function formatTime(at) {
  if (!at) return "agora";
  return new Date(at).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function renderProgress() {
  if (!me || progressPanel.classList.contains("hidden")) return;
  const stats = me.stats || {};
  progressSummary.innerHTML = `
    <div class="progress-stat"><strong>${me.level}</strong><span>Nível</span></div>
    <div class="progress-stat"><strong>${stats.kills || 0}</strong><span>Abates</span></div>
    <div class="progress-stat"><strong>${stats.itemsFound || 0}</strong><span>Itens achados</span></div>
    <div class="progress-stat"><strong>${stats.deaths || 0}</strong><span>Quedas</span></div>
  `;
  achievementList.innerHTML = `<p class="eyebrow small">Conquistas</p>` + (me.achievements || []).slice(0, 8).map((item) => `
    <div class="achievement"><strong>🏆 ${escapeHtml(item.name)}</strong><span>${escapeHtml(item.text)} · ${formatTime(item.at)}</span></div>
  `).join("");
  historyList.innerHTML = `<p class="eyebrow small">Histórico recente</p>` + (me.history || []).slice(0, 10).map((item) => `
    <div class="history-entry"><strong>${escapeHtml(item.text)}</strong><span>${escapeHtml(item.type)} · ${formatTime(item.at)}</span></div>
  `).join("");
}

function renderQuests() {
  if (!me || questsPanel.classList.contains("hidden")) return;
  questTabs?.querySelectorAll("[data-quest-tab]").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.questTab === activeQuestTab);
  });
  if (activeQuestTab === "tasks") {
    const ht = me.huntingTasks || { tasks: [], taskPoints: 0, bossKills: 0, activeTaskId: null };
    if (questIntro) {
      questIntro.textContent = "Tasks repetíveis de caça: conclua para ganhar XP, ouro, Pontos de Task e Selos para invocar o Boss do andar (fora da cidade).";
    }
    if (taskSummary) {
      taskSummary.classList.remove("hidden");
      taskSummary.innerHTML = `<span>🎯 Pontos de Task: <strong>${Number(ht.taskPoints || 0)}</strong></span><span>👹 Bosses abatidos: <strong>${Number(ht.bossKills || 0)}</strong></span>`;
    }
    const tasks = Array.isArray(ht.tasks) ? ht.tasks : [];
    questList.innerHTML = tasks.map((task) => {
      const pct = task.active ? Math.min(100, (Number(task.progress || 0) / Number(task.target || 1)) * 100) : 0;
      const levelOk = Number(me.level || 1) >= Number(task.minLevel || 1);
      const canSummon = Number(task.bossTokens || 0) > 0 && Number(me.floor || 1) === Number(task.floor || 1) && !me.inSafeArea;
      const statusText = task.completed
        ? "Task concluída! Resgate para receber o Selo do Boss."
        : task.active
          ? `Ativa · ${task.progress}/${task.target}`
          : levelOk
            ? `Disponível · Nv. ${task.minLevel}+`
            : `Requer Nível ${task.minLevel}`;
      const primaryAction = task.completed
        ? `<button type="button" data-claim-task="1">🏆 Resgatar (+${task.reward.points} pts &amp; Selo Boss)</button>`
        : task.active
          ? `<button type="button" data-cancel-task="1" class="ghost-button">Cancelar Task</button>`
          : `<button type="button" data-start-task="${escapeHtml(task.id)}" ${!levelOk ? "disabled" : ""}>Aceitar Task</button>`;
      const bossButton = Number(task.bossTokens || 0) > 0
        ? `<button type="button" class="boss-summon-btn" data-summon-boss="${escapeHtml(task.id)}" ${!canSummon ? "disabled" : ""} title="${canSummon ? `Invocar ${escapeHtml(task.bossName)} neste andar` : `Vá ao Andar ${task.floor} fora da cidade para invocar`}">👹 Invocar ${escapeHtml(task.bossName)} (${task.bossTokens})</button>`
        : "";
      return `<article class="quest-entry ${task.completed ? "complete" : ""}">
        <div class="quest-heading"><span class="quest-floor">Andar ${task.floor}</span><strong>${escapeHtml(task.title)}</strong></div>
        <p>${escapeHtml(task.description)}</p>
        <div class="quest-meter"><span style="width:${pct}%"></span></div>
        <div class="quest-status"><span>${escapeHtml(statusText)}</span><small>+${task.reward.xp} XP · +${task.reward.gold}g · +${task.reward.points} pts</small></div>
        <div class="task-badge-row"><span>Boss: <strong>${escapeHtml(task.bossName)}</strong></span><span>Concluída ${Number(task.completedCount || 0)}x · Selos: ${Number(task.bossTokens || 0)}</span></div>
        <div class="task-actions">${primaryAction}${bossButton}</div>
      </article>`;
    }).join("") || `<p class="muted">As tasks serão carregadas ao reconectar.</p>`;
    return;
  }
  if (taskSummary) taskSummary.classList.add("hidden");
  if (questIntro) {
    questIntro.textContent = "Cada andar possui uma missão própria. Conclua o objetivo e resgate a recompensa aqui.";
  }
  const quests = me.quests || [];
  questList.innerHTML = quests.map((quest) => {
    const pct = Math.min(100, (Number(quest.progress || 0) / Number(quest.target || 1)) * 100);
    const status = quest.claimed ? "Recompensa resgatada" : quest.completed ? "Pronta para resgatar" : `Em andamento · ${quest.progress}/${quest.target}`;
    const rewardItem = quest.reward?.qty ? ` · ${quest.reward.qty} item(ns)` : "";
    return `<article class="quest-entry ${quest.completed ? "complete" : ""} ${quest.claimed ? "claimed" : ""}">
      <div class="quest-heading"><span class="quest-floor">Andar ${quest.floor}</span><strong>${escapeHtml(quest.title)}</strong></div>
      <p>${escapeHtml(quest.description)}</p>
      <div class="quest-meter"><span style="width:${pct}%"></span></div>
      <div class="quest-status"><span>${escapeHtml(status)}</span><small>+${quest.reward.xp} XP · +${quest.reward.gold} ouro${rewardItem}</small></div>
      <button type="button" data-quest-id="${escapeHtml(quest.id)}" ${!quest.completed || quest.claimed ? "disabled" : ""}>${quest.claimed ? "Concluída" : quest.completed ? "Resgatar recompensa" : `Progresso ${quest.progress}/${quest.target}`}</button>
    </article>`;
  }).join("") || `<p class="muted">As quests serão carregadas ao reconectar.</p>`;
}

function renderShopItem(item, mode, disabled = false) {
  const icon = globalThis.ASTERIA_ITEMS?.markup(item, "shop-item-icon") || `<span class="item-icon">${escapeHtml(item.icon || "◌")}</span>`;
  const price = mode === "buy" ? Number(item.price || 0) : Number(item.sellValue || 0);
  const effects = [
    item.bonus,
    item.heal ? `+${item.heal} vida` : "",
    item.manaHeal ? `+${item.manaHeal} mana` : "",
    item.shield ? `+${item.shield} escudo` : "",
    item.goldValue ? `${item.goldValue} ouro` : "",
  ].filter(Boolean).join(" · ");
  const action = mode === "buy"
    ? `<button type="button" data-buy-item="${escapeHtml(item.id)}" ${disabled ? "disabled" : ""}>Comprar · ${price} ouro</button>`
    : `<button type="button" data-sell-item="${escapeHtml(item.uid || item.id)}">Vender · ${price} ouro</button>`;
  return `<article class="shop-row rarity-${escapeHtml(item.rarity || "comum")}">
    <div class="shop-row-icon">${icon}</div>
    <div class="shop-row-body">
      <strong>${escapeHtml(item.name)} ${mode === "sell" ? `<small>x${Number(item.qty || 1)}</small>` : ""}</strong>
      <span>${escapeHtml(item.kind || "item")} · ${escapeHtml(item.rarity || "comum")}</span>
      <p>${escapeHtml(effects || item.text || "Item de mercado.")}</p>
    </div>
    ${action}
  </article>`;
}

function renderShop() {
  if (!me || shopPanel.classList.contains("hidden")) return;
  const nearby = nearestShopNpc(280);
  const npc = (state.npcs || []).find((item) => item.id === activeShopNpcId) || nearby;
  if (npc?.id && npc.id !== activeShopNpcId) activeShopNpcId = npc.id;
  shopGold.textContent = Number(me.gold || 0);
  shopTabs?.querySelectorAll("[data-shop-tab]").forEach((tab) => tab.classList.toggle("active", tab.dataset.shopTab === activeShopTab));
  if (!npc || Math.hypot(npc.x - me.x, npc.y - me.y) > 280 || Number(npc.floor || 1) !== Number(me.floor || 1)) {
    shopTitle.textContent = "Loja";
    shopList.innerHTML = `<div class="shop-empty">Aproxime-se de um NPC mercador para comprar e vender itens.</div>`;
    return;
  }
  shopTitle.textContent = `${npc.name} · ${npc.role}`;
  if (activeShopTab === "sell") {
    const sellable = (me.inventory || []).filter((item) => Number(item.sellValue || 0) > 0);
    const quickLoot = sellable.filter((item) => isClientQuickSellLoot(item));
    const quickTotal = quickLoot.reduce((sum, item) => sum + Number(item.sellValue || 0) * Math.max(1, Number(item.qty || 1)), 0);
    const quickButtonHtml = quickLoot.length
      ? `<button type="button" class="sell-all-loot-btn" data-sell-all-loot="1">💰 Vender todos os loots (${quickLoot.length}) · +${quickTotal} ouro</button>`
      : "";
    shopList.innerHTML = sellable.length
      ? `${quickButtonHtml}${sellable.map((item) => renderShopItem(item, "sell")).join("")}`
      : `<div class="shop-empty">Sua mochila não tem itens vendáveis.</div>`;
    return;
  }
  const offers = npc.shopItems || [];
  shopList.innerHTML = offers.length
    ? offers.map((item) => renderShopItem(item, "buy", Number(me.gold || 0) < Number(item.price || 0))).join("")
    : `<div class="shop-empty">Este NPC ainda não tem itens cadastrados.</div>`;
}

function renderTemple() {
  if (!me || !templePanel || templePanel.classList.contains("hidden")) return;
  const nearby = nearestTempleNpc(280);
  const npc = (state.npcs || []).find((entry) => entry.id === activeTempleNpcId && entry.temple) || nearby;
  if (npc?.id && npc.id !== activeTempleNpcId) activeTempleNpcId = npc.id;
  if (templeGold) templeGold.textContent = Number(me.gold || 0);

  const catalog = me.blessingCatalog || [
    { id: "lunar-grace", name: "Graça Lunar", icon: "🌙", description: "Reduz em 20% a perda de XP e ouro ao cair em combate." },
    { id: "verdant-roots", name: "Raízes Profundas", icon: "🌿", description: "Reduz em 20% a perda de XP e ouro ao cair em combate." },
    { id: "ash-ward", name: "Égide das Cinzas", icon: "🛡️", description: "Reduz em 20% a perda de XP e ouro ao cair em combate." },
    { id: "crypt-soul", name: "Chama Espiritual", icon: "🕯️", description: "Reduz em 20% a perda de XP e ouro ao cair em combate." },
    { id: "astral-spark", name: "Centelha Astral", icon: "✨", description: "Reduz em 20% a perda de XP e ouro ao cair em combate." },
  ];
  const activeBlessings = new Set(me.blessings || []);
  const unitCost = Number(me.blessingCost || Math.max(40, Math.round(30 + Number(me.level || 1) * 25)));
  const missingCount = catalog.filter((b) => !activeBlessings.has(b.id)).length;
  const totalCost = missingCount * unitCost;
  const hasAol = me.equipment?.amuleto?.id === "amulet-of-loss";

  if (templeSummary) {
    templeSummary.innerHTML = `<strong>Bênçãos ativas: ${activeBlessings.size}/5</strong> · Proteção: <strong>${activeBlessings.size * 20}%</strong>${hasAol ? " · 📿 AoL equipado" : ""}<br><small>Com 5/5 bênçãos, você não perde XP nem ouro ao cair (as bênçãos são consumidas ao salvar sua alma).</small>`;
  }

  const inRange = npc && Math.hypot(npc.x - me.x, npc.y - me.y) <= 280 && Number(npc.floor || 1) === Number(me.floor || 1);
  if (!inRange) {
    if (templeTitle) templeTitle.textContent = "Altar de Bênçãos";
    if (templeList) {
      templeList.innerHTML = `<div class="shop-empty">Aproxime-se do guardião do Templo do seu andar (ex.: Anciã Mira ao norte da Vila Lunar) e clique nele ou pressione T.</div>`;
    }
    return;
  }

  if (templeTitle) templeTitle.textContent = `${npc.name} · ${npc.role}`;
  const allButtonHtml = missingCount > 0
    ? `<button type="button" class="temple-bless-all" data-buy-blessing="all" ${Number(me.gold || 0) < totalCost ? "disabled" : ""}>🙏 Receber ${missingCount} Bênção(ões) Restantes · ${totalCost} ouro</button>`
    : `<button type="button" class="temple-bless-all" disabled>✨ Alma totalmente protegida (5/5 Bênçãos)</button>`;

  const rowsHtml = catalog.map((b) => {
    const owned = activeBlessings.has(b.id);
    const canAfford = Number(me.gold || 0) >= unitCost;
    return `
      <article class="temple-row ${owned ? "blessed" : ""}">
        <div class="temple-row-icon">${escapeHtml(b.icon)}</div>
        <div class="temple-row-body">
          <strong>${escapeHtml(b.name)}</strong>
          <small>${escapeHtml(b.description)}</small>
        </div>
        ${owned
          ? `<button type="button" disabled>✓ Ativa</button>`
          : `<button type="button" data-buy-blessing="${escapeHtml(b.id)}" ${!canAfford ? "disabled" : ""}>${unitCost}g</button>`}
      </article>
    `;
  }).join("");

  if (templeList) {
    templeList.innerHTML = `${allButtonHtml}${rowsHtml}`;
  }
}

let lastDepotSignature = "";
let lastForgeSignature = "";

function depotSignature() {
  if (!me) return "";
  const depotSig = (me.depot || []).map((i) => `${i.uid || i.id}:${i.qty || 1}:${i.refineLevel || 0}`).join("|");
  const bagSig = (me.inventory || []).map((i) => `${i.uid || i.id}:${i.qty || 1}:${i.refineLevel || 0}`).join("|");
  return `${me.inSafeArea ? 1 : 0}::${depotSig}::${bagSig}`;
}

function renderDepot(force = false) {
  if (!me || !depotPanel || depotPanel.classList.contains("hidden")) return;
  const sig = depotSignature();
  if (!force && sig === lastDepotSignature) return;
  lastDepotSignature = sig;
  const depotItems = Array.isArray(me.depot) ? me.depot : [];
  const depotLimit = Number(me.depotLimit || 60);
  const bagItems = Array.isArray(me.inventory) ? me.inventory : [];
  if (depotSlotsLabel) {
    depotSlotsLabel.textContent = `${depotItems.length}/${depotLimit}`;
  }
  if (depotStatusEl) {
    depotStatusEl.textContent = me.inSafeArea
      ? "Você está em área segura da cidade. Clique para guardar ou retirar itens (salvo no servidor)."
      : "⚠️ Entre na área segura de uma cidade (Vila Lunar, Santuário ou Posto) para mover itens do Baú.";
  }
  const disabledAttr = me.inSafeArea ? "" : " disabled";
  if (depotGrid) {
    depotGrid.innerHTML = depotItems.length
      ? depotItems.map((item) => {
          const uid = escapeHtml(item.uid || item.id);
          const icon = globalThis.ASTERIA_ITEMS?.markup(item, "equipment-atlas-icon") || escapeHtml(item.icon || "📦");
          const qty = Number(item.qty || 1) > 1 ? `<span class="depot-qty">x${Number(item.qty)}</span>` : "";
          return `<button type="button" class="depot-slot" data-depot-uid="${uid}"${disabledAttr} title="${escapeHtml(item.name)}">${icon}${qty}</button>`;
        }).join("")
      : `<div class="shop-empty" style="grid-column:1/-1">Seu Baú Seguro está vazio.</div>`;
  }
  if (depotBagGrid) {
    depotBagGrid.innerHTML = bagItems.length
      ? bagItems.map((item) => {
          const uid = escapeHtml(item.uid || item.id);
          const icon = globalThis.ASTERIA_ITEMS?.markup(item, "equipment-atlas-icon") || escapeHtml(item.icon || "🎒");
          const qty = Number(item.qty || 1) > 1 ? `<span class="depot-qty">x${Number(item.qty)}</span>` : "";
          return `<button type="button" class="depot-slot" data-bag-uid="${uid}"${disabledAttr} title="${escapeHtml(item.name)}">${icon}${qty}</button>`;
        }).join("")
      : `<div class="shop-empty" style="grid-column:1/-1">Sua mochila está vazia.</div>`;
  }
}

function countClientMaterial(itemId) {
  return (me?.inventory || [])
    .filter((entry) => entry && entry.id === itemId)
    .reduce((sum, entry) => sum + Math.max(1, Number(entry.qty || 1)), 0);
}

function forgeSignature() {
  if (!me) return "";
  const eqSig = Object.entries(me.equipment || {}).map(([s, i]) => `${s}:${i?.uid || ""}:${i?.refineLevel || 0}`).join("|");
  const bagSig = (me.inventory || []).map((i) => `${i.uid || i.id}:${i.qty || 1}:${i.refineLevel || 0}`).join("|");
  return `${me.inSafeArea ? 1 : 0}::${me.gold || 0}::${eqSig}::${bagSig}`;
}

function renderForge(force = false) {
  if (!me || !forgePanel || forgePanel.classList.contains("hidden")) return;
  const sig = forgeSignature();
  if (!force && sig === lastForgeSignature) return;
  lastForgeSignature = sig;
  if (forgeGold) forgeGold.textContent = Number(me.gold || 0);
  const shardCount = countClientMaterial("rune-shard");
  const oriCount = countClientMaterial("oriharukon-dust");
  const lacCount = countClientMaterial("lac-dust");
  if (forgeMaterials) {
    forgeMaterials.innerHTML = `
      <span>🔷 Frag. Rúnico: <strong>${shardCount}</strong></span>
      <span>✨ Oriharucon: <strong>${oriCount}</strong></span>
      <span>🌟 Lác: <strong>${lacCount}</strong></span>
    `;
  }
  if (forgeStatusEl) {
    forgeStatusEl.textContent = me.inSafeArea
      ? "Você está na área segura da cidade. Em caso de falha, o equipamento mantém o nível atual."
      : "⚠️ Entre na área segura de uma cidade para usar a Forja de Equipamentos.";
  }
  const recipes = Array.isArray(me.forgeRecipes) ? me.forgeRecipes : [];
  const equipped = Object.entries(me.equipment || {})
    .filter(([, item]) => item && item.kind === "equipamento")
    .map(([slot, item]) => ({ item, source: `Equipado (${slot})` }));
  const inBag = (me.inventory || [])
    .filter((item) => item && item.kind === "equipamento")
    .map((item) => ({ item, source: "Mochila" }));
  const entries = [...equipped, ...inBag];
  if (!forgeList) return;
  if (!entries.length) {
    forgeList.innerHTML = `<div class="shop-empty">Nenhum equipamento equipado ou na mochila para aprimorar.</div>`;
    return;
  }
  forgeList.innerHTML = entries.map(({ item, source }) => {
    const level = Number(item.refineLevel || 0);
    const recipe = recipes[level] || null;
    const icon = globalThis.ASTERIA_ITEMS?.markup(item, "equipment-atlas-icon") || escapeHtml(item.icon || "⚔️");
    if (!recipe) {
      return `
        <article class="forge-row">
          <div class="forge-row-top">
            <div class="forge-row-title">${icon}<span>${escapeHtml(item.name)}</span><span class="forge-tier-badge">+${level} MÁX</span></div>
            <small>${escapeHtml(source)}</small>
          </div>
          <div class="forge-row-meta"><span>${escapeHtml(item.bonus || "")}</span><span>Nível máximo atingido</span></div>
        </article>
      `;
    }
    const hasPrimary = countClientMaterial(recipe.materialId) >= Number(recipe.materialQty || 1);
    const hasAlt = recipe.altMaterialId && countClientMaterial(recipe.altMaterialId) >= Number(recipe.altMaterialQty || 1);
    const hasGold = Number(me.gold || 0) >= Number(recipe.gold || 0);
    const canForge = Boolean(me.inSafeArea && hasGold && (hasPrimary || hasAlt));
    const chancePct = Math.round(Number(recipe.chance || 0) * 100);
    return `
      <article class="forge-row">
        <div class="forge-row-top">
          <div class="forge-row-title">${icon}<span>${escapeHtml(item.name)}</span><span class="forge-tier-badge">+${level} → +${recipe.nextLevel}</span></div>
          <small>${escapeHtml(source)}</small>
        </div>
        <div class="forge-row-meta"><span>${escapeHtml(item.bonus || "")}</span><span>Chance: <strong>${chancePct}%</strong></span></div>
        <div class="forge-row-meta"><span>Custo: ${recipe.gold}g + ${escapeHtml(recipe.materialLabel)}</span></div>
        <button type="button" class="forge-btn" data-forge-uid="${escapeHtml(item.uid)}" ${canForge ? "" : "disabled"}>🔨 Forjar para +${recipe.nextLevel}</button>
      </article>
    `;
  }).join("");
}

function renderMarket() {
  if (!me || !marketPanel || marketPanel.classList.contains("hidden")) return;
  if (marketGold) marketGold.textContent = Number(me.gold || 0);
  if (marketSearchInput) {
    marketSearchInput.classList.toggle("hidden", activeMarketTab !== "browse");
  }
  if (marketStatusEl) {
    marketStatusEl.textContent = me.inSafeArea
      ? "Você está em área segura da cidade. Anúncios são salvos no Supabase (taxa de 5% ao vender)."
      : "⚠️ Entre na área segura de uma cidade para comprar ou anunciar itens no Market.";
  }
  if (!marketList) return;
  if (activeMarketTab === "sell") {
    const items = Array.isArray(me.inventory) ? me.inventory : [];
    if (!items.length) {
      marketList.innerHTML = `<div class="shop-empty">Sua mochila está vazia.</div>`;
      return;
    }
    marketList.innerHTML = items.map((item) => {
      const icon = globalThis.ASTERIA_ITEMS?.markup(item, "equipment-atlas-icon") || escapeHtml(item.icon || "📦");
      const tier = Number(item.refineLevel || 0) > 0 ? `<span class="forge-tier-badge">+${Number(item.refineLevel)}</span>` : "";
      const qty = Number(item.qty || 1) > 1 ? ` x${Number(item.qty)}` : "";
      const suggested = Math.max(10, Number(item.sellValue || 10) * 2 * Math.max(1, Number(item.qty || 1)));
      return `
        <article class="forge-row">
          <div class="forge-row-top">
            <div class="forge-row-title">${icon}<span>${escapeHtml(item.name)}${qty}</span>${tier}</div>
            <small>${escapeHtml(item.rarity || "")}</small>
          </div>
          ${item.bonus ? `<div class="forge-row-meta"><span>${escapeHtml(item.bonus)}</span></div>` : ""}
          <div class="market-sell-controls">
            <input type="number" class="market-price-input" min="1" max="1000000" value="${suggested}" />
            <button type="button" class="forge-btn" data-market-list="${escapeHtml(item.uid)}" ${me.inSafeArea ? "" : "disabled"}>🏪 Anunciar</button>
          </div>
        </article>
      `;
    }).join("");
    return;
  }

  const q = (marketSearchInput?.value || "").trim().toLowerCase();
  const filtered = (marketListingsCache || []).filter((entry) => {
    if (!q) return true;
    const name = String(entry.item?.name || "").toLowerCase();
    const seller = String(entry.sellerName || "").toLowerCase();
    const kind = String(entry.item?.kind || "").toLowerCase();
    return name.includes(q) || seller.includes(q) || kind.includes(q);
  });
  if (!filtered.length) {
    marketList.innerHTML = `<div class="shop-empty">Nenhum anúncio encontrado no Market. Seja o primeiro a anunciar!</div>`;
    return;
  }
  marketList.innerHTML = filtered.map((entry) => {
    const item = entry.item || {};
    const icon = globalThis.ASTERIA_ITEMS?.markup(item, "equipment-atlas-icon") || escapeHtml(item.icon || "📦");
    const tier = Number(item.refineLevel || 0) > 0 ? `<span class="forge-tier-badge">+${Number(item.refineLevel)}</span>` : "";
    const qty = Number(item.qty || 1) > 1 ? ` x${Number(item.qty)}` : "";
    const isMine = entry.sellerName === me.name;
    const canBuy = Boolean(me.inSafeArea && !isMine && Number(me.gold || 0) >= Number(entry.price || 0));
    const actionBtn = isMine
      ? `<button type="button" class="ghost-button" data-market-cancel="${escapeHtml(entry.id)}" ${me.inSafeArea ? "" : "disabled"}>↩️ Cancelar anúncio</button>`
      : `<button type="button" class="forge-btn" data-market-buy="${escapeHtml(entry.id)}" ${canBuy ? "" : "disabled"}>💰 Comprar por ${Number(entry.price || 0)}g</button>`;
    return `
      <article class="forge-row">
        <div class="forge-row-top">
          <div class="forge-row-title">${icon}<span>${escapeHtml(item.name || "Item")}${qty}</span>${tier}</div>
          <strong style="color:#ffd666;font-size:11px;">${Number(entry.price || 0)}g</strong>
        </div>
        <div class="forge-row-meta"><span>Vendedor: <strong>${escapeHtml(entry.sellerName || "Viajante")}</strong></span><span>${escapeHtml(item.bonus || item.kind || "")}</span></div>
        ${actionBtn}
      </article>
    `;
  }).join("");
}

function renderParty() {
  if (!me || !partyPanel || partyPanel.classList.contains("hidden")) return;
  const party = me.party || { inParty: false, members: [], pendingInvite: null, maxSize: 4 };
  if (partyInviteBanner) {
    if (party.pendingInvite) {
      partyInviteBanner.classList.remove("hidden");
      partyInviteBanner.innerHTML = `
        <article class="forge-row" style="border-color:#d4a648;margin-bottom:6px;">
          <div class="forge-row-top">
            <div class="forge-row-title"><span>📨 Convite de <strong>${escapeHtml(party.pendingInvite.leaderName)}</strong></span></div>
          </div>
          <div class="task-actions">
            <button type="button" class="forge-btn" data-party-accept="1">✓ Aceitar</button>
            <button type="button" class="ghost-button" data-party-decline="1">✕ Recusar</button>
          </div>
        </article>
      `;
    } else {
      partyInviteBanner.classList.add("hidden");
      partyInviteBanner.innerHTML = "";
    }
  }
  if (partyMembersEl) {
    if (!party.inParty) {
      partyMembersEl.innerHTML = `
        <button type="button" class="forge-btn" data-party-create="1">👥 Criar Grupo (até ${Number(party.maxSize || 4)} jogadores)</button>
      `;
    } else {
      const membersHtml = (party.members || []).map((m) => {
        const hpPct = Math.max(0, Math.min(100, Math.round((Number(m.hp || 0) / Math.max(1, Number(m.maxHp || 1))) * 100)));
        const crown = m.isLeader ? "👑 " : "";
        const kickBtn = party.isLeader && m.id !== me.id
          ? `<button type="button" class="ghost-button" data-party-kick="${escapeHtml(m.id)}">Remover</button>`
          : "";
        return `
          <article class="forge-row">
            <div class="forge-row-top">
              <div class="forge-row-title"><span>${crown}${escapeHtml(m.name)}</span><span class="forge-tier-badge">Nv. ${m.level}</span></div>
              <small>${escapeHtml(m.className)} · Andar ${m.floor}</small>
            </div>
            <div class="party-hp-bar"><span style="width:${hpPct}%"></span></div>
            <div class="forge-row-meta"><span>HP: ${m.hp}/${m.maxHp}${m.dead ? " (Caído)" : ""}</span>${kickBtn}</div>
          </article>
        `;
      }).join("");
      partyMembersEl.innerHTML = `${membersHtml}<button type="button" class="ghost-button" data-party-leave="1" style="margin-top:4px;">↩️ Sair do Grupo</button>`;
    }
  }
  if (partyNearbyEl) {
    const memberSet = new Set((party.members || []).map((m) => m.id));
    const others = (state.players || []).filter((p) => p && p.id !== me.id && !memberSet.has(p.id));
    if (!others.length) {
      partyNearbyEl.innerHTML = `<div class="shop-empty">Nenhum outro aventureiro próximo no momento.</div>`;
    } else {
      const canInvite = !party.inParty || (party.isLeader && (party.members || []).length < Number(party.maxSize || 4));
      partyNearbyEl.innerHTML = others.map((p) => `
        <article class="forge-row">
          <div class="forge-row-top">
            <div class="forge-row-title"><span>${escapeHtml(p.name)}</span><span class="forge-tier-badge">Nv. ${Number(p.level || 1)}</span></div>
            <small>${escapeHtml(p.className || "")} · Andar ${Number(p.floor || 1)}</small>
          </div>
          <button type="button" class="forge-btn" data-party-invite="${escapeHtml(p.id)}" ${canInvite ? "" : "disabled"}>+ Convidar para Grupo</button>
        </article>
      `).join("");
    }
  }
}

function renderDeathPanel() {
  if (!deathPenaltySummary || !me?.dead) return;
  const report = me.lastDeathReport;
  if (!report) {
    deathPenaltySummary.textContent = "Retorne ao Círculo Lunar e visite o Templo para proteger sua alma com Bênçãos.";
    return;
  }
  if (report.protectedBy === "blessings") {
    deathPenaltySummary.textContent = "🙏 Suas 5 Bênçãos protegeram sua alma! Você não perdeu XP nem ouro (renove suas bênçãos no Templo).";
  } else if (report.protectedBy === "aol") {
    deathPenaltySummary.textContent = "📿 Seu Amuleto da Perda partiu-se ao cair, protegendo 100% do seu XP e ouro!";
  } else if (report.protectedBy === "newbie" || report.protectedBy === "immune") {
    deathPenaltySummary.textContent = "✨ Proteção de iniciante ativa: nenhuma perda de XP ou ouro.";
  } else if (report.xpLost > 0 || report.goldLost > 0) {
    const partialNote = report.blessingsUsed > 0 ? ` (${report.blessingsUsed}/5 bênçãos reduziram a perda)` : " (0/5 bênçãos)";
    deathPenaltySummary.textContent = `⚠️ Penalidade de queda: -${report.xpLost || 0} XP e -${report.goldLost || 0} ouro${partialNote}. Visite o Templo para comprar Bênçãos!`;
  } else {
    deathPenaltySummary.textContent = "Você não sofreu perdas nesta queda. Visite o Templo para manter suas Bênçãos em dia.";
  }
}

function inventorySignature() {
  if (!me) return "";
  const items = (me.inventory || []).map((item) => [
    item.uid || item.id,
    item.id,
    item.qty || 1,
    item.name,
    item.sellValue || 0,
    item.heal || 0,
    item.manaHeal || 0,
    item.shield || 0,
    item.goldValue || 0,
  ].join(":")).join("|");
  const equipment = Object.entries(me.equipment || {})
    .map(([slot, item]) => `${slot}:${item?.uid || item?.id || ""}`)
    .sort()
    .join("|");
  return `${me.gold || 0}::${items}::${equipment}`;
}

function isClientQuickSellLoot(item) {
  if (!item) return false;
  if (item.kind === "equipamento" || item.slot || item.equipSlot) return false;
  if (item.kind === "consumível" || item.kind === "consumivel" || item.kind === "runa" || item.kind === "refinação") return false;
  if (item.runeType || item.id === "blank-rune" || item.id === "rune-shard") return false;
  return item.kind === "troféu" || item.kind === "material" || item.kind === "loot" || item.kind === "tesouro" || item.category === "loot" || !item.usable;
}

function renderInventory(force = false) {
  if (!me || inventoryPanel.classList.contains("hidden")) return;
  const signature = inventorySignature();
  if (!force && signature === lastInventorySignature) return;
  lastInventorySignature = signature;
  const items = me.inventory || [];
  const invLimit = Number(me.inventoryLimit || 48);
  inventoryGold.textContent = me.gold || 0;
  if (inventorySlotsLabel) inventorySlotsLabel.textContent = `${items.length}/${invLimit}`;
  if (inventoryQuickSellBtn) {
    const quickLoot = items.filter((it) => isClientQuickSellLoot(it));
    const totalQty = quickLoot.reduce((sum, it) => sum + Math.max(1, Number(it.qty || 1)), 0);
    const totalGold = quickLoot.reduce((sum, it) => sum + Number(it.sellValue || 0) * Math.max(1, Number(it.qty || 1)), 0);
    inventoryQuickSellBtn.disabled = totalQty === 0;
    inventoryQuickSellBtn.textContent = totalQty > 0 ? `💰 Vender loots (${totalQty}) · +${totalGold}g` : "💰 Sem loots p/ vender";
  }
  renderEquipmentSlots();
  inventoryGrid.innerHTML = Array.from({ length: invLimit }, (_, index) => {
    const item = items[index];
    if (!item) return `<div class="item-slot"></div>`;
    const effects = [
      item.bonus,
      item.heal ? `Restaura ${item.heal} de vida` : "",
      item.manaHeal ? `Restaura ${item.manaHeal} de mana` : "",
      item.shield ? `Concede ${item.shield} de escudo` : "",
      item.goldValue ? `Contém ${item.goldValue} de ouro` : "",
    ].filter(Boolean);
    const action = item.usable || item.kind === "equipamento" ? "Clique para usar ou equipar" : "Item de coleta";
    return `
    <button class="item-slot rarity-${escapeHtml(item.rarity || "comum")}" data-uid="${escapeHtml(item.uid || item.id)}" aria-label="${escapeHtml(item.name)}">
        ${globalThis.ASTERIA_ITEMS?.markup(item, "item-icon") || `<span class="item-icon">${escapeHtml(item.icon || "◌")}</span>`}
        <span class="item-name">${escapeHtml(item.name)}</span>
        <span class="item-qty">x${item.qty || 1}</span>
        <span class="item-tooltip" role="tooltip">
          <strong>${escapeHtml(item.name)}</strong>
          <small>${escapeHtml(item.kind || "item")} · ${escapeHtml(item.rarity || "comum")}</small>
          <span>${escapeHtml(item.text || "Item encontrado nas terras de Asteria.")}</span>
          ${effects.length ? `<b>${escapeHtml(effects.join(" · "))}</b>` : ""}
          <em>Valor de venda: ${Number(item.sellValue || 0)} ouro</em>
          <i>${escapeHtml(action)} · Botão direito: vender ou descartar</i>
        </span>
      </button>`;
  }).join("");
}

function renderEquipmentSlots() {
  const equipment = me?.equipment || {};
  document.querySelectorAll(".equip-slot").forEach((slot) => {
    const key = slot.dataset.slot;
    const item = equipment[key];
    slot.classList.toggle("filled", Boolean(item));
    slot.innerHTML = item
      ? `${globalThis.ASTERIA_ITEMS?.markup(item, "equip-icon") || `<span class="equip-icon">${escapeHtml(item.icon || "◌")}</span>`}<span>${escapeHtml(item.name)}</span>`
      : slot.dataset.slot;
  });
  const paperDoll = document.querySelector(".paper-doll");
  if (paperDoll && globalThis.ASTERIA_ITEMS) paperDoll.innerHTML = globalThis.ASTERIA_ITEMS.paperDoll(me);
}

function skillIcon(skill) {
  const icons = {
    slash: "⚔️", bulwark: "🛡️", taunt: "💥",
    spark: "✨", nova: "🔮", mend: "🌀",
    arrow: "🏹", volley: "☄️", roll: "💨",
    smite: "🌟", radiance: "☀️", heal: "➕",
  };
  return icons[skill.id] || "✦";
}

function statRow(label, value, pct = null) {
  const meter = pct == null ? "" : `<div class="skill-meter"><span style="width:${Math.max(0, Math.min(100, pct))}%"></span></div>`;
  return `<div class="skill-row-stat"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong>${meter}</div>`;
}

function renderSkillsPanel() {
  if (!me || skillsPanel.classList.contains("hidden")) return;
  const stats = me.stats || {};
  const proficiencyLabels = { melee: "Combate", distance: "Distância", magic: "Magia", defense: "Defesa" };
  const proficiencyRows = Object.entries(me.proficiencies || {}).map(([key, skill]) => {
    const target = 24 + Number(skill.level || 1) * 16;
    return statRow(proficiencyLabels[key] || key, `Nv. ${skill.level || 1}`, (Number(skill.xp || 0) / target) * 100);
  }).join("");
  const attributes = me.attributes || {};
  const attributeRows = [
    ["power", "Poder", "+2 dano por ponto"],
    ["vitality", "Vitalidade", "+8 vida por ponto"],
    ["focus", "Foco", "+6 mana por ponto"],
    ["resilience", "Resistência", "+1 redução por ponto"],
  ].map(([key, label, description]) => `<div class="attribute-row"><div><strong>${label} · ${Number(attributes[key] || 0)}</strong><small>${description}</small></div><button type="button" data-attribute="${key}" ${(me.talentPoints || 0) <= 0 || Number(attributes[key] || 0) >= 50 ? "disabled" : ""} aria-label="Adicionar ponto em ${label}">+</button></div>`).join("");
  skillsList.innerHTML = `
    <div class="skill-section-title">Status</div>
    ${statRow("Level", me.level, Math.min(100, (me.xp / (me.level * 40)) * 100))}
    ${statRow("Experience", me.xp)}
    ${statRow("Hit Points", `${me.hp}/${me.maxHp}`, (me.hp / me.maxHp) * 100)}
    ${statRow("Mana", `${me.mana || 0}/${me.maxMana || 0}`, ((me.mana || 0) / (me.maxMana || 1)) * 100)}
    ${statRow("Defesa", me.defense ?? (me.proficiencies?.defense?.level || 1))}
    ${statRow("Gold", me.gold)}
    ${statRow("Slots da mochila", `${(me.inventory || []).length}/${Number(me.inventoryLimit || 48)}`)}
    ${statRow("Speed", me.conditions?.some((c) => c.id === "speed") ? "Rápido" : "Normal")}
    ${statRow("Pontos de maestria", me.talentPoints || 0)}
    <div class="skill-points-summary"><strong>${me.talentPoints || 0}</strong><span>pontos disponíveis</span></div>
    <div class="skill-section-title">Distribuição manual</div>
    ${attributeRows}
    <div class="skill-section-title">Proficiências por uso</div>
    ${proficiencyRows || statRow("Treinamento", "Use ataques e habilidades")}
    <div class="skill-section-title">Histórico de progressão</div>
    ${statRow("Kills", stats.kills || 0)}
    ${statRow("Elite Kills", stats.eliteKills || 0)}
    ${statRow("Deaths", stats.deaths || 0)}
    ${statRow("Items Found", stats.itemsFound || 0)}
    ${statRow("Achievements", (me.achievements || []).length)}
  `;
}

function renderSkillbar() {
  if (!me?.skills) return;
  const now = state.now || Date.now();
  const primarySlots = me.skills.map((skill) => ({ type: "skill", skill }));
  const runeSlots = RUNE_HOTBAR_SLOTS.map((runeMeta) => ({
    type: "rune",
    runeMeta,
    qty: inventoryRuneCount(runeMeta.runeId),
  }));
  const utilitySlots = [
    { type: "utility", key: "I", name: "Inventário", icon: "🎒", hint: "Abrir mochila" },
    { type: "utility", key: "T", name: "Templo", icon: "🙏", hint: "Bênçãos do Templo" },
    { type: "utility", key: "H", name: "Histórico", icon: "📜", hint: "Conquistas" },
    { type: "utility", key: "Esc", name: "Fechar", icon: "↩️", hint: "Cancelar mira / fechar janela" },
    { type: "utility", key: "F1", name: "HUD", icon: "👁️", hint: "Alternar HUD" },
  ];
  const slots = [...primarySlots, ...runeSlots, ...utilitySlots];
  while (slots.length < 14) slots.push({ type: "empty" });

  const runeCooldownLeft = Math.max(0, Number(me.runeCooldownUntil || 0) - now);

  skillbar.innerHTML = slots.map((slot, index) => {
    if (slot.type === "empty") return `<div class="skill-button empty"><span class="skill-key">${index + 1}</span></div>`;
    if (slot.type === "utility") return `
      <div class="skill-button utility" title="${escapeHtml(slot.hint)}">
        <span class="skill-key">${escapeHtml(slot.key)}</span>
        <span class="skill-icon">${escapeHtml(slot.icon)}</span>
        <span class="skill-name">${escapeHtml(slot.name)}</span>
        <span class="skill-mana">atalho</span>
      </div>`;
    if (slot.type === "rune") {
      const meta = slot.runeMeta;
      const isAiming = activeRuneAim?.runeId === meta.runeId;
      const hasQty = slot.qty > 0;
      return `
        <div class="skill-button rune-slot ${runeCooldownLeft ? "cooling" : ""} ${hasQty ? "ready" : "empty-rune"} ${isAiming ? "aiming" : ""}" data-rune-id="${escapeHtml(meta.runeId)}" title="${escapeHtml(meta.fullName)} (${slot.qty} na mochila) · Clique ou aperte ${meta.key} para mirar; aperte ${meta.key} 2x p/ disparo rápido">
          <span class="skill-key">${escapeHtml(meta.key)}</span>
          <span class="skill-icon">${escapeHtml(meta.icon)}</span>
          <span class="skill-name">${escapeHtml(meta.name)}</span>
          <span class="rune-qty-badge">x${slot.qty}</span>
          ${runeCooldownLeft ? `<div class="skill-cooldown"><strong>${(runeCooldownLeft / 1000).toFixed(1)}</strong></div>` : ""}
        </div>`;
    }

    const skill = slot.skill;
    const left = Math.max(0, (me.cooldowns?.[skill.id] || 0) - now);
    const manaOk = (me.mana || 0) >= (skill.mana || 0);
    return `
      <div class="skill-button ${left ? "cooling" : ""} ${manaOk ? "ready" : "no-mana"} ${selectedSkillKey === skill.key ? "selected" : ""}" data-skill-key="${skill.key}" title="Clique para selecionar; botão direito no mapa para usar">
        <span class="skill-key">${skill.key}</span>
        <span class="skill-icon">${skillIcon(skill)}</span>
        <span class="skill-name">${escapeHtml(skill.name)}</span>
        <span class="skill-mana">${skill.mana || 0} MP</span>
        ${left ? `<div class="skill-cooldown"><strong>${(left / 1000).toFixed(1)}</strong></div>` : ""}
      </div>`;
  }).join("");
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[char]);
}

function toScreen(entity) {
  return { x: entity.x - camera.x, y: entity.y - camera.y };
}

function drawWorld() {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const targetBufW = Math.floor(rect.width * ratio);
  const targetBufH = Math.floor(rect.height * ratio);
  if (canvas.width < 2 || canvas.height < 2 || (targetBufW >= 2 && (Math.abs(canvas.width - targetBufW) > 1 || Math.abs(canvas.height - targetBufH) > 1))) {
    resize(true);
  }
  const width = Math.max(1, rect.width || canvas.width / ratio || window.innerWidth);
  const height = Math.max(1, rect.height || canvas.height / ratio || window.innerHeight);
  const player = state.players?.find((item) => item.id === me?.id) || me || world.spawn || { x: 1200, y: 820 };
  const worldWidth = Number(world.width || 4800);
  const worldHeight = Number(world.height || 3200);
  const px = Number.isFinite(player.x) ? player.x : worldWidth / 2;
  const py = Number.isFinite(player.y) ? player.y : worldHeight / 2;

  const targetCameraX = Math.max(0, Math.min(worldWidth - width, px - width / 2));
  const targetCameraY = Math.max(0, Math.min(worldHeight - height, py - height / 2));
  const cameraDistance = Math.hypot(targetCameraX - camera.x, targetCameraY - camera.y);
  if (!camera.initialized || cameraDistance > 360) {
    camera.x = targetCameraX;
    camera.y = targetCameraY;
    camera.initialized = true;
  } else {
    camera.x += (targetCameraX - camera.x) * 0.2;
    camera.y += (targetCameraY - camera.y) * 0.2;
  }

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#1f4b38");
  gradient.addColorStop(0.52, "#123321");
  gradient.addColorStop(1, "#091a17");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  try {
    drawGroundDetails();
    drawPaths();
    drawCobbleCamp();
    drawGrid(width, height);
    drawMouseDestination();
    drawPortals();
    drawRockBorders();
    drawCitadelWalls();
    drawSafeArea();
    const isNearRoadFn = typeof window.ASTERIA_IS_NEAR_ROAD === "function" ? window.ASTERIA_IS_NEAR_ROAD : null;
    const sortedDecor = [
      ...decor.filter((item) => !isNearRoadFn || !isNearRoadFn(item.x, item.y, 62)),
      ...activeSettlementDecor(),
    ].sort((a, b) => a.y - b.y);
    sortedDecor.forEach(drawDecor);
    drawLandmarks();
    state.effects?.forEach(drawEffectUnder);
    drawMagicWalls();
    (state.corpses || []).filter((corpse) => Number(corpse.floor || 1) === Number(me?.floor || 1)).forEach((corpse) => { try { drawCorpse(corpse); } catch (error) { console.warn("Corpse draw failed", error); } });
    (state.npcs || []).filter((npc) => Number(npc.floor || 1) === Number(me?.floor || 1)).forEach((npc) => { try { drawNpc(npc); } catch (error) { console.warn("NPC draw failed", error); } });
    (state.monsters || []).filter((monster) => Number(monster.floor || 1) === Number(me?.floor || 1)).forEach((monster) => { try { drawMonster(monster); } catch (error) { console.warn("Monster draw failed", error); } });
    (state.players || []).filter((playerItem) => Number(playerItem.floor || 1) === Number(me?.floor || 1)).forEach((playerItem) => { try { drawPlayer(playerItem); } catch (error) { console.warn("Player draw failed", error); } });
    state.effects?.forEach(drawEffectOver);
    if (typeof window.drawLandmarkLabels === "function") window.drawLandmarkLabels();
    drawRuneCrosshair();
    drawVignette(width, height);
    drawMinimap();
  } catch (error) {
    console.error("Falha ao desenhar mundo", error);
    ctx.fillStyle = "#1f4b38";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#d8d0c4";
    ctx.font = "14px Verdana, sans-serif";
    ctx.fillText("Render recuperado - atualize com Ctrl+F5 se persistir.", 24, 32);
  }
}

function drawMinimap() {
  if (!minimapCtx || !world.width) return;
  const w = minimapCanvas.width;
  const h = minimapCanvas.height;
  minimapCtx.clearRect(0, 0, w, h);
  minimapCtx.fillStyle = "#1c5b2f";
  minimapCtx.fillRect(0, 0, w, h);
  minimapCtx.fillStyle = "#777";
  const city = activeSettlement();
  if (city) minimapCtx.fillRect(((city.x - city.width / 2) / world.width) * w, ((city.y - city.height / 2) / world.height) * h, (city.width / world.width) * w, (city.height / world.height) * h);
  minimapCtx.fillStyle = "#e84b4b";
  state.monsters?.forEach((monster) => {
    if (monster.hp <= 0 || Number(monster.floor || 1) !== Number(me?.floor || 1)) return;
    minimapCtx.fillRect((monster.x / world.width) * w, (monster.y / world.height) * h, 2, 2);
  });
  minimapCtx.fillStyle = "#5be7ff";
  const nowMinimap = state.now || Date.now();
  (state.magicWalls || []).forEach((wall) => {
    if (wall.expiresAt <= nowMinimap || Number(wall.floor || 1) !== Number(me?.floor || 1)) return;
    minimapCtx.fillRect((wall.x / world.width) * w - 1.5, (wall.y / world.height) * h - 1.5, 3, 3);
  });
  minimapCtx.fillStyle = "#45e45d";
  state.players?.forEach((player) => {
    if (Number(player.floor || 1) !== Number(me?.floor || 1)) return;
    minimapCtx.fillRect((player.x / world.width) * w - 2, (player.y / world.height) * h - 2, 4, 4);
  });
}

function drawMagicWalls() {
  const now = state.now || Date.now();
  const currentFloor = Number(me?.floor || 1);
  for (const wall of state.magicWalls || []) {
    if (Number(wall.floor || 1) !== currentFloor || wall.expiresAt <= now) continue;
    const p = toScreen(wall);
    const w = Number(wall.width || 40);
    const h = Number(wall.height || 40);
    const secsLeft = Math.max(1, Math.ceil((wall.expiresAt - now) / 1000));
    const pulse = 0.72 + 0.28 * Math.sin(performance.now() / 180);

    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.fillRect(p.x - w / 2 + 3, p.y - h / 2 + 5, w, h);

    const grad = ctx.createLinearGradient(p.x - w / 2, p.y - h / 2 - 8, p.x + w / 2, p.y + h / 2);
    grad.addColorStop(0, "#66e3ff");
    grad.addColorStop(0.5, "#3a7bd5");
    grad.addColorStop(1, "#22294a");
    ctx.fillStyle = grad;
    roundRect(p.x - w / 2, p.y - h / 2 - 4, w, h + 4, 5);
    ctx.fill();

    ctx.strokeStyle = `rgba(180, 245, 255, ${pulse})`;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = `rgba(255, 232, 140, ${0.55 * pulse})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(p.x - 10, p.y - 6);
    ctx.lineTo(p.x, p.y - 14);
    ctx.lineTo(p.x + 10, p.y - 6);
    ctx.lineTo(p.x, p.y + 4);
    ctx.closePath();
    ctx.stroke();

    ctx.font = "bold 9.5px Consolas, Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(8, 12, 18, 0.85)";
    ctx.fillText(`${secsLeft}s`, p.x + 1, p.y - h / 2 - 8);
    ctx.fillStyle = secsLeft <= 4 ? "#ff9580" : "#aef4ff";
    ctx.fillText(`${secsLeft}s`, p.x, p.y - h / 2 - 9);
    ctx.restore();
  }
}

function drawRuneCrosshair() {
  if (!activeRuneAim || !me || me.dead) return;
  const meScreen = toScreen(me);
  const range = Number(activeRuneAim.range || 220);

  ctx.save();
  ctx.strokeStyle = "rgba(255, 219, 112, 0.28)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(meScreen.x, meScreen.y, range, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  if (!mouseWorldState.inside) {
    ctx.restore();
    return;
  }

  let aimPoint = { x: mouseWorldState.x, y: mouseWorldState.y };
  if (activeRuneAim.runeType === "mwall") {
    aimPoint = {
      x: Math.round(mouseWorldState.x / 40) * 40,
      y: Math.round(mouseWorldState.y / 40) * 40,
    };
  }
  const dist = Math.hypot(aimPoint.x - me.x, aimPoint.y - me.y);
  const inRange = dist <= range;
  const cursorScreen = toScreen(aimPoint);

  if (activeRuneAim.runeType === "gfb") {
    const radius = Number(activeRuneAim.radius || 105);
    ctx.fillStyle = inRange ? "rgba(255, 110, 35, 0.18)" : "rgba(255, 65, 65, 0.12)";
    ctx.strokeStyle = inRange ? "rgba(255, 165, 60, 0.85)" : "rgba(255, 90, 90, 0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cursorScreen.x, cursorScreen.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (activeRuneAim.runeType === "mwall") {
    const blocked = pointCollidesWithObstacle(aimPoint.x, aimPoint.y, 16);
    const valid = inRange && !blocked && !me.inSafeArea;
    ctx.fillStyle = valid ? "rgba(90, 225, 255, 0.25)" : "rgba(255, 75, 75, 0.25)";
    ctx.strokeStyle = valid ? "#7ceeff" : "#ff6b6b";
    ctx.lineWidth = 2;
    roundRect(cursorScreen.x - 20, cursorScreen.y - 20, 40, 40, 4);
    ctx.fill();
    ctx.stroke();
  } else if (activeRuneAim.runeType === "sd") {
    const hovered = targetAtPoint(aimPoint, 54);
    if (hovered) {
      const hs = toScreen(hovered);
      ctx.strokeStyle = "#d580ff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(hs.x, hs.y - 12, 26, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (activeRuneAim.runeType === "uh") {
    const ally = playerAtPoint(aimPoint, 52) || me;
    const as = toScreen(ally);
    ctx.strokeStyle = "#6bd4ff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(as.x, as.y - 10, 26, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = inRange ? "#ffe580" : "#ff7b7b";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(cursorScreen.x, cursorScreen.y, 11, 0, Math.PI * 2);
  ctx.moveTo(cursorScreen.x - 16, cursorScreen.y);
  ctx.lineTo(cursorScreen.x + 16, cursorScreen.y);
  ctx.moveTo(cursorScreen.x, cursorScreen.y - 16);
  ctx.lineTo(cursorScreen.x, cursorScreen.y + 16);
  ctx.stroke();

  ctx.restore();
}

function drawGrid(width, height) {
  ctx.strokeStyle = "rgba(255,255,255,0.012)";
  ctx.lineWidth = 1;
  const size = 120;
  for (let x = -camera.x % size; x < width; x += size) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = -camera.y % size; y < height; y += size) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

function drawMouseDestination() {
  if (!clickDestination) return;

  if (clickDestination.waypoints && clickDestination.waypoints.length > 1 && me) {
    ctx.save();
    ctx.strokeStyle = "rgba(255, 214, 92, 0.4)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    const p0 = toScreen(me);
    ctx.moveTo(p0.x, p0.y);
    for (const wp of clickDestination.waypoints) {
      const p = toScreen(wp);
      ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  const point = toScreen(clickDestination);
  const pulse = 0.55 + Math.sin(performance.now() / 120) * 0.2;
  ctx.save();
  ctx.strokeStyle = `rgba(255, 214, 92, ${pulse})`;
  ctx.fillStyle = "rgba(255, 214, 92, 0.12)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(point.x, point.y, 10 + pulse * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(point.x - 5, point.y);
  ctx.lineTo(point.x + 5, point.y);
  ctx.moveTo(point.x, point.y - 5);
  ctx.lineTo(point.x, point.y + 5);
  ctx.stroke();
  ctx.restore();
}

function drawGroundDetails() {
  for (const pebble of groundPebbles) {
    const p = toScreen(pebble);
    if (p.x < -10 || p.y < -10 || p.x > window.innerWidth + 10 || p.y > window.innerHeight + 10) continue;
    ctx.fillStyle = pebble.color;
    ctx.fillRect(p.x, p.y, pebble.r, pebble.r);
  }
}

function drawCobbleCamp() {
  const city = activeSettlement() || { x: 1180, y: 840, width: 780, height: 510, theme: "lunar" };
  const town = { x: city.x - city.width / 2, y: city.y - city.height / 2, width: city.width, height: city.height };
  const origin = toScreen(town);
  const rect = canvas.getBoundingClientRect();
  const viewW = Math.max(1, rect.width || window.innerWidth);
  const viewH = Math.max(1, rect.height || window.innerHeight);

  if (origin.x + town.width < -20 || origin.y + town.height < -20 || origin.x > viewW + 20 || origin.y > viewH + 20) {
    return;
  }

  const cityThemes = {
    lunar: { mortar: "#3c4344", plaza: ["#7d7d74", "#72756e", "#87867d", "#767a73"], street: ["#6d675d", "#63615a", "#766e63", "#67635b"], block: ["#586164", "#4f585b", "#616a6c", "#545d60"], trim: "rgba(186,176,144,0.45)" },
    forest: { mortar: "#3a4035", plaza: ["#787867", "#6e7060", "#82826f", "#717565"], street: ["#69614e", "#605a49", "#726855", "#645d4c"], block: ["#525c50", "#495348", "#5b6559", "#4e584d"], trim: "rgba(168,176,128,0.42)" },
    ruins: { mortar: "#363532", plaza: ["#6e6b64", "#64625b", "#77736b", "#686660"], street: ["#5d5952", "#55524c", "#656058", "#595650"], block: ["#4c4b47", "#444340", "#54524e", "#484744"], trim: "rgba(170,162,145,0.38)" },
    crypt: { mortar: "#2c2b3a", plaza: ["#5f5c73", "#565369", "#68647d", "#5a576e"], street: ["#514d63", "#49465b", "#59546c", "#4d495f"], block: ["#413f52", "#393748", "#48465a", "#3d3b4d"], trim: "rgba(155,148,198,0.4)" },
    crystal: { mortar: "#1e3044", plaza: ["#3f5f7d", "#375570", "#486a8a", "#3b5975"], street: ["#34506a", "#2e4860", "#3b5874", "#314c65"], block: ["#284056", "#23384c", "#2e4860", "#263c51"], trim: "rgba(116,204,248,0.42)" },
    magma: { mortar: "#351e1a", plaza: ["#694138", "#5f3931", "#73483e", "#643d34"], street: ["#5a352d", "#512f28", "#633b32", "#55322b"], block: ["#492b25", "#412520", "#513029", "#452822"], trim: "rgba(232,140,86,0.42)" },
  };
  const pal = cityThemes[city.theme] || cityThemes.lunar;

  ctx.save();
  ctx.beginPath();
  ctx.rect(origin.x, origin.y, town.width, town.height);
  ctx.clip();

  // Argamassa contínua por baixo dos paralelepípedos (elimina frestas pretas)
  ctx.fillStyle = pal.mortar;
  ctx.fillRect(origin.x, origin.y, town.width, town.height);

  const tile = 30;
  const cols = Math.ceil(town.width / tile);
  const rows = Math.ceil(town.height / tile);
  const midX = cols / 2;
  const midY = rows / 2;

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const px = origin.x + x * tile;
      const py = origin.y + y * tile;
      if (px < -tile || py < -tile || px > viewW + tile || py > viewH + tile) continue;
      const centralStreet = Math.abs(x - midX + 0.5) <= 2 || Math.abs(y - midY + 0.5) <= 2;
      const plaza = Math.abs(x - midX + 0.5) <= 4 && Math.abs(y - midY + 0.5) <= 3.5;
      const shade = (x * 3 + y * 5) % 4;
      const base = plaza ? pal.plaza : centralStreet ? pal.street : pal.block;
      ctx.fillStyle = base[shade];
      roundRect(px + 0.5, py + 0.5, tile - 1.5, tile - 1.5, 3);
      ctx.fill();
      ctx.strokeStyle = plaza ? "rgba(235,222,185,0.12)" : "rgba(0,0,0,0.12)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  ctx.restore();

  // Borda limpa de pedra clara (sem a faixa preta grossa de 8px)
  ctx.save();
  ctx.strokeStyle = pal.trim;
  ctx.lineWidth = 2;
  ctx.strokeRect(origin.x, origin.y, town.width, town.height);
  ctx.restore();
}

function drawCitadelWalls() {
  const settlement = activeSettlement();
  const city = settlement ? { ...settlement, wallThickness: 28, gate: { x: settlement.x, width: 150 } } : world.citadel || {
    x: 1180,
    y: 840,
    width: 780,
    height: 510,
    wallThickness: 28,
    gate: { x: 1180, width: 150 },
  };
  const left = city.x - city.width / 2;
  const right = city.x + city.width / 2;
  const top = city.y - city.height / 2;
  const bottom = city.y + city.height / 2;
  const thickness = city.wallThickness || 28;
  const gateLeft = city.gate.x - city.gate.width / 2;
  const gateRight = city.gate.x + city.gate.width / 2;

  const drawWallRun = (x, y, width, height, vertical = false) => {
    const p = toScreen({ x, y });
    ctx.fillStyle = "rgba(0,0,0,.42)";
    ctx.fillRect(p.x + 7, p.y + 9, width, height);
    ctx.fillStyle = "#252a2c";
    ctx.fillRect(p.x - 3, p.y - 3, width + 6, height + 6);
    ctx.fillStyle = "#6f7778";
    ctx.fillRect(p.x, p.y, width, height);
    ctx.fillStyle = "#8c9390";
    ctx.fillRect(p.x + 3, p.y + 3, vertical ? 6 : width - 6, vertical ? height - 6 : 6);
    ctx.fillStyle = "rgba(26,31,32,.36)";
    ctx.fillRect(p.x + (vertical ? width - 7 : 3), p.y + (vertical ? 3 : height - 7), vertical ? 4 : width - 6, vertical ? height - 6 : 4);
    ctx.strokeStyle = "rgba(28,32,33,.65)";
    ctx.lineWidth = 1;
    const step = 30;
    if (vertical) {
      for (let offset = step; offset < height; offset += step) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y + offset);
        ctx.lineTo(p.x + width, p.y + offset);
        ctx.stroke();
      }
    } else {
      for (let offset = step; offset < width; offset += step) {
        ctx.beginPath();
        ctx.moveTo(p.x + offset, p.y);
        ctx.lineTo(p.x + offset, p.y + height);
        ctx.stroke();
      }
    }
  };

  drawWallRun(left, top, city.width, thickness);
  drawWallRun(left, top, thickness, city.height, true);
  drawWallRun(right - thickness, top, thickness, city.height, true);
  drawWallRun(left, bottom - thickness, gateLeft - left, thickness);
  drawWallRun(gateRight, bottom - thickness, right - gateRight, thickness);

  const drawTower = (x, y) => {
    const p = toScreen({ x, y });
    const size = 50;
    ctx.fillStyle = "rgba(0,0,0,.45)";
    ctx.fillRect(p.x - size / 2 + 7, p.y - size / 2 + 9, size, size);
    ctx.fillStyle = "#292f31";
    ctx.fillRect(p.x - size / 2 - 3, p.y - size / 2 - 3, size + 6, size + 6);
    ctx.fillStyle = "#747d7e";
    ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
    ctx.fillStyle = "#969d99";
    for (let i = -20; i <= 12; i += 16) ctx.fillRect(p.x + i, p.y - size / 2 - 7, 10, 11);
    ctx.fillStyle = "#495153";
    ctx.fillRect(p.x - 14, p.y - 14, 28, 28);
    ctx.strokeStyle = "#24292a";
    ctx.lineWidth = 2;
    ctx.strokeRect(p.x - size / 2, p.y - size / 2, size, size);
  };

  drawTower(left + thickness / 2, top + thickness / 2);
  drawTower(right - thickness / 2, top + thickness / 2);
  drawTower(left + thickness / 2, bottom - thickness / 2);
  drawTower(right - thickness / 2, bottom - thickness / 2);

  const drawGatePost = (x) => {
    const p = toScreen({ x, y: bottom - thickness / 2 });
    ctx.fillStyle = "#24292a";
    ctx.fillRect(p.x - 14, p.y - 28, 28, 54);
    ctx.fillStyle = "#7d8583";
    ctx.fillRect(p.x - 10, p.y - 24, 20, 46);
    ctx.fillStyle = "#d6ad52";
    ctx.fillRect(p.x - 3, p.y - 34, 6, 10);
  };
  drawGatePost(gateLeft);
  drawGatePost(gateRight);

  const gateLabel = toScreen({ x: city.gate.x, y: bottom + 19 });
  ctx.font = "900 10px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(14,18,18,.82)";
  ctx.fillRect(gateLabel.x - 48, gateLabel.y - 12, 96, 18);
  ctx.fillStyle = "#efd47f";
  ctx.fillText(`${city.name || "CIDADE"} · PORTÃO SUL`, gateLabel.x, gateLabel.y + 1);
}

function drawPortals() {
  if (!me || !world.floors) return;
  const currentFloor = Number(me.floor || 1);
  const cfg = world.floors.find((f) => Number(f.id) === currentFloor);
  if (!cfg) return;

  const now = Date.now();
  const renderPortalRing = (pt, label, reqLevel, isForward) => {
    const p = toScreen(pt);
    if (p.x < -80 || p.y < -80 || p.x > window.innerWidth + 80 || p.y > window.innerHeight + 80) return;

    const angle = (now / 1200) % (Math.PI * 2);
    const pulse = 1 + Math.sin(now / 220) * 0.08;
    const canEnter = !reqLevel || Number(me.level || 1) >= reqLevel;
    const baseColor = isForward ? (canEnter ? "#7de7ff" : "#ff5555") : "#ffd36f";
    const glowColor = isForward ? (canEnter ? "rgba(125,231,255,0.28)" : "rgba(255,85,85,0.28)") : "rgba(255,211,111,0.24)";

    const glow = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, 44 * pulse);
    glow.addColorStop(0, glowColor);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 44 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.strokeStyle = baseColor;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 32 * pulse, angle, angle + Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 22 * pulse, -angle * 1.3, -angle * 1.3 + Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 6 + Math.sin(now / 150) * 2, 0, Math.PI * 2);
    ctx.fill();

    const tagText = canEnter ? label : `${label} [🔒 Nv.${reqLevel}]`;
    ctx.font = "900 10px Verdana, sans-serif";
    ctx.textAlign = "center";
    const tagW = ctx.measureText(tagText).width + 18;
    ctx.fillStyle = "rgba(12,18,24,0.88)";
    roundRect(p.x - tagW / 2, p.y - 48, tagW, 20, 4);
    ctx.fill();
    ctx.strokeStyle = baseColor;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = canEnter ? "#f6faff" : "#ff9999";
    ctx.fillText(tagText, p.x, p.y - 34);
  };

  if (cfg.portal) {
    const nextCfg = world.floors.find((f) => Number(f.id) === cfg.portal.targetFloor);
    renderPortalRing(cfg.portal, `PORTAL · ${nextCfg?.name?.toUpperCase() || `ANDAR ${cfg.portal.targetFloor}`}`, cfg.portal.reqLevel, true);
  }
  if (cfg.returnPortal) {
    const prevCfg = world.floors.find((f) => Number(f.id) === cfg.returnPortal.targetFloor);
    renderPortalRing(cfg.returnPortal, `RETORNO · ${prevCfg?.name?.toUpperCase() || `ANDAR ${cfg.returnPortal.targetFloor}`}`, 1, false);
  }
}

function drawRockBorders() {
  const rocks = [
    ...Array.from({ length: 22 }, (_, i) => ({ x: 120 + i * 96, y: 95 + Math.sin(i) * 28, s: 0.8 + (i % 4) * 0.12 })),
    ...Array.from({ length: 18 }, (_, i) => ({ x: 2240 + Math.sin(i) * 28, y: 160 + i * 78, s: 0.9 + (i % 3) * 0.16 })),
    ...Array.from({ length: 18 }, (_, i) => ({ x: 90 + Math.sin(i) * 24, y: 150 + i * 80, s: 0.8 + (i % 3) * 0.16 })),
  ];
  for (const rock of rocks) {
    const p = toScreen(rock);
    if (p.x < -80 || p.y < -80 || p.x > window.innerWidth + 80 || p.y > window.innerHeight + 80) continue;
    ctx.fillStyle = "#4a5158";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 36 * rock.s, 24 * rock.s, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#747b80";
    ctx.beginPath();
    ctx.ellipse(p.x - 8 * rock.s, p.y - 8 * rock.s, 14 * rock.s, 6 * rock.s, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath();
    ctx.ellipse(p.x + 10 * rock.s, p.y + 13 * rock.s, 22 * rock.s, 6 * rock.s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLandmarks() {
  const landmarks = [
    { x: 420, y: 340, r: 120, color: "rgba(90, 170, 255, 0.13)" },
    { x: 1860, y: 1180, r: 190, color: "rgba(180, 90, 255, 0.12)" },
  ];
  for (const item of landmarks) {
    const p = toScreen(item);
    const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, item.r);
    glow.addColorStop(0, item.color);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, item.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSafeArea() {
  const area = activeSettlement();
  if (!area || !settings.showSafeArea) return;
  const p = toScreen({ x: area.x - (area.width || 780) / 2 + 128, y: area.y - (area.height || 510) / 2 + 52 });
  const label = `ZONA NEUTRA · ${String(area.name || "CIDADE").toUpperCase()}`;
  ctx.font = "900 11px Verdana, sans-serif";
  ctx.textAlign = "center";
  const width = ctx.measureText(label).width + 24;
  ctx.fillStyle = "rgba(21,27,27,.88)";
  roundRect(p.x - width / 2, p.y - 16, width, 24, 3);
  ctx.fill();
  ctx.strokeStyle = "rgba(218,181,95,.65)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "#f1d684";
  ctx.fillText(label, p.x, p.y);
}

function drawPaths() {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(129, 94, 54, 0.20)";
  ctx.lineWidth = 42;
  ctx.beginPath();
  const points = [
    { x: 180, y: 920 },
    { x: 610, y: 760 },
    { x: 1120, y: 840 },
    { x: 1530, y: 680 },
    { x: 2210, y: 910 },
  ].map(toScreen);
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 225, 160, 0.07)";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();
}

function drawDecor(item) {
  const p = toScreen(item);
  if (p.x < -90 || p.y < -90 || p.x > window.innerWidth + 90 || p.y > window.innerHeight + 90) return;
  const s = item.size;
  if (item.type === "tree") {
    ctx.fillStyle = "rgba(5, 11, 8, 0.35)";
    ctx.beginPath();
    ctx.ellipse(p.x + 6 * s, p.y + 10 * s, 18 * s, 7 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#51351f";
    ctx.fillRect(p.x - 3 * s, p.y - 8 * s, 6 * s, 18 * s);
    ctx.fillStyle = "#1c6b43";
    ctx.beginPath();
    ctx.arc(p.x, p.y - 18 * s, 18 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2c8a58";
    ctx.beginPath();
    ctx.arc(p.x - 8 * s, p.y - 22 * s, 12 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.type === "stone") {
    ctx.fillStyle = "#5c6870";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 12 * s, 8 * s, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.beginPath();
    ctx.ellipse(p.x - 3 * s, p.y - 3 * s, 4 * s, 2 * s, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.type === "tent") {
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.ellipse(p.x + 6 * s, p.y + 22 * s, 42 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = item.color || "#d8d2c8";
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 34 * s);
    ctx.lineTo(p.x + 44 * s, p.y + 28 * s);
    ctx.lineTo(p.x - 44 * s, p.y + 28 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#6f5b47";
    ctx.lineWidth = 3 * s;
    ctx.stroke();
    ctx.fillStyle = "#8b2634";
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 20 * s);
    ctx.lineTo(p.x + 14 * s, p.y + 25 * s);
    ctx.lineTo(p.x - 14 * s, p.y + 25 * s);
    ctx.closePath();
    ctx.fill();
  } else if (item.type === "crate") {
    ctx.fillStyle = "#9b6a37";
    ctx.fillRect(p.x - 18 * s, p.y - 18 * s, 36 * s, 36 * s);
    ctx.strokeStyle = "#4d311c";
    ctx.lineWidth = 3 * s;
    ctx.strokeRect(p.x - 18 * s, p.y - 18 * s, 36 * s, 36 * s);
    ctx.beginPath();
    ctx.moveTo(p.x - 18 * s, p.y - 18 * s);
    ctx.lineTo(p.x + 18 * s, p.y + 18 * s);
    ctx.moveTo(p.x + 18 * s, p.y - 18 * s);
    ctx.lineTo(p.x - 18 * s, p.y + 18 * s);
    ctx.stroke();
  } else if (item.type === "barrel") {
    ctx.fillStyle = "#9a6231";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 18 * s, 24 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#4d311c";
    ctx.lineWidth = 3 * s;
    ctx.stroke();
    ctx.strokeStyle = "#d2a15e";
    ctx.beginPath();
    ctx.moveTo(p.x - 15 * s, p.y - 7 * s);
    ctx.lineTo(p.x + 15 * s, p.y - 7 * s);
    ctx.moveTo(p.x - 15 * s, p.y + 8 * s);
    ctx.lineTo(p.x + 15 * s, p.y + 8 * s);
    ctx.stroke();
  } else if (item.type === "campfire") {
    ctx.fillStyle = "#5f3b27";
    ctx.fillRect(p.x - 24 * s, p.y + 10 * s, 48 * s, 8 * s);
    ctx.fillStyle = "rgba(255, 120, 42, 0.26)";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 38 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffcf66";
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 24 * s);
    ctx.lineTo(p.x + 14 * s, p.y + 10 * s);
    ctx.lineTo(p.x - 14 * s, p.y + 10 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ff6838";
    ctx.beginPath();
    ctx.moveTo(p.x + 3 * s, p.y - 15 * s);
    ctx.lineTo(p.x + 10 * s, p.y + 9 * s);
    ctx.lineTo(p.x - 6 * s, p.y + 9 * s);
    ctx.closePath();
    ctx.fill();
  } else if (item.type === "banner") {
    ctx.strokeStyle = "#4d311c";
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 38 * s);
    ctx.lineTo(p.x, p.y + 32 * s);
    ctx.stroke();
    ctx.fillStyle = "#9f2d4b";
    ctx.fillRect(p.x + 2 * s, p.y - 36 * s, 32 * s, 34 * s);
    ctx.fillStyle = "#ffc766";
    ctx.fillRect(p.x + 10 * s, p.y - 28 * s, 8 * s, 8 * s);
  } else if (item.type === "sign") {
    ctx.strokeStyle = "#4d311c";
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 12 * s);
    ctx.lineTo(p.x, p.y + 28 * s);
    ctx.stroke();
    ctx.fillStyle = "#b77a3c";
    ctx.fillRect(p.x - 28 * s, p.y - 28 * s, 56 * s, 22 * s);
    ctx.strokeStyle = "#4d311c";
    ctx.lineWidth = 2 * s;
    ctx.strokeRect(p.x - 28 * s, p.y - 28 * s, 56 * s, 22 * s);
  } else if (item.type === "wagon") {
    ctx.fillStyle = "#7b4f2e";
    ctx.fillRect(p.x - 42 * s, p.y - 18 * s, 70 * s, 34 * s);
    ctx.strokeStyle = "#3c2718";
    ctx.lineWidth = 3 * s;
    ctx.strokeRect(p.x - 42 * s, p.y - 18 * s, 70 * s, 34 * s);
    ctx.fillStyle = "#1c1510";
    ctx.beginPath();
    ctx.arc(p.x - 26 * s, p.y + 20 * s, 10 * s, 0, Math.PI * 2);
    ctx.arc(p.x + 18 * s, p.y + 20 * s, 10 * s, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "rgba(125, 231, 255, 0.22)";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 24 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#7de7ff";
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 20 * s);
    ctx.lineTo(p.x + 10 * s, p.y);
    ctx.lineTo(p.x, p.y + 18 * s);
    ctx.lineTo(p.x - 10 * s, p.y);
    ctx.closePath();
    ctx.fill();
  }
}

function drawSpriteShadow(x, y, w = 28, h = 9) {
  ctx.fillStyle = "rgba(0,0,0,0.38)";
  ctx.beginPath();
  ctx.ellipse(x + 2, y + 18, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPixelLimb(x1, y1, x2, y2, color, width = 5) {
  ctx.strokeStyle = "#17130f";
  ctx.lineWidth = width + 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawEquipmentVisual(player, x, y) {
  const equipment = player.equipment || {};
  const weapon = equipment.arma;
  const shield = equipment.escudo;
  const helm = equipment.cabeca;
  const amulet = equipment.amuleto;
  const isGuardian = player.className === "Guardião";
  const isRanger = player.className === "Patrulheiro";
  const isMage = player.className === "Arcanista";

  if (shield || isGuardian) {
    const sx = x - 24;
    const sy = y - 7;
    ctx.fillStyle = shield ? "#9b7538" : "#73869b";
    ctx.strokeStyle = "#1a1b1c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 9);
    ctx.lineTo(sx + 13, sy - 3);
    ctx.lineTo(sx + 10, sy + 18);
    ctx.lineTo(sx - 2, sy + 25);
    ctx.lineTo(sx - 14, sy + 14);
    ctx.lineTo(sx - 12, sy - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillRect(sx - 5, sy - 2, 5, 17);
  }

  if (weapon?.id === "oak-bow" || isRanger) {
    ctx.strokeStyle = "#d8aa65";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 24, y - 1, 18, -1.32, 1.28);
    ctx.stroke();
    ctx.strokeStyle = "#f8e8b8";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 23, y - 17);
    ctx.lineTo(x + 23, y + 17);
    ctx.stroke();
  } else if (weapon?.id === "apprentice-staff" || isMage) {
    ctx.strokeStyle = "#6e4724";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 21, y + 16);
    ctx.lineTo(x + 31, y - 28);
    ctx.stroke();
    ctx.fillStyle = weapon ? "#73eaff" : "#b58cff";
    ctx.beginPath();
    ctx.arc(x + 32, y - 32, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.lineWidth = 1;
    ctx.stroke();
  } else if (weapon?.id === "fire-sword") {
    ctx.strokeStyle = "#cc0000";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x + 15, y + 13);
    ctx.lineTo(x + 35, y - 21);
    ctx.stroke();

    ctx.strokeStyle = "#ff3300";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 15, y + 13);
    ctx.lineTo(x + 35, y - 21);
    ctx.stroke();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 15, y + 13);
    ctx.lineTo(x + 35, y - 21);
    ctx.stroke();

    ctx.strokeStyle = "#1a0000";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 12);
    ctx.lineTo(x + 23, y + 5);
    ctx.stroke();

    const tick = Date.now() / 150;
    ctx.fillStyle = "#ff1100";
    ctx.beginPath();
    ctx.arc(x + 25 + Math.sin(tick) * 4, y - 8 + Math.cos(tick) * 3, 2, 0, Math.PI * 2);
    ctx.arc(x + 30 + Math.sin(tick * 1.5) * 5, y - 18 + Math.cos(tick * 1.2) * 4, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = weapon ? "#e8edf0" : "#c1c8ce";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 15, y + 13);
    ctx.lineTo(x + 33, y - 17);
    ctx.stroke();
    ctx.strokeStyle = "#4a2d18";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 13, y + 17);
    ctx.lineTo(x + 20, y + 5);
    ctx.stroke();
  }

  if (helm) {
    ctx.fillStyle = "#aab4ba";
    ctx.beginPath();
    ctx.arc(x, y - 31, 12, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    ctx.strokeStyle = "#f1f7f8";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  if (amulet) {
    ctx.fillStyle = "#7de7ff";
    ctx.beginPath();
    ctx.arc(x, y - 8, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlayer(player) {
  const p = toScreen(player);
  const isMe = player.id === me?.id;
  const tick = state.now || Date.now();
  const moving = Boolean(player.moving);
  const stride = moving ? Math.sin(tick / 82) : 0;
  const bodyBob = moving ? -Math.abs(Math.cos(tick / 82)) * 1.4 : 0;
  const baseY = p.y + bodyBob;
  const legSwing = stride * 3;
  const armSwing = stride * 2;
  const skin = "#e8b27f";
  const classPalette = {
    Guardião: { hair: "#ffd447", shirt: "#c0392f", dark: "#76251f", pants: "#22346a", shoulder: "#cfd7dc" },
    Arcanista: { hair: "#31235c", shirt: "#7b5ab6", dark: "#342354", pants: "#20273c", shoulder: "#a993d8" },
    Patrulheiro: { hair: "#25412d", shirt: "#2d8a57", dark: "#18462e", pants: "#2c3328", shoulder: "#95b68a" },
    Clérigo: { hair: "#efe4b6", shirt: "#e7dcc1", dark: "#95876f", pants: "#d3c6a8", shoulder: "#fff3bd" },
  };
  const pal = classPalette[player.className] || classPalette.Guardião;
  const armor = player.equipment?.peitoral;
  const mount = player.equipment?.montaria;
  if (mount) {
    const mountType = mount.id.split('-')[1] || "pig";
    const mountColors = { pig: "#db7fa8", horse: "#754a2a", fenrir: "#34363a" };
    const mountColor = mountColors[mountType] || "#999";
    
    drawSpriteShadow(p.x, p.y + 4, 34, 12);
    
    ctx.fillStyle = mountColor;
    
    if (mountType === "fenrir") {
      // Corpo de lobo
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 6 + bodyBob, 26, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Cauda peluda
      const tailX = player.direction === "west" ? 24 : (player.direction === "east" ? -24 : (player.direction === "north" ? 14 : -14));
      ctx.beginPath();
      ctx.ellipse(p.x + tailX, p.y + 2 + bodyBob - legSwing, 10, 5, player.direction === "east" ? 0.5 : -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Patas
      drawPixelLimb(p.x - 14, p.y + 14 + bodyBob, p.x - 14, p.y + 26 + legSwing, mountColor, 5);
      drawPixelLimb(p.x + 14, p.y + 14 + bodyBob, p.x + 14, p.y + 26 - legSwing, mountColor, 5);

      // Cabeça do Lobo
      const headX = player.direction === "west" ? -26 : (player.direction === "east" ? 26 : (player.direction === "south" ? -10 : 10));
      const headY = player.direction === "north" ? -16 : (player.direction === "south" ? 14 : -4);
      
      // Base da cabeça
      ctx.beginPath();
      ctx.arc(p.x + headX, p.y + headY + bodyBob, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Focinho
      const snoutDir = player.direction === "west" ? -8 : (player.direction === "east" ? 8 : (player.direction === "south" ? -4 : 4));
      ctx.beginPath();
      ctx.ellipse(p.x + headX + snoutDir, p.y + headY + bodyBob + 2, 7, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Orelhas pontudas
      ctx.beginPath();
      ctx.moveTo(p.x + headX - 5, p.y + headY + bodyBob - 8);
      ctx.lineTo(p.x + headX - 8, p.y + headY + bodyBob - 16);
      ctx.lineTo(p.x + headX + 1, p.y + headY + bodyBob - 9);
      ctx.fill();
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(p.x + headX + 5, p.y + headY + bodyBob - 8);
      ctx.lineTo(p.x + headX + 8, p.y + headY + bodyBob - 16);
      ctx.lineTo(p.x + headX - 1, p.y + headY + bodyBob - 9);
      ctx.fill();
      ctx.stroke();
      
      ctx.fillStyle = "#f00";
      ctx.beginPath();
      ctx.arc(p.x + headX + (headX > 0 ? 4 : (headX < 0 ? -4 : 4)), p.y + headY + bodyBob - 2, 2, 0, Math.PI * 2);
      ctx.fill();

    } else {
      roundRect(p.x - 22, p.y - 4 + bodyBob, 44, 22, 10);
      ctx.fill();
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 1;
      ctx.stroke();
      
      drawPixelLimb(p.x - 14, p.y + 14 + bodyBob, p.x - 14, p.y + 26 + legSwing, mountColor, 6);
      drawPixelLimb(p.x + 14, p.y + 14 + bodyBob, p.x + 14, p.y + 26 - legSwing, mountColor, 6);
      
      ctx.beginPath();
      const headX = player.direction === "west" ? -24 : (player.direction === "east" ? 24 : (player.direction === "south" ? -12 : 12));
      const headY = player.direction === "north" ? -14 : (player.direction === "south" ? 12 : -2);
      ctx.arc(p.x + headX, p.y + headY + bodyBob, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      ctx.fillStyle = mountType === "fenrir" ? "#f00" : "#000";
      ctx.beginPath();
      ctx.arc(p.x + headX + (headX > 0 ? 4 : (headX < 0 ? -4 : 4)), p.y + headY + bodyBob - 2, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    baseY -= 14; // Levanta o personagem
  } else {
    drawSpriteShadow(p.x, p.y, 23, 8);
  }

  // Todo o corpo compartilha a mesma âncora; apenas as extremidades alternam o passo.
  drawPixelLimb(p.x - 6, baseY + 7, p.x - 14, baseY + 24 + legSwing, pal.pants, 7);
  drawPixelLimb(p.x + 7, baseY + 8, p.x + 11, baseY + 25 - legSwing, pal.pants, 7);
  ctx.fillStyle = "#14100d";
  roundRect(p.x - 20, baseY + 22 + legSwing, 13, 6, 3);
  ctx.fill();
  roundRect(p.x + 4, baseY + 23 - legSwing, 13, 6, 3);
  ctx.fill();

  // Braços aparecem atrás do equipamento, com pose de avanço.
  drawPixelLimb(p.x - 13, baseY - 5, p.x - 28, baseY + 10 - armSwing, skin, 6);
  drawPixelLimb(p.x + 12, baseY - 4, p.x + 27, baseY + 10 + armSwing, skin, 6);

  // Tronco mais largo no topo, com cintura curta no estilo sprite 2D.
  const bodyGradient = ctx.createLinearGradient(p.x, baseY - 18, p.x, baseY + 19);
  bodyGradient.addColorStop(0, armor ? "#d3b461" : pal.shirt);
  bodyGradient.addColorStop(0.58, armor ? "#9b8145" : pal.shirt);
  bodyGradient.addColorStop(1, pal.dark);
  ctx.fillStyle = bodyGradient;
  ctx.beginPath();
  ctx.moveTo(p.x - 17, baseY - 15);
  ctx.lineTo(p.x + 16, baseY - 16);
  ctx.lineTo(p.x + 13, baseY + 16);
  ctx.lineTo(p.x - 12, baseY + 18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = isMe ? "#fff0a8" : "#171a1b";
  ctx.lineWidth = isMe ? 2 : 1;
  ctx.stroke();

  // Ombreiras grandes como na referência.
  ctx.fillStyle = armor ? "#aeb7bd" : pal.shoulder;
  ctx.strokeStyle = "#151718";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(p.x - 18, baseY - 12, 11, 8, -0.35, 0, Math.PI * 2);
  ctx.ellipse(p.x + 18, baseY - 13, 11, 8, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  ctx.fillRect(p.x - 8, baseY - 10, 16, 3);
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fillRect(p.x - 10, baseY + 5, 20, 3);

  drawEquipmentVisual(player, p.x, baseY);

  // Cabeça maior e levemente virada para baixo.
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(p.x, baseY - 28, 11, 12, 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#3b2415";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Cabelo com franja e volume lateral.
  ctx.fillStyle = pal.hair;
  ctx.beginPath();
  ctx.arc(p.x - 1, baseY - 35, 12, Math.PI * 0.82, Math.PI * 2.08);
  ctx.fill();
  ctx.fillRect(p.x - 10, baseY - 35, 21, 7);
  ctx.beginPath();
  ctx.moveTo(p.x - 10, baseY - 31);
  ctx.lineTo(p.x - 19, baseY - 20);
  ctx.lineTo(p.x - 3, baseY - 28);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(p.x + 4, baseY - 34);
  ctx.lineTo(p.x + 15, baseY - 25);
  ctx.lineTo(p.x + 5, baseY - 28);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#111820";
  ctx.fillRect(p.x - 5, baseY - 29, 2, 2);
  ctx.fillRect(p.x + 4, baseY - 29, 2, 2);
  ctx.fillStyle = "rgba(80,30,20,0.55)";
  ctx.fillRect(p.x - 2, baseY - 23, 5, 1);

  if (player.className === "Clérigo") {
    ctx.strokeStyle = "#fff7c2";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, baseY - 41, 10, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (player.shield > 0) {
    ctx.strokeStyle = "rgba(125, 231, 255, 0.62)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, baseY, 29, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (player.id === combatTargetId) drawTargetBox(p.x, baseY, 1.15);
  drawName(p.x, baseY - 50, `${player.name} Nv.${player.level}`, isMe ? "#38ff52" : "#45e45d");
}

function drawTargetBox(x, y, scale = 1) {
  const size = Math.round(28 * scale);
  const arm = Math.round(9 * scale);
  const pulse = Math.sin(performance.now() / 140) * 2;
  const s = size + pulse;
  ctx.save();
  ctx.strokeStyle = "#ff2222";
  ctx.lineWidth = 2.5;
  ctx.lineCap = "square";
  ctx.beginPath();
  ctx.moveTo(x - s, y - s + arm);
  ctx.lineTo(x - s, y - s);
  ctx.lineTo(x - s + arm, y - s);
  ctx.moveTo(x + s - arm, y - s);
  ctx.lineTo(x + s, y - s);
  ctx.lineTo(x + s, y - s + arm);
  ctx.moveTo(x + s, y + s - arm);
  ctx.lineTo(x + s, y + s);
  ctx.lineTo(x + s - arm, y + s);
  ctx.moveTo(x - s + arm, y + s);
  ctx.lineTo(x - s, y + s);
  ctx.lineTo(x - s, y + s - arm);
  ctx.stroke();
  ctx.restore();
}

const monsterAnimCache = new Map();

function getMonsterAnim(monster) {
  let anim = monsterAnimCache.get(monster.id);
  const now = performance.now();
  if (!anim) {
    anim = {
      rx: monster.x,
      ry: monster.y,
      lastX: monster.x,
      lastY: monster.y,
      lastUpdate: now,
      walkCycle: Math.random() * 10,
      isMoving: false,
      speed: 0,
      facing: monster.dir ? (Math.cos(monster.dir) < 0 ? -1 : 1) : 1,
    };
    monsterAnimCache.set(monster.id, anim);
    return anim;
  }
  const dt = Math.min(100, now - anim.lastUpdate);
  anim.lastUpdate = now;
  anim.rx += (monster.x - anim.rx) * 0.24;
  anim.ry += (monster.y - anim.ry) * 0.24;

  const dx = monster.x - anim.lastX;
  const dy = monster.y - anim.lastY;
  const dist = Math.hypot(dx, dy);
  anim.isMoving = dist > 0.12;
  if (anim.isMoving) {
    anim.walkCycle += dist * 0.22 + (dt / 1000) * 6;
    if (Math.abs(dx) > 0.05) anim.facing = dx < 0 ? -1 : 1;
  } else {
    anim.walkCycle += (dt / 1000) * 1.8;
  }
  anim.lastX = monster.x;
  anim.lastY = monster.y;
  return anim;
}

function drawMonster(monster) {
  if (monster.hp <= 0) return;
  const anim = getMonsterAnim(monster);
  const p = toScreen({ x: anim.rx, y: anim.ry });
  const kind = monster.kind || "boar";
  const scale = monster.boss ? 1.5 : (monster.elite ? 1.25 : 1);
  const palettes = {
    boar: ["#6b3a32", "#2b1716", "#f0c4a0"],
    wolf: ["#5e6570", "#20262c", "#dbe6ef"],
    spider: ["#29242f", "#0f1015", "#b58cff"],
    bandit: ["#775033", "#25170e", "#f1c38d"],
    wisp: ["#45d7ff", "#164b6b", "#e7fbff"],
    golem: ["#6e6f66", "#30332f", "#d8d3bd"],
    specter: ["#7948b8", "#2a1548", "#e3baff"],
    drake: ["#c72c1e", "#540f0f", "#ff9b38"],
  };
  const [main, dark, light] = palettes[kind] || palettes.boar;
  const moving = anim.isMoving;
  const cycle = anim.walkCycle;
  const stride = moving ? Math.sin(cycle) : 0;
  const strideAlt = moving ? Math.cos(cycle) : 0;
  const bodyBob = moving ? -Math.abs(Math.sin(cycle)) * (3 * scale) : Math.sin(cycle * 0.6) * (1 * scale);
  const facing = anim.facing || 1;

  ctx.fillStyle = "rgba(0,0,0,0.38)";
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, 24 * scale, 7 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(p.x, p.y - 18 * scale + bodyBob);
  ctx.scale(facing, 1);

  if (kind === "boar") {
    const leg1 = stride * 5 * scale;
    const leg2 = -stride * 5 * scale;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 4 * scale;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-12 * scale, 6 * scale);
    ctx.lineTo(-14 * scale + leg1, 18 * scale);
    ctx.moveTo(10 * scale, 6 * scale);
    ctx.lineTo(12 * scale + leg2, 18 * scale);
    ctx.stroke();
    ctx.fillStyle = "#110b0a";
    ctx.fillRect(-17 * scale + leg1, 16 * scale, 5 * scale, 4 * scale);
    ctx.fillRect(9 * scale + leg2, 16 * scale, 5 * scale, 4 * scale);

    ctx.fillStyle = main;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22 * scale, 14 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(-16 * scale, -10 * scale);
    ctx.lineTo(-6 * scale, -16 * scale);
    ctx.lineTo(4 * scale, -12 * scale);
    ctx.lineTo(8 * scale, -8 * scale);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = main;
    ctx.lineWidth = 4.5 * scale;
    ctx.beginPath();
    ctx.moveTo(-6 * scale, 7 * scale);
    ctx.lineTo(-7 * scale + leg2, 19 * scale);
    ctx.moveTo(16 * scale, 7 * scale);
    ctx.lineTo(17 * scale + leg1, 19 * scale);
    ctx.stroke();
    ctx.fillStyle = "#110b0a";
    ctx.fillRect(-10 * scale + leg2, 17 * scale, 5 * scale, 4 * scale);
    ctx.fillRect(14 * scale + leg1, 17 * scale, 5 * scale, 4 * scale);

    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.arc(15 * scale, -2 * scale, 9 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = light;
    ctx.fillRect(21 * scale, -4 * scale, 4 * scale, 4 * scale);
    ctx.strokeStyle = "#fffde8";
    ctx.lineWidth = 2.5 * scale;
    ctx.beginPath();
    ctx.moveTo(18 * scale, 2 * scale);
    ctx.lineTo(26 * scale, -6 * scale);
    ctx.stroke();
    ctx.fillStyle = "#110b0a";
    ctx.fillRect(16 * scale, -5 * scale, 2.5 * scale, 2.5 * scale);

  } else if (kind === "wolf") {
    const legFwd = stride * 7 * scale;
    const legBack = -stride * 7 * scale;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 3.5 * scale;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-14 * scale, 4 * scale);
    ctx.lineTo(-16 * scale + legFwd, 18 * scale);
    ctx.moveTo(10 * scale, 4 * scale);
    ctx.lineTo(12 * scale + legBack, 18 * scale);
    ctx.stroke();

    const tailWag = Math.sin(cycle * 1.4) * (4 * scale);
    ctx.strokeStyle = dark;
    ctx.lineWidth = 5 * scale;
    ctx.beginPath();
    ctx.moveTo(-18 * scale, 0);
    ctx.quadraticCurveTo(-28 * scale, 6 * scale + tailWag, -26 * scale, 15 * scale + tailWag);
    ctx.stroke();

    ctx.fillStyle = main;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22 * scale, 12 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = light;
    ctx.lineWidth = 3.5 * scale;
    ctx.beginPath();
    ctx.moveTo(-8 * scale, 5 * scale);
    ctx.lineTo(-9 * scale + legBack, 19 * scale);
    ctx.moveTo(15 * scale, 5 * scale);
    ctx.lineTo(17 * scale + legFwd, 19 * scale);
    ctx.stroke();

    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(12 * scale, -4 * scale);
    ctx.lineTo(26 * scale, -2 * scale);
    ctx.lineTo(18 * scale, -14 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.moveTo(12 * scale, -8 * scale);
    ctx.lineTo(16 * scale, -18 * scale);
    ctx.lineTo(18 * scale, -8 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffdd44";
    ctx.fillRect(17 * scale, -6 * scale, 3 * scale, 3 * scale);

  } else if (kind === "spider") {
    const legsX = [-18, -8, 8, 18];
    ctx.strokeStyle = dark;
    ctx.lineWidth = 3 * scale;
    ctx.lineCap = "round";
    for (let i = 0; i < legsX.length; i++) {
      const lx = legsX[i];
      const legPhase = (i % 2 === 0 ? stride : -stride) * 6 * scale;
      const legLift = moving ? -Math.abs(i % 2 === 0 ? strideAlt : -strideAlt) * 5 * scale : 0;
      ctx.beginPath();
      ctx.moveTo(lx * 0.4 * scale, -2 * scale);
      ctx.lineTo(lx * scale + legPhase * 0.5, -12 * scale + legLift);
      ctx.lineTo(lx * 1.3 * scale + legPhase, 16 * scale);
      ctx.stroke();
    }
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.ellipse(-10 * scale, 0, 16 * scale, 12 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = main;
    ctx.beginPath();
    ctx.ellipse(8 * scale, 0, 10 * scale, 8 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff3333";
    ctx.fillRect(13 * scale, -3 * scale, 2.5 * scale, 2.5 * scale);
    ctx.fillRect(13 * scale, 1 * scale, 2.5 * scale, 2.5 * scale);
    ctx.fillRect(16 * scale, -1 * scale, 2 * scale, 2 * scale);

  } else if (kind === "bandit") {
    const legSwing = stride * 8 * scale;
    const armSwing = -stride * 6 * scale;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 5 * scale;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-6 * scale, 8 * scale);
    ctx.lineTo(-8 * scale - legSwing, 22 * scale);
    ctx.moveTo(6 * scale, 8 * scale);
    ctx.lineTo(8 * scale + legSwing, 22 * scale);
    ctx.stroke();
    ctx.fillStyle = "#19120c";
    ctx.fillRect(-12 * scale - legSwing, 20 * scale, 7 * scale, 4 * scale);
    ctx.fillRect(4 * scale + legSwing, 20 * scale, 7 * scale, 4 * scale);

    ctx.fillStyle = main;
    roundRect(-10 * scale, -12 * scale, 20 * scale, 22 * scale, 4 * scale);
    ctx.fill();

    ctx.strokeStyle = dark;
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.moveTo(-10 * scale, -6 * scale);
    ctx.lineTo(-14 * scale + armSwing, 6 * scale);
    ctx.moveTo(10 * scale, -6 * scale);
    ctx.lineTo(16 * scale - armSwing, 4 * scale);
    ctx.stroke();
    ctx.strokeStyle = "#e8edf0";
    ctx.lineWidth = 2.5 * scale;
    ctx.beginPath();
    ctx.moveTo(16 * scale - armSwing, 4 * scale);
    ctx.lineTo(24 * scale - armSwing, 0);
    ctx.stroke();

    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(0, -18 * scale, 8 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.fillRect(-8 * scale, -24 * scale, 16 * scale, 8 * scale);
    ctx.fillRect(-6 * scale, -17 * scale, 12 * scale, 3 * scale);

  } else if (kind === "golem") {
    const stompSwing = stride * 6 * scale;
    ctx.fillStyle = dark;
    roundRect(-16 * scale - stompSwing * 0.5, 10 * scale, 12 * scale, 14 * scale, 3 * scale);
    ctx.fill();
    roundRect(4 * scale + stompSwing * 0.5, 10 * scale, 12 * scale, 14 * scale, 3 * scale);
    ctx.fill();

    ctx.fillStyle = main;
    roundRect(-18 * scale, -16 * scale, 36 * scale, 28 * scale, 5 * scale);
    ctx.fill();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2.5 * scale;
    ctx.stroke();

    ctx.fillStyle = dark;
    roundRect(-25 * scale, -10 * scale, 10 * scale, 24 * scale, 3 * scale);
    ctx.fill();
    roundRect(15 * scale, -10 * scale, 10 * scale, 24 * scale, 3 * scale);
    ctx.fill();

    ctx.fillStyle = "#88e5ff";
    ctx.fillRect(-7 * scale, -6 * scale, 4 * scale, 4 * scale);
    ctx.fillRect(4 * scale, -6 * scale, 4 * scale, 4 * scale);

  } else if (kind === "specter") {
    const floatBob = Math.sin(cycle * 0.8) * 5 * scale;
    ctx.translate(0, -10 * scale + floatBob);
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 36 * scale);
    glow.addColorStop(0, "rgba(168, 85, 247, 0.65)");
    glow.addColorStop(1, "rgba(168, 85, 247, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 36 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = main;
    ctx.beginPath();
    ctx.moveTo(0, -22 * scale);
    ctx.quadraticCurveTo(18 * scale, 4 * scale, 10 * scale, 24 * scale);
    ctx.quadraticCurveTo(0, 14 * scale, -10 * scale, 24 * scale);
    ctx.quadraticCurveTo(-18 * scale, 4 * scale, 0, -22 * scale);
    ctx.fill();

    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.ellipse(0, -8 * scale, 9 * scale, 12 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = light;
    ctx.fillRect(-5 * scale, -10 * scale, 3 * scale, 3 * scale);
    ctx.fillRect(2 * scale, -10 * scale, 3 * scale, 3 * scale);

  } else if (kind === "drake") {
    const legFwd = stride * 6 * scale;
    const legBack = -stride * 6 * scale;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 5 * scale;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-8 * scale, 4 * scale);
    ctx.lineTo(-12 * scale + legFwd, 18 * scale);
    ctx.moveTo(8 * scale, 4 * scale);
    ctx.lineTo(12 * scale + legBack, 18 * scale);
    ctx.stroke();
    ctx.fillStyle = "#110505";
    ctx.fillRect(-16 * scale + legFwd, 16 * scale, 6 * scale, 4 * scale);
    ctx.fillRect(8 * scale + legBack, 16 * scale, 6 * scale, 4 * scale);

    const wingFlap = Math.sin(cycle * 1.2) * (8 * scale);
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(-6 * scale, -6 * scale);
    ctx.lineTo(-32 * scale, -28 * scale + wingFlap);
    ctx.lineTo(-20 * scale, 4 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(6 * scale, -6 * scale);
    ctx.lineTo(32 * scale, -28 * scale + wingFlap);
    ctx.lineTo(20 * scale, 4 * scale);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = main;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22 * scale, 14 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.ellipse(12 * scale, -12 * scale, 12 * scale, 8 * scale, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = light;
    ctx.lineWidth = 2.5 * scale;
    ctx.beginPath();
    ctx.moveTo(8 * scale, -18 * scale);
    ctx.lineTo(3 * scale, -28 * scale);
    ctx.moveTo(14 * scale, -18 * scale);
    ctx.lineTo(10 * scale, -29 * scale);
    ctx.stroke();
    ctx.fillStyle = "#ffff44";
    ctx.fillRect(16 * scale, -14 * scale, 3 * scale, 3 * scale);

  } else if (kind === "wisp") {
    const floatBob = Math.sin(cycle * 0.9) * 4 * scale;
    ctx.translate(0, -6 * scale + floatBob);
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 32 * scale);
    glow.addColorStop(0, monster.elite ? "rgba(181,140,255,0.85)" : "rgba(69,215,255,0.75)");
    glow.addColorStop(1, "rgba(69,215,255,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 32 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = main;
    ctx.beginPath();
    ctx.moveTo(0, -18 * scale);
    ctx.quadraticCurveTo(16 * scale, 0, 2 * scale, 18 * scale);
    ctx.quadraticCurveTo(-16 * scale, 0, 0, -18 * scale);
    ctx.fill();
  }

  ctx.restore();

  if (monster.boss) {
    const pulse = 1 + Math.sin(Date.now() * 0.006) * 0.08;
    ctx.strokeStyle = "rgba(255, 92, 66, 0.9)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 34 * scale * pulse, 13 * scale * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (monster.elite) {
    ctx.strokeStyle = "rgba(255, 218, 142, 0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 28 * scale, 10 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  const barW = monster.boss ? 68 : 48;
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.fillRect(p.x - barW / 2, p.y - 54 * scale + bodyBob, barW, monster.boss ? 8 : 6);
  ctx.fillStyle = monster.boss ? "#ff4e3a" : (monster.elite ? "#ffd36f" : "#ff7777");
  ctx.fillRect(p.x - barW / 2, p.y - 54 * scale + bodyBob, barW * (monster.hp / monster.maxHp), monster.boss ? 8 : 6);
  const closeToPlayer = me && Math.hypot(monster.x - me.x, monster.y - me.y) < 170;
  const isTarget = monster.id === combatTargetId;
  if (isTarget) drawTargetBox(p.x, p.y - 18 * scale + bodyBob, scale);
  const displayName = monster.boss ? `👑 ${monster.type}` : monster.type;
  if (monster.boss || monster.elite || closeToPlayer || isTarget) drawName(p.x, p.y - 62 * scale + bodyBob, displayName, isTarget ? "#ff3333" : (monster.boss ? "#ffae66" : (monster.elite ? "#ffe7a2" : "#ffc6c6")));
}

function drawEffectUnder(effect) {
  const p = toScreen(effect);
  const now = state.now || Date.now();
  const age = (now - effect.at) / 1300;
  const alpha = Math.max(0, 1 - age);
  if (effect.type === "telegraph") {
    const elapsed = now - effect.at;
    const duration = effect.duration || 1200;
    const progress = Math.min(1, Math.max(0, elapsed / duration));
    const radius = effect.radius || 95;
    ctx.save();
    ctx.fillStyle = `rgba(220, 35, 35, ${0.16 + progress * 0.26})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 60, 60, ${0.7 + Math.sin(now / 80) * 0.3})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = `rgba(255, 120, 40, ${0.3 + progress * 0.4})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius * progress, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (effect.type === "rune-gfb") {
    const r = (effect.radius || 105) * (0.35 + age * 0.72);
    ctx.save();
    const grad = ctx.createRadialGradient(p.x, p.y, r * 0.1, p.x, p.y, r);
    grad.addColorStop(0, `rgba(255, 240, 150, ${0.75 * alpha})`);
    grad.addColorStop(0.55, `rgba(255, 105, 25, ${0.55 * alpha})`);
    grad.addColorStop(1, "rgba(180, 20, 0, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 165, 50, ${0.85 * alpha})`;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (effect.type === "rune-uh") {
    ctx.save();
    ctx.strokeStyle = `rgba(90, 205, 255, ${0.85 * alpha})`;
    ctx.fillStyle = `rgba(110, 225, 255, ${0.24 * alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 18 + age * 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (effect.type === "rune-sd" && effect.tx) {
    const target = toScreen({ x: effect.tx, y: effect.ty });
    ctx.save();
    ctx.strokeStyle = `rgba(185, 90, 255, ${0.9 * alpha})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 12);
    ctx.lineTo(target.x, target.y - 12);
    ctx.stroke();
    ctx.strokeStyle = `rgba(24, 8, 36, ${0.95 * alpha})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 12);
    ctx.lineTo(target.x, target.y - 12);
    ctx.stroke();
    ctx.fillStyle = `rgba(195, 110, 255, ${0.85 * alpha})`;
    ctx.beginPath();
    ctx.arc(target.x, target.y - 12, 14 * (0.6 + age * 0.6), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (effect.type === "area") {
    ctx.strokeStyle = `rgba(181, 140, 255, ${0.6 * alpha})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(p.x, p.y, (effect.radius || 120) * (0.45 + age * 0.7), 0, Math.PI * 2);
    ctx.stroke();
  }
  if (effect.type === "bolt" && effect.tx) {
    const target = toScreen({ x: effect.tx, y: effect.ty });
    ctx.save();
    ctx.strokeStyle = `rgba(255, 130, 60, ${0.85 * alpha})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(target.x, target.y);
    ctx.stroke();
    ctx.fillStyle = "#ffdd88";
    ctx.beginPath();
    ctx.arc(target.x, target.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawEffectOver(effect) {
  const p = toScreen(effect);
  const age = ((state.now || Date.now()) - effect.at) / 1300;
  const alpha = Math.max(0, 1 - age);
  if (!effect.text) return;
  ctx.globalAlpha = alpha;
  ctx.font = "900 15px Inter, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = effect.type === "loot" ? "#ffc766" : effect.type === "hit" ? "#ff8a8a" : "#7de7ff";
  ctx.fillText(effect.text, p.x, p.y - 28 - age * 34);
  ctx.globalAlpha = 1;
}

function drawVignette(width, height) {
  const gradient = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.25, width / 2, height / 2, Math.max(width, height) * 0.72);
  gradient.addColorStop(0, "rgba(0,0,0,0)");
  gradient.addColorStop(1, "rgba(0,0,0,0.34)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

function drawName(x, y, text, color) {
  if (!settings.showNames) return;
  ctx.font = "700 11px Verdana, Inter, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillText(text, x + 1, y + 1);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function speech(x, y, text) {
  ctx.font = "11px Verdana, Inter, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  const shortText = text.length > 78 ? `${text.slice(0, 75)}...` : text;
  const width = Math.min(320, ctx.measureText(shortText).width + 22);
  ctx.fillStyle = "rgba(7, 12, 18, 0.86)";
  roundRect(x - width / 2, y, width, 32, 10);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 199, 102, 0.22)";
  ctx.stroke();
  ctx.fillStyle = "#eef7ff";
  ctx.fillText(shortText, x, y + 21);
}

function roundRect(x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function ensureGameModeIntegrity() {
  if (!me) return;
  if (!document.body.classList.contains("game-active") || !loginPanel.classList.contains("hidden") || !characterPanel.classList.contains("hidden")) {
    enterGameMode();
  }
}

let botRetreatUntil = 0;
let lastBotPotAt = 0;
let lastBotLootAt = 0;
let lastBotNavGoal = null;
let lastBotNavAt = 0;
let lastBotSkillAt = 0;
let botTargetStuckSince = 0;
let botLastTargetId = null;

function updateBotStatusUi() {
  const btn = document.querySelector(".bot-toggle");
  if (btn) {
    btn.innerHTML = `🤖 ${botActive ? `Bot Ativo · ${escapeHtml(botStatus)}` : "Ligar Bot [Z]"}`;
    btn.classList.toggle("active", botActive);
  }
}

const botIgnoredTargets = new Map();
const botIgnoredCorpses = new Map();
const botCorpseAttempts = new Map();
let botPatrolIndex = 0;
let botCheckPosX = 0;
let botCheckPosY = 0;
let botCheckPosAt = 0;
let botUnstuckUntil = 0;

function pickUnstuckPoint(mePos, floor) {
  const colliders = getClientColliders(floor, { treatCityAsSolidBox: !me?.inSafeArea });
  const maxW = Number(world.width || 4800) - 80;
  const maxH = Number(world.height || 3200) - 80;
  const angles = [0, Math.PI / 2, Math.PI, -Math.PI / 2, Math.PI / 4, (3 * Math.PI) / 4, -Math.PI / 4, (-3 * Math.PI) / 4];
  const baseOffset = Math.floor(Math.random() * angles.length);
  for (let i = 0; i < angles.length; i += 1) {
    const ang = angles[(baseOffset + i) % angles.length];
    const tx = Math.max(80, Math.min(maxW, Math.round(mePos.x + Math.cos(ang) * 140)));
    const ty = Math.max(80, Math.min(maxH, Math.round(mePos.y + Math.sin(ang) * 140)));
    if (!pointCollidesWithObstacle(tx, ty, 20, colliders) && isLineClear(mePos.x, mePos.y, tx, ty, colliders, 18)) {
      return { x: tx, y: ty };
    }
  }
  const city = activeSettlement();
  return city ? { x: city.x, y: city.y + (city.height || 510) / 2 + 120 } : { x: mePos.x, y: mePos.y + 120 };
}

function setBotNavDestination(dest, corpseId = null) {
  const now = Date.now();
  if (clickDestination && lastBotNavGoal) {
    const distFromGoal = Math.hypot(lastBotNavGoal.x - dest.x, lastBotNavGoal.y - dest.y);
    if (distFromGoal < 55 && now - lastBotNavAt < 900) {
      return;
    }
  }
  lastBotNavGoal = { x: dest.x, y: dest.y };
  lastBotNavAt = now;
  setNavDestination(dest, corpseId, { treatCityAsSolidBox: Boolean(me && !me.inSafeArea) });
}

function updateBot() {
  if (!botActive || !me || me.dead || isAuthScreenOpen()) return;
  const now = Date.now();
  if (now - lastBotActionAt < 140) return;
  lastBotActionAt = now;

  // Detector real de travamento: se tentando andar e não saiu do lugar em 1.4s, desvia imediatamente
  if (!botCheckPosAt || Math.hypot(me.x - botCheckPosX, me.y - botCheckPosY) > 14) {
    botCheckPosX = me.x;
    botCheckPosY = me.y;
    botCheckPosAt = now;
  } else if (clickDestination && now - botCheckPosAt > 1400 && now > botUnstuckUntil) {
    if (combatTargetId) {
      botIgnoredTargets.set(combatTargetId, now + 10000);
      combatTargetId = null;
    }
    const detour = pickUnstuckPoint(me, Number(me.floor || 1));
    botUnstuckUntil = now + 1200;
    botCheckPosAt = now;
    lastBotNavGoal = null;
    botStatus = "Desviando de obstáculo...";
    updateBotStatusUi();
    setNavDestination(detour, null, { treatCityAsSolidBox: Boolean(!me.inSafeArea) });
    return;
  }
  if (now < botUnstuckUntil && clickDestination) return;

  // 1. Sobrevivência e Autocura
  const hpPct = (me.hp || 1) / (me.maxHp || 1);
  if (hpPct < 0.55 && now - lastBotPotAt > 1500) {
    const pot = (me.inventory || []).find(
      (item) => item && (item.id === "moon-herb" || (hpPct < 0.4 && item.id === "rune-uh") || item.category === "consumable" || (item.usable && !item.runeType && item.id !== "blank-rune" && (item.hp > 0 || String(item.id).includes("herb") || String(item.id).includes("potion"))))
    );
    if (pot) {
      lastBotPotAt = now;
      send({ type: "useItem", itemUid: pot.uid || pot.id });
      botStatus = "Curando com poção/erva...";
      updateBotStatusUi();
    } else {
      const healSkill = (me.skills || []).find((s) => s.heal > 0 || s.id === "mend");
      if (healSkill && (Number(healSkill.availableAt || 0) <= now)) {
        healSkill.availableAt = now + (healSkill.cooldown || 2500);
        send({ type: "skill", skillId: healSkill.id });
        botStatus = "Usando cura mágica!";
        updateBotStatusUi();
      }
    }
  }

  // Recuo se vida crítica (< 25%)
  if (hpPct < 0.25) {
    botRetreatUntil = Math.max(botRetreatUntil, now + 2000);
  }

  // 2. Esquiva Tática de Áreas Perigosas (Telegrafias Sísmicas / Golpes no Chão)
  const danger = (state.effects || []).find((eff) => {
    if (eff.type !== "telegraph") return false;
    if (Number(eff.floor || 1) !== Number(me.floor || 1)) return false;
    const rad = (eff.radius || 95) + 36;
    return Math.hypot(me.x - eff.x, me.y - eff.y) < rad;
  });

  if (danger) {
    botStatus = "Esquivando de perigo sísmico!";
    updateBotStatusUi();
    const angle = Math.atan2(me.y - danger.y, me.x - danger.x);
    const escapeDist = (danger.radius || 95) + 52;
    const escapeX = Math.round(danger.x + Math.cos(angle) * escapeDist);
    const escapeY = Math.round(danger.y + Math.sin(angle) * escapeDist);
    setBotNavDestination({ x: escapeX, y: escapeY });
    return;
  }

  // Recuo tático se a vida estiver crítica
  if (now < botRetreatUntil) {
    const nearMon = (state.monsters || []).find(
      (m) => m.hp > 0 && Number(m.floor || 1) === Number(me.floor || 1) && Math.hypot(m.x - me.x, m.y - me.y) < 220
    );
    if (nearMon) {
      botStatus = "Vida baixa! Recuando...";
      updateBotStatusUi();
      const angle = Math.atan2(me.y - nearMon.y, me.x - nearMon.x);
      const fleeX = Math.round(me.x + Math.cos(angle) * 160);
      const fleeY = Math.round(me.y + Math.sin(angle) * 160);
      setBotNavDestination({ x: fleeX, y: fleeY });
      return;
    }
  }

  // 3. Se estiver na Cidade / Área Segura, sair pelo portão principal
  // 3. Se estiver na Cidade / Área Segura, sair pelo portão sul
  if (me.inSafeArea) {
    const city = activeSettlement();
    if (city) {
      const gateY = city.y + (city.height || 510) / 2 + 80;
      const exitGate = { x: city.x, y: gateY };
      if (Math.hypot(me.x - exitGate.x, me.y - exitGate.y) > 25) {
        botStatus = "Saindo da cidade para o campo de caça...";
        updateBotStatusUi();
        setBotNavDestination(exitGate);
        return;
      }
    }
  }

  // 4. Auto-Loot de Despojos Próprios (ou livres de proteção)
  for (const [cid, until] of botIgnoredCorpses.entries()) {
    if (until <= now) botIgnoredCorpses.delete(cid);
  }
  const invList = me.inventory || [];
  const invLimit = Number(me.inventoryLimit || 48);
  const bagFull = invList.length >= invLimit;
  const canTakeItem = (it) => {
    if (!it) return false;
    if (!bagFull) return true;
    const isStackable = it.stackable === true || it.kind === "consumivel" || it.kind === "consumível" || it.kind === "runa" || it.kind === "material";
    if (!isStackable) return false;
    return invList.some((inv) => inv.id === it.id && Number(inv.qty || 1) < Number(inv.maxStack || 99));
  };

  const nearbyCorpses = (state.corpses || [])
    .filter((c) => {
      if (Number(c.floor || 1) !== Number(me.floor || 1)) return false;
      if (botIgnoredCorpses.has(c.id)) return false;
      const hasGold = Number(c.gold || 0) > 0;
      const hasCollectableItems = Array.isArray(c.items) && c.items.some(canTakeItem);
      if (!hasGold && !hasCollectableItems) return false;
      const isMyKill = !c.killerId || c.killerId === me.id;
      const isPublic = now > (c.createdAt || 0) + 18000;
      return isMyKill || isPublic;
    })
    .map((c) => ({
      corpse: c,
      dist: Math.hypot(c.x - me.x, c.y - me.y),
      hasGold: Number(c.gold || 0) > 0,
      hasCollectableItems: Array.isArray(c.items) && c.items.some(canTakeItem),
    }))
    .filter((entry) => entry.dist <= 260)
    .sort((a, b) => a.dist - b.dist);

  if (nearbyCorpses.length > 0) {
    const closestCorpse = nearbyCorpses[0];
    if (closestCorpse.dist <= 68) {
      if (now - lastBotLootAt > 400) {
        lastBotLootAt = now;
        const cid = closestCorpse.corpse.id;
        const tries = (botCorpseAttempts.get(cid) || 0) + 1;
        botCorpseAttempts.set(cid, tries);
        if (tries >= 2) {
          botIgnoredCorpses.set(cid, now + 30000);
          botCorpseAttempts.delete(cid);
        }
        if (closestCorpse.hasCollectableItems) {
          send({ type: "loot_corpse", corpseId: cid, takeAll: true });
          botStatus = "Coletando despojos!";
        } else {
          send({ type: "loot_corpse", corpseId: cid, lootGold: true });
          botStatus = "Coletando ouro (mochila cheia)!";
        }
        updateBotStatusUi();
      }
      return;
    } else if (!combatTargetId || closestCorpse.dist < 110) {
      botStatus = bagFull ? "Indo coletar ouro (mochila cheia)..." : "Indo coletar despojos...";
      updateBotStatusUi();
      setBotNavDestination(closestCorpse.corpse, closestCorpse.corpse.id);
      return;
    }
  }

  // 5. Seleção de Monstro e Combate Automático
  const currentFloor = Number(me.floor || 1);
  for (const [id, until] of botIgnoredTargets.entries()) {
    if (until <= now) botIgnoredTargets.delete(id);
  }
  const allFloorMonsters = (state.monsters || [])
    .filter((m) => m.hp > 0 && Number(m.floor || 1) === currentFloor)
    .map((m) => ({ monster: m, dist: Math.hypot(m.x - me.x, m.y - me.y) }))
    .sort((a, b) => a.dist - b.dist);
  const nonIgnored = allFloorMonsters.filter((entry) => !botIgnoredTargets.has(entry.monster.id));
  const floorMonsters = nonIgnored.length ? nonIgnored : allFloorMonsters;

  if (floorMonsters.length === 0) {
    const huntRegions = globalThis.ASTERIA_REGIONS?.regions(currentFloor) || [];
    let targetRegion = huntRegions[botPatrolIndex % Math.max(1, huntRegions.length)] || { x: 1050, y: 2250 };
    if (huntRegions.length > 1 && Math.hypot(me.x - targetRegion.x, me.y - targetRegion.y) < 130) {
      botPatrolIndex = (botPatrolIndex + 1) % huntRegions.length;
      targetRegion = huntRegions[botPatrolIndex];
    }
    botStatus = `Patrulhando ${targetRegion.name || "campos de caça"}...`;
    combatTargetId = null;
    updateBotStatusUi();
    setBotNavDestination(targetRegion);
    return;
  }

  let target = null;
  if (combatTargetId && !botIgnoredTargets.has(combatTargetId)) {
    target = floorMonsters.find((entry) => entry.monster.id === combatTargetId)?.monster;
    if (target && Math.hypot(target.x - me.x, target.y - me.y) > 650) target = null;
  }

  if (target && target.id === botLastTargetId) {
    if (now - botTargetStuckSince > 4500 && Math.hypot(target.x - me.x, target.y - me.y) > 150) {
      botIgnoredTargets.set(target.id, now + 10000);
      target = null;
      botTargetStuckSince = now;
    }
  } else {
    botLastTargetId = target?.id || null;
    botTargetStuckSince = now;
  }

  if (!target) {
    const nextEntry = floorMonsters.find((entry) => entry.monster.id !== botLastTargetId) || floorMonsters[0];
    target = nextEntry.monster;
    combatTargetId = target.id;
    botLastTargetId = target.id;
    botTargetStuckSince = now;
  }

  const isRanged = me.className === "Patrulheiro" || me.className === "Arcanista";
  const attackRange = isRanged ? 140 : 78;
  const chaseRange = attackRange + 25;
  const dist = Math.hypot(target.x - me.x, target.y - me.y);

  if (dist > chaseRange) {
    botStatus = `Aproximando de ${target.type}...`;
    updateBotStatusUi();
    const angle = Math.atan2(target.y - me.y, target.x - me.x);
    const stopOffset = isRanged ? 95 : 45;
    const destX = Math.round(target.x - Math.cos(angle) * stopOffset);
    const destY = Math.round(target.y - Math.sin(angle) * stopOffset);
    setBotNavDestination({ x: destX, y: destY });
  } else {
    if (clickDestination) {
      clickDestination = null;
      send({ type: "input", dx: 0, dy: 0 });
    }
    botStatus = `Combatendo ${target.type}!`;
    updateBotStatusUi();

    // Rotação de Habilidades
    if (now - lastBotSkillAt > 900) {
      const usableSkills = (me.skills || []).filter((s) => {
        if (s.type === "self" && s.heal) return false;
        const cdOk = (Number(s.availableAt || 0) <= now);
        const manaOk = !s.mana || (me.mana >= s.mana);
        return cdOk && manaOk;
      });

      if (usableSkills.length > 0) {
        const chosenSkill = usableSkills[Math.floor(Math.random() * usableSkills.length)];
        chosenSkill.availableAt = now + (chosenSkill.cooldown || 2200);
        lastBotSkillAt = now;
        send({ type: "skill", skillId: chosenSkill.id, targetId: target.id });
      }
    }

    // Ataque Básico
    if (now - lastAttackAt > 820) {
      send({ type: "attack", attackId: target.id });
      lastAttackAt = now;
    }
  }
}

function processCC() {
  if (botActive || !ccAtivo || !me || me.dead) return;
  const now = Date.now();
  if (now - lastAttackAt < 800) return; 

  let target = state.monsters.find(m => m.id === ccTargetId && !m.dead && m.floor === me.floor);
  if (!target) {
    let closest = null;
    let minDist = 400;
    state.monsters.forEach(m => {
      if (m.dead || m.floor !== me.floor) return;
      const d = Math.hypot(m.x - me.x, m.y - me.y);
      if (d < minDist) {
        minDist = d;
        closest = m;
      }
    });
    target = closest;
    if (target) ccTargetId = target.id;
  }

  if (target) {
    const dist = Math.hypot(target.x - me.x, target.y - me.y);
    if (dist > 80) {
      const angle = Math.atan2(target.y - me.y, target.x - me.x);
      const destX = Math.round(target.x - Math.cos(angle) * 40);
      const destY = Math.round(target.y - Math.sin(angle) * 40);
      clickDestination = { x: destX, y: destY };
      const moveDist = Math.hypot(destX - me.x, destY - me.y);
      if (moveDist > 4) {
        send({
          type: "input",
          dx: (destX - me.x) / moveDist,
          dy: (destY - me.y) / moveDist,
          destination: { x: destX, y: destY },
        });
      }
    } else {
      if (clickDestination) {
        clickDestination = null;
        send({ type: "input", dx: 0, dy: 0 });
      }
      if (now - lastAttackAt > 850) {
        send({ type: "attack", attackId: target.id });
        lastAttackAt = now;
      }
    }
  } else {
    ccTargetId = null;
    if (clickDestination) {
      clickDestination = null;
      send({ type: "input", dx: 0, dy: 0 });
    }
  }
}

function processCombatTarget() {
  if (botActive || ccAtivo) return;
  const target = getActiveTarget();
  if (!target) {
    if (combatWasChasing) {
      combatWasChasing = false;
      send({ type: "input", dx: 0, dy: 0 });
    }
    return;
  }

  const now = Date.now();
  const isRanged = me.className === "Patrulheiro" || me.className === "Arcanista";
  const attackRange = isRanged ? 150 : 85;
  const dist = Math.hypot(target.x - me.x, target.y - me.y);

  const { dx, dy } = movementVector();
  if (!dx && !dy && !clickDestination) {
    if (dist > attackRange) {
      if (now - lastCombatChaseSentAt >= 100) {
        lastCombatChaseSentAt = now;
        combatWasChasing = true;
        send({
          type: "input",
          dx: (target.x - me.x) / dist,
          dy: (target.y - me.y) / dist,
          destination: { x: target.x, y: target.y },
        });
      }
    } else if (combatWasChasing) {
      combatWasChasing = false;
      send({ type: "input", dx: 0, dy: 0 });
    }
  }

  if (dist <= attackRange && now - lastAttackAt > 850) {
    send({ type: "attack", attackId: target.id });
    lastAttackAt = now;
  }
}

function loop() {
  try {
    ensureGameModeIntegrity();
    if (botActive) updateBot();
    processCC();
    processCombatTarget();
    checkActiveCorpseDistance();
    drawWorld();
  } catch (error) {
    console.error("Loop de renderização falhou", error);
  }
  requestAnimationFrame(loop);
}

setInterval(sendInput, 55);
loop();
