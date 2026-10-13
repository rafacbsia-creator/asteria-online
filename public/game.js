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
const inventoryGold = document.querySelector("#inventory-gold");
const skillbar = document.querySelector("#skillbar");
const deathPanel = document.querySelector("#death-panel");
const respawnButton = document.querySelector("#respawn-button");
const progressPanel = document.querySelector("#progress-panel");
const progressSummary = document.querySelector("#progress-summary");
const achievementList = document.querySelector("#achievement-list");
const historyList = document.querySelector("#history-list");
const questsPanel = document.querySelector("#quests-panel");
const questList = document.querySelector("#quest-list");
const shopPanel = document.querySelector("#shop-panel");
const shopTitle = document.querySelector("#shop-title");
const shopGold = document.querySelector("#shop-gold");
const shopList = document.querySelector("#shop-list");
const shopTabs = document.querySelector(".shop-tabs");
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
  lastInventorySignature = "";
  settings.showSkillsPanel = false;
  inventoryPanel.classList.add("hidden");
  progressPanel.classList.add("hidden");
  questsPanel.classList.add("hidden");
  shopPanel.classList.add("hidden");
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

const groundPebbles = Array.from({ length: 260 }, (_, index) => {
  const a = Math.sin(index * 321) * 10000;
  const b = Math.sin(index * 654) * 10000;
  return {
    x: 40 + (a - Math.floor(a)) * 3120,
    y: 40 + (b - Math.floor(b)) * 2120,
    r: 1 + (index % 3),
    color: index % 4 === 0 ? "rgba(255,225,160,0.08)" : "rgba(0,0,0,0.10)",
  };
});

const decor = Array.from({ length: 128 }, (_, index) => {
  const seed = Math.sin(index * 999) * 10000;
  const rand = seed - Math.floor(seed);
  const seed2 = Math.sin(index * 733) * 10000;
  const rand2 = seed2 - Math.floor(seed2);
  return {
    x: 80 + rand * 3040,
    y: 80 + rand2 * 2040,
    type: index % 11 === 0 ? "crystal" : index % 5 === 0 ? "stone" : "tree",
    size: 0.75 + ((index * 37) % 60) / 100,
  };
});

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
    if (!stored) return;
    authSession = JSON.parse(stored);
    const profile = await api("/api/me");
    const username = profile.user?.username || "Viajante";
    accountInput.value = username;
    nameInput.value = username;
    updateCharacterPreview();
    loginPanel.classList.add("hidden");
    characterPanel.classList.remove("hidden");
    await loadSavedCharacters();
  } catch (_) {
    saveSession(null);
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

function updateCharacterPreview() {
  const style = classStyles[classInput.value] || classStyles.Guardião;
  previewAvatar.textContent = "";
  previewAvatar.dataset.class = classInput.value;
  previewAvatar.classList.add("atlas-avatar");
  previewName.textContent = nameInput.value || "Viajante";
  previewClass.textContent = `${classInput.value} · corpo, arma e traje em camadas`;
}

function classIcon(className) {
  return (classStyles[className] || classStyles.Guardião).icon;
}

async function loadSavedCharacters() {
  const account = encodeURIComponent(accountInput.value.trim() || "");
  savedCharacterList.innerHTML = `<div class="empty-state">Carregando personagens...</div>`;
  try {
    const payload = await api(`/api/characters?account=${account}`);
    const characters = payload.characters || [];
    if (!characters.length) {
      savedCharacterList.innerHTML = `<div class="empty-state">Nenhum personagem salvo para esta conta. Crie um novo abaixo.</div>`;
      return;
    }
    savedCharacterList.innerHTML = characters.map((character) => {
      const last = character.lastHistory?.[0]?.text || "Sem histórico recente.";
      return `
        <article class="saved-character-card" data-key="${escapeHtml(character.key)}" data-name="${escapeHtml(character.name)}" data-class="${escapeHtml(character.className)}">
          <button class="saved-character-select" type="button" aria-label="Selecionar ${escapeHtml(character.name)}">
            <span class="saved-character-avatar atlas-avatar" data-class="${escapeHtml(character.className)}"></span>
            <span class="saved-character-main">
              <strong>${escapeHtml(character.name)} · ${escapeHtml(character.className)}</strong>
              <span>Nível ${character.level} · ${character.gold} ouro · 🏆 ${character.achievementsCount}</span>
              <span class="saved-character-history">${escapeHtml(last)}</span>
            </span>
            <span class="saved-character-meta">${character.stats?.kills || 0} abates<br>${character.inventoryCount || 0} itens</span>
          </button>
          <button class="delete-character-button" type="button" title="Excluir personagem">Excluir</button>
        </article>`;
    }).join("");
  } catch (error) {
    savedCharacterList.innerHTML = `<div class="empty-state">Não foi possível carregar personagens salvos.</div>`;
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
});

settingsButton.addEventListener("click", () => settingsPanel.classList.remove("hidden"));
gameMenuButton.addEventListener("click", () => settingsPanel.classList.remove("hidden"));
closeSettingsButton.addEventListener("click", () => settingsPanel.classList.add("hidden"));
function disconnectFromWorld() {
  me = null;
  clearTimeout(reconnectTimer);
  reconnectTimer = null;
  pendingMessages.length = 0;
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

function toggleSkillsPanel() {
  settings.showSkillsPanel = !settings.showSkillsPanel;
  applyWindowVisibility();
  if (settings.showSkillsPanel) renderSkillsPanel();
}

function closeTopGamePanel() {
  if (!itemContextMenu.classList.contains("hidden")) { closeItemContextMenu(); return; }
  if (!settingsPanel.classList.contains("hidden")) return settingsPanel.classList.add("hidden");
  if (!corpsePanel.classList.contains("hidden")) { closeCorpsePanel(); return; }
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
  if (command === "skills") toggleSkillsPanel();
  if (command === "battle") toggleBattlePanel();
  if (command === "bot") toggleBot();
  if (command === "settings") settingsPanel.classList.remove("hidden");
  if (command === "hud") { settings.showHud = !settings.showHud; applyWindowVisibility(); }
  if (command === "close") closeTopGamePanel();
});

function toggleBot() {
  botActive = !botActive;
  if (botActive) {
    botStatus = "Procurando alvos...";
    addChat("Bot", "🤖 Modo Bot [Auto-Hunt] ATIVADO! Caçando monstros, desviando de perigos e coletando despojos automaticamente.", { channel: "local" });
  } else {
    botStatus = "Inativo";
    clickDestination = null;
    combatTargetId = null;
    if (me && ws?.readyState === WebSocket.OPEN) send({ type: "input", dx: 0, dy: 0 });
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
  const payload = {
    account: accountInput.value.trim() || "Viajante",
    name: nameInput.value || "Viajante",
    className: classInput.value,
  };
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

function scheduleReconnect(reason = "Conexão instável") {
  if (!me || reconnectTimer) return;
  reconnectAttempts += 1;
  const delay = Math.min(8000, 600 * reconnectAttempts);
  setConnectionStatus(`${reason} — reconectando em ${(delay / 1000).toFixed(1)}s`);
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connectSocket(true);
  }, delay);
}

async function connectSocket(isReconnect = false) {
  if (!me) return;
  if (ws && [WebSocket.OPEN, WebSocket.CONNECTING].includes(ws.readyState)) return;
  setConnectionStatus(isReconnect ? "Reconectando personagem..." : "Conectando em tempo real...");
  const protocol = location.protocol === "https:" ? "wss" : "ws";
  const token = await accessToken();
  ws = new WebSocket(`${protocol}://${location.host}/ws?id=${me.id}`, ["asteria", token]);
  ws.addEventListener("open", () => {
    reconnectAttempts = 0;
    lastStateAt = Date.now();
    setConnectionStatus("Online em tempo real", true);
    flushPendingMessages();
  });
  ws.addEventListener("message", (event) => {
    lastStateAt = Date.now();
    const payload = JSON.parse(event.data);
    if (payload.type === "state") {
      state = payload;
      world = payload.world;
      const current = state.players.find((player) => player.id === me?.id);
      if (current) {
        me = current;
        missingPlayerStates = 0;
      } else if (me) {
        missingPlayerStates += 1;
        if (missingPlayerStates >= 3) recoverMissingPlayer();
      }
      renderHud();
      renderBattleList();
      renderChat();
      renderInventory();
      renderSkillbar();
      renderProgress();
      renderQuests();
      renderShop();
      renderTopBars();
      renderSkillsPanel();
      renderCorpsePanel();
      deathPanel.classList.toggle("hidden", !me?.dead);
    }
  });
  ws.addEventListener("close", () => scheduleReconnect("Conexão caiu"));
  ws.addEventListener("error", () => {
    try { ws.close(); } catch (_) {}
    scheduleReconnect("Erro de conexão");
  });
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
  if (pendingMessages.length < 20) pendingMessages.push(payload);
  scheduleReconnect("Comando em fila");
}

setInterval(() => {
  if (!me || !ws || ws.readyState !== WebSocket.OPEN) return;
  if (Date.now() - lastStateAt > 5000) {
    try { ws.close(); } catch (_) {}
    scheduleReconnect("Estado do mundo travou");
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

  if (event.key.toLowerCase() === "c") {
    toggleSkillsPanel();
    return;
  }

  if (event.key === "Enter") {
    chatInput.focus();
    return;
  }
  if (event.key === "Escape") {
    if (!deathPanel.classList.contains("hidden")) return;
    chatInput.blur();
    closeTopGamePanel();
    combatTargetId = null;
    return;
  }
  if (document.activeElement === chatInput) return;

  const key = event.key.toLowerCase();
  if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
    clickDestination = null;
    pendingMouseSkill = null;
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

inventoryGrid.addEventListener("click", (event) => {
  const slot = event.target.closest(".item-slot[data-uid]");
  if (!slot || !me) return;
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
  const item = (me.inventory || []).find((entry) => (entry.uid || entry.id) === slot.dataset.uid);
  if (!item) return;
  itemContextMenu.dataset.uid = slot.dataset.uid;
  itemContextMenu.innerHTML = `
    <div class="item-context-title">${globalThis.ASTERIA_ITEMS?.markup(item, "context-item-icon") || escapeHtml(item.icon || "◌")}<span><strong>${escapeHtml(item.name)}</strong><small>x${Number(item.qty || 1)} · ${escapeHtml(item.rarity || "comum")}</small></span></div>
    <button type="button" data-item-action="sell">🪙 Vender por ${Number(item.sellValue || 1)} ouro</button>
    <button type="button" data-item-action="delete" class="danger">🗑️ Descartar 1 unidade</button>
    <button type="button" data-item-action="cancel">Cancelar</button>`;
  itemContextMenu.classList.remove("hidden");
  const menuWidth = 230;
  const menuHeight = 154;
  itemContextMenu.style.left = `${Math.max(8, Math.min(window.innerWidth - menuWidth - 8, event.clientX))}px`;
  itemContextMenu.style.top = `${Math.max(8, Math.min(window.innerHeight - menuHeight - 8, event.clientY))}px`;
});

inventoryGrid.addEventListener("pointermove", (event) => {
  const slot = event.target.closest(".item-slot[data-uid]");
  const tooltip = slot?.querySelector(".item-tooltip");
  if (!tooltip) return;
  const tooltipWidth = 230;
  const left = event.clientX + tooltipWidth + 28 > window.innerWidth ? event.clientX - tooltipWidth - 18 : event.clientX + 18;
  tooltip.style.left = `${Math.max(8, left)}px`;
  tooltip.style.top = `${Math.max(12, Math.min(window.innerHeight - 170, event.clientY - 38))}px`;
});

itemContextMenu.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-item-action]");
  if (!button) return;
  const uid = itemContextMenu.dataset.uid;
  if (uid && button.dataset.itemAction === "sell") { lastInventorySignature = ""; send({ type: "sellItem", itemUid: uid }); }
  if (uid && button.dataset.itemAction === "delete") { lastInventorySignature = ""; send({ type: "deleteItem", itemUid: uid }); }
  closeItemContextMenu();
});

window.addEventListener("pointerdown", (event) => {
  if (!itemContextMenu.classList.contains("hidden") && !event.target.closest("#item-context-menu") && !event.target.closest(".item-slot[data-uid]")) closeItemContextMenu();
});

questList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-quest-id]");
  if (!button || button.disabled || !me) return;
  send({ type: "claimQuest", questId: button.dataset.questId });
});

shopTabs?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-shop-tab]");
  if (!button) return;
  activeShopTab = button.dataset.shopTab || "buy";
  shopTabs.querySelectorAll("[data-shop-tab]").forEach((tab) => tab.classList.toggle("active", tab === button));
  renderShop();
});

shopList?.addEventListener("click", (event) => {
  const buyButton = event.target.closest("button[data-buy-item]");
  const sellButton = event.target.closest("button[data-sell-item]");
  if (!me) return;
  if (buyButton) {
    lastInventorySignature = "";
    send({ type: "buyItem", npcId: activeShopNpcId, itemId: buyButton.dataset.buyItem });
    return;
  }
  if (sellButton) { lastInventorySignature = ""; send({ type: "sellItem", itemUid: sellButton.dataset.sellItem }); }
});

respawnButton.addEventListener("click", () => {
  send({ type: "respawn" });
});

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!me || !chatInput.value.trim()) return;
  send({ type: "chat", text: chatInput.value });
  chatInput.value = "";
  if (chatCounter) chatCounter.textContent = "0/160";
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
  if (chatChannelTitle) chatChannelTitle.textContent = activeChatChannel === "local" ? "Mensagens de jogadores" : activeChatChannel === "system" ? "Mensagens do sistema" : "Todos os canais";
  renderChat();
});

skillsList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-attribute]");
  if (!button || !me || Number(me.talentPoints || 0) <= 0) return;
  send({ type: "allocateAttribute", attribute: button.dataset.attribute });
});

skillbar.addEventListener("click", (event) => {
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

canvas.addEventListener("mousedown", (event) => {
  if (!me || me.dead || event.button !== 0) return;
  const point = mapPointFromMouse(event);
  const shopNpc = shopNpcAtPoint(point);
  if (shopNpc && Math.hypot(shopNpc.x - me.x, shopNpc.y - me.y) <= 280) {
    openShopPanel(shopNpc);
    clickDestination = null;
    pendingMouseSkill = null;
    canvas.focus();
    return;
  }
  const clickedTarget = targetAtPoint(point, 42);
  if (clickedTarget) {
    combatTargetId = clickedTarget.id;
    clickDestination = null;
    pendingMouseSkill = null;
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
    canvas.focus();
    return;
  }
  pendingMouseSkill = null;
  setNavDestination(point);
  canvas.focus();
});

canvas.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  if (!me || me.dead) return;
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
  if (dx || dy) {
    clickDestination = null;
    pendingMouseSkill = null;
    send({ type: "input", dx, dy });
    return;
  }
  if (processPendingMouseSkill()) return;
  if (!clickDestination) { send({ type: "input", dx: 0, dy: 0 }); return; }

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
    send({ type: "input", dx: 0, dy: 0 });
    return;
  }
  const now = Date.now();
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
    send({ type: "input", dx: 0, dy: 0 });
    return;
  }
  clickDestination.lastDistance = distance;
  send({ type: "input", dx: (clickDestination.x - me.x) / distance, dy: (clickDestination.y - me.y) / distance, destination: { x: clickDestination.x, y: clickDestination.y } });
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

function getClientColliders(floor = 1) {
  const city = activeSettlement();
  if (!city) return [];
  const left = city.x - city.width / 2;
  const right = city.x + city.width / 2;
  const top = city.y - city.height / 2;
  const bottom = city.y + city.height / 2;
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

function lineIntersectsBox(x1, y1, x2, y2, box, pad = 18) {
  const minX = box.x - pad;
  const maxX = box.x + box.width + pad;
  const minY = box.y - pad;
  const maxY = box.y + box.height + pad;

  if (Math.max(x1, x2) < minX || Math.min(x1, x2) > maxX ||
      Math.max(y1, y2) < minY || Math.min(y1, y2) > maxY) {
    return false;
  }
  if (x1 >= minX && x1 <= maxX && y1 >= minY && y1 <= maxY) return true;
  if (x2 >= minX && x2 <= maxX && y2 >= minY && y2 <= maxY) return true;

  const dx = x2 - x1;
  const dy = y2 - y1;
  let t0 = 0;
  let t1 = 1;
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

function isLineClear(x1, y1, x2, y2, colliders) {
  for (let i = 0; i < colliders.length; i++) {
    if (lineIntersectsBox(x1, y1, x2, y2, colliders[i], 18)) return false;
  }
  return true;
}

function findPath(start, goal, colliders) {
  if (isLineClear(start.x, start.y, goal.x, goal.y, colliders)) {
    return [goal];
  }

  const nodes = [start];
  const cornerPad = 26;
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    const pts = [
      { x: c.x - cornerPad, y: c.y - cornerPad },
      { x: c.x + c.width + cornerPad, y: c.y - cornerPad },
      { x: c.x + c.width + cornerPad, y: c.y + c.height + cornerPad },
      { x: c.x - cornerPad, y: c.y + c.height + cornerPad },
    ];
    for (const pt of pts) {
      if (!pointCollidesWithObstacle(pt.x, pt.y, 14, colliders)) {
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
      if (isLineClear(nodes[u].x, nodes[u].y, nodes[v].x, nodes[v].y, colliders)) {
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
        if (isLineClear(path[idx].x, path[idx].y, path[nextIdx].x, path[nextIdx].y, colliders)) {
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

function setNavDestination(target, pendingCorpseId = null) {
  if (!me) return;
  const colliders = getClientColliders(Number(me.floor || 1));
  const start = { x: me.x, y: me.y };
  const goal = { x: target.x, y: target.y };
  const waypoints = findPath(start, goal, colliders);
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
    const nextXp = Math.round(40 * Math.pow(1.15, (me.level || 1) - 1) + (me.level || 1) * 20);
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
    <p style="margin: 12px 0 0">🪙 Ouro: ${me.gold} · 🎒 ${(me.inventory || []).length}/24 · 🏆 ${(me.achievements || []).length} · ✦ ${me.talentPoints || 0}</p>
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

function renderChat() {
  const nearBottom = chatLog.scrollHeight - chatLog.scrollTop - chatLog.clientHeight < 34;
  const messages = (state.chat || []).filter((message) => activeChatChannel === "all" || message.channel === activeChatChannel);
  chatLog.innerHTML = messages.slice(-40).map((message) => {
    const time = new Date(message.at || Date.now()).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    const kind = ["player", "system", "pvp"].includes(message.kind) ? message.kind : "system";
    return `<div class="chat-message ${kind}"><time>${time}</time><strong>${escapeHtml(message.name)}</strong><span>${escapeHtml(message.text)}</span></div>`;
  }).join("") || `<div class="chat-empty">Nenhuma mensagem neste canal.</div>`;
  if (nearBottom || messages.length <= 8) chatLog.scrollTop = chatLog.scrollHeight;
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
    shopList.innerHTML = sellable.length
      ? sellable.map((item) => renderShopItem(item, "sell")).join("")
      : `<div class="shop-empty">Sua mochila não tem itens vendáveis.</div>`;
    return;
  }
  const offers = npc.shopItems || [];
  shopList.innerHTML = offers.length
    ? offers.map((item) => renderShopItem(item, "buy", Number(me.gold || 0) < Number(item.price || 0))).join("")
    : `<div class="shop-empty">Este NPC ainda não tem itens cadastrados.</div>`;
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

function renderInventory(force = false) {
  if (!me || inventoryPanel.classList.contains("hidden")) return;
  const signature = inventorySignature();
  if (!force && signature === lastInventorySignature) return;
  lastInventorySignature = signature;
  const items = me.inventory || [];
  inventoryGold.textContent = me.gold || 0;
  renderEquipmentSlots();
  inventoryGrid.innerHTML = Array.from({ length: 24 }, (_, index) => {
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
    ${statRow("Gold", me.gold)}
    ${statRow("Slots da mochila", `${(me.inventory || []).length}/24`)}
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
  const utilitySlots = [
    { type: "utility", key: "I", name: "Inventário", icon: "🎒", hint: "Abrir mochila" },
    { type: "utility", key: "H", name: "Histórico", icon: "📜", hint: "Conquistas" },
    { type: "utility", key: "Esc", name: "Fechar", icon: "↩️", hint: "Fechar janela" },
    { type: "utility", key: "F1", name: "HUD", icon: "👁️", hint: "Alternar HUD" },
  ];
  const slots = [...primarySlots, ...utilitySlots];
  while (slots.length < 14) slots.push({ type: "empty" });

  skillbar.innerHTML = slots.map((slot, index) => {
    if (slot.type === "empty") return `<div class="skill-button empty"><span class="skill-key">${index + 1}</span></div>`;
    if (slot.type === "utility") return `
      <div class="skill-button utility" title="${escapeHtml(slot.hint)}">
        <span class="skill-key">${escapeHtml(slot.key)}</span>
        <span class="skill-icon">${escapeHtml(slot.icon)}</span>
        <span class="skill-name">${escapeHtml(slot.name)}</span>
        <span class="skill-mana">atalho</span>
      </div>`;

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
  if (canvas.width < 2 || canvas.height < 2) resize(true);
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, rect.width || canvas.width || window.innerWidth);
  const height = Math.max(1, rect.height || canvas.height || window.innerHeight);
  const player = state.players?.find((item) => item.id === me?.id) || me || world.spawn || { x: 1200, y: 820 };
  const worldWidth = Number(world.width || 2400);
  const worldHeight = Number(world.height || 1600);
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
    drawCobbleCamp();
    drawRockBorders();
    drawGrid(width, height);
    drawLandmarks();
    drawSafeArea();
    drawPaths();
    drawMouseDestination();
    decor.forEach(drawDecor);
    drawCitadelWalls();
    activeSettlementDecor().forEach(drawDecor);
    drawPortals();
    state.effects?.forEach(drawEffectUnder);
    (state.corpses || []).filter((corpse) => Number(corpse.floor || 1) === Number(me?.floor || 1)).forEach((corpse) => { try { drawCorpse(corpse); } catch (error) { console.warn("Corpse draw failed", error); } });
    (state.npcs || []).filter((npc) => Number(npc.floor || 1) === Number(me?.floor || 1)).forEach((npc) => { try { drawNpc(npc); } catch (error) { console.warn("NPC draw failed", error); } });
    (state.monsters || []).filter((monster) => Number(monster.floor || 1) === Number(me?.floor || 1)).forEach((monster) => { try { drawMonster(monster); } catch (error) { console.warn("Monster draw failed", error); } });
    (state.players || []).filter((playerItem) => Number(playerItem.floor || 1) === Number(me?.floor || 1)).forEach((playerItem) => { try { drawPlayer(playerItem); } catch (error) { console.warn("Player draw failed", error); } });
    state.effects?.forEach(drawEffectOver);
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
  minimapCtx.fillStyle = "#45e45d";
  state.players?.forEach((player) => {
    if (Number(player.floor || 1) !== Number(me?.floor || 1)) return;
    minimapCtx.fillRect((player.x / world.width) * w - 2, (player.y / world.height) * h - 2, 4, 4);
  });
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
  const city = activeSettlement() || { x: 1180, y: 840, width: 780, height: 510 };
  const town = { x: city.x - city.width / 2, y: city.y - city.height / 2, width: city.width, height: city.height };
  const origin = toScreen(town);
  const tile = 30;
  const cols = Math.ceil(town.width / tile);
  const rows = Math.ceil(town.height / tile);
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const px = origin.x + x * tile;
      const py = origin.y + y * tile;
      if (px < -tile || py < -tile || px > window.innerWidth + tile || py > window.innerHeight + tile) continue;
      const centralStreet = x >= 11 && x <= 14 || y >= 7 && y <= 10;
      const plaza = x >= 9 && x <= 16 && y >= 5 && y <= 12;
      const shade = (x * 3 + y * 5) % 4;
      const base = plaza
        ? ["#77776f", "#6c706b", "#818078", "#70756f"]
        : centralStreet
          ? ["#68635a", "#5e5d57", "#716a60", "#625f58"]
          : ["#535c60", "#485155", "#5d6567", "#50595b"];
      ctx.fillStyle = base[shade];
      roundRect(px, py, tile - 2, tile - 2, 3);
      ctx.fill();
      ctx.strokeStyle = plaza ? "rgba(225,210,165,.12)" : "rgba(0,0,0,0.2)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  ctx.save();
  ctx.strokeStyle = "rgba(25,29,29,.9)";
  ctx.lineWidth = 8;
  ctx.strokeRect(origin.x - 4, origin.y - 4, town.width + 8, town.height + 8);
  ctx.strokeStyle = "rgba(173,166,139,.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(origin.x, origin.y, town.width, town.height);
  ctx.restore();

  const labels = [];
  ctx.font = "900 10px Verdana, sans-serif";
  ctx.textAlign = "center";
  for (const label of labels) {
    const p = toScreen(label);
    ctx.fillStyle = "rgba(12,15,15,.7)";
    ctx.fillText(label.text, p.x + 1, p.y + 1);
    ctx.fillStyle = "rgba(242,220,160,.78)";
    ctx.fillText(label.text, p.x, p.y);
  }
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
  const p = toScreen({ x: area.x - (area.width || 780) / 2 + 110, y: area.y - (area.height || 460) / 2 + 32 });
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
  const scale = monster.elite ? 1.25 : 1;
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

  drawSpriteShadow(p.x, p.y + 14 * scale, 24 * scale, 7 * scale);

  ctx.save();
  ctx.translate(p.x, p.y + bodyBob);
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

  if (monster.elite) {
    ctx.strokeStyle = "rgba(255, 218, 142, 0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y + bodyBob, 33 * scale, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(0,0,0,0.52)";
  ctx.fillRect(p.x - 24, p.y - 36 + bodyBob, 48, 6);
  ctx.fillStyle = monster.elite ? "#ffd36f" : "#ff7777";
  ctx.fillRect(p.x - 24, p.y - 36 + bodyBob, 48 * (monster.hp / monster.maxHp), 6);
  const closeToPlayer = me && Math.hypot(monster.x - me.x, monster.y - me.y) < 170;
  const isTarget = monster.id === combatTargetId;
  if (isTarget) drawTargetBox(p.x, p.y + bodyBob, scale);
  if (monster.elite || closeToPlayer || isTarget) drawName(p.x, p.y - 45 + bodyBob, monster.type, isTarget ? "#ff3333" : (monster.elite ? "#ffe7a2" : "#ffc6c6"));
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

function setBotNavDestination(dest, corpseId = null) {
  const now = Date.now();
  if (clickDestination && lastBotNavGoal) {
    const distFromGoal = Math.hypot(lastBotNavGoal.x - dest.x, lastBotNavGoal.y - dest.y);
    if (distFromGoal < 55 && now - lastBotNavAt < 1200) {
      return;
    }
  }
  lastBotNavGoal = { x: dest.x, y: dest.y };
  lastBotNavAt = now;
  setNavDestination(dest, corpseId);
}

function updateBot() {
  if (!botActive || !me || me.dead || isAuthScreenOpen()) return;
  const now = Date.now();
  if (now - lastBotActionAt < 140) return;
  lastBotActionAt = now;

  // 1. Sobrevivência e Autocura
  const hpPct = (me.hp || 1) / (me.maxHp || 1);
  if (hpPct < 0.55 && now - lastBotPotAt > 1500) {
    const pot = (me.inventory || []).find(
      (item) => item && (item.id === "moon-herb" || item.category === "consumable" || (item.usable && (item.hp > 0 || String(item.id).includes("herb") || String(item.id).includes("potion"))))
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
  const nearbyCorpses = (state.corpses || [])
    .filter((c) => {
      if (Number(c.floor || 1) !== Number(me.floor || 1)) return false;
      const hasLoot = (c.gold || 0) > 0 || (c.items && c.items.length > 0);
      if (!hasLoot) return false;
      const isMyKill = !c.killerId || c.killerId === me.id;
      const isPublic = now > (c.createdAt || 0) + 18000;
      return isMyKill || isPublic;
    })
    .map((c) => ({ corpse: c, dist: Math.hypot(c.x - me.x, c.y - me.y) }))
    .filter((entry) => entry.dist <= 260)
    .sort((a, b) => a.dist - b.dist);

  if (nearbyCorpses.length > 0) {
    const closestCorpse = nearbyCorpses[0];
    if (closestCorpse.dist <= 68) {
      if (now - lastBotLootAt > 400) {
        lastBotLootAt = now;
        send({ type: "loot_corpse", corpseId: closestCorpse.corpse.id, takeAll: true });
        botStatus = "Coletando despojos!";
        updateBotStatusUi();
      }
      return;
    } else if (!combatTargetId || closestCorpse.dist < 110) {
      botStatus = "Indo coletar despojos...";
      updateBotStatusUi();
      setBotNavDestination(closestCorpse.corpse, closestCorpse.corpse.id);
      return;
    }
  }

  // 5. Seleção de Monstro e Combate Automático
  const currentFloor = Number(me.floor || 1);
  const floorMonsters = (state.monsters || [])
    .filter((m) => m.hp > 0 && Number(m.floor || 1) === currentFloor)
    .map((m) => ({ monster: m, dist: Math.hypot(m.x - me.x, m.y - me.y) }))
    .sort((a, b) => a.dist - b.dist);

  if (floorMonsters.length === 0) {
    const huntRegions = globalThis.ASTERIA_REGIONS?.regions(currentFloor) || [];
    const targetRegion = huntRegions[0] || { x: 1050, y: 2250 };
    botStatus = "Patrulhando campos de caça...";
    combatTargetId = null;
    updateBotStatusUi();
    setBotNavDestination(targetRegion);
    return;
  }

  let target = null;
  if (combatTargetId) {
    target = floorMonsters.find((entry) => entry.monster.id === combatTargetId)?.monster;
    if (target && Math.hypot(target.x - me.x, target.y - me.y) > 600) target = null;
  }

  if (target && target.id === botLastTargetId) {
    if (now - botTargetStuckSince > 6000) {
      target = null;
      botTargetStuckSince = now;
    }
  } else {
    botLastTargetId = target?.id || null;
    botTargetStuckSince = now;
  }

  if (!target) {
    target = floorMonsters[0].monster;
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
  if (!target) return;

  const now = Date.now();
  const isRanged = me.className === "Patrulheiro" || me.className === "Arcanista";
  const attackRange = isRanged ? 150 : 85;
  const dist = Math.hypot(target.x - me.x, target.y - me.y);

  const { dx, dy } = movementVector();
  if (!dx && !dy && !clickDestination) {
    if (dist > attackRange) {
      send({
        type: "input",
        dx: (target.x - me.x) / dist,
        dy: (target.y - me.y) / dist,
        destination: { x: target.x, y: target.y },
      });
    } else {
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
