const BASE_URL = process.env.BASE_URL || "http://127.0.0.1:3000";
let ACCESS_TOKEN = process.env.SUPABASE_TEST_ACCESS_TOKEN || "";

async function fetchJson(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(ACCESS_TOKEN ? { Authorization: `Bearer ${ACCESS_TOKEN}` } : {}),
      ...(options.headers || {}),
    },
  });
  if (!response.ok) throw new Error(`${path} respondeu ${response.status}`);
  return response.json();
}

async function main() {
  const home = await fetch(`${BASE_URL}/`);
  if (!home.ok) throw new Error(`Página inicial respondeu ${home.status}`);
  const databasePage = await fetch(`${BASE_URL}/database.html`);
  if (!databasePage.ok) throw new Error("Página de teste do banco não foi servida.");
  const uiSystem = await fetch(`${BASE_URL}/ui-system.css`);
  if (!uiSystem.ok) throw new Error("Sistema visual unificado não foi servido.");

  const config = await fetchJson("/api/auth-config");
  if (config.mode !== "local") throw new Error("Autenticação local não está ativa.");

  const atlas = await fetch(`${BASE_URL}/assets/asteria-classes-v1.png`);
  if (!atlas.ok) throw new Error("Atlas modular de personagens não foi servido.");
  const monsterAtlas = await fetch(`${BASE_URL}/assets/asteria-monsters-v1.png`);
  if (!monsterAtlas.ok) throw new Error("Atlas de oponentes não foi servido.");
  const npcAtlas = await fetch(`${BASE_URL}/assets/asteria-npcs-v1.png`);
  if (!npcAtlas.ok) throw new Error("Atlas de NPCs não foi servido.");
  const itemAtlas = await fetch(`${BASE_URL}/assets/asteria-items-v1.png`);
  if (!itemAtlas.ok) throw new Error("Atlas de itens não foi servido.");
  const decorAtlas = await fetch(`${BASE_URL}/assets/asteria-decor-v1.png`);
  if (!decorAtlas.ok) throw new Error("Atlas de cenário não foi servido.");
  const buildingAtlas = await fetch(`${BASE_URL}/assets/asteria-town-buildings-v1.png`);
  if (!buildingAtlas.ok) throw new Error("Atlas da vila inicial não foi servido.");

  const unauthorized = await fetch(`${BASE_URL}/api/state`);
  if (unauthorized.status !== 401) throw new Error("Rota protegida aceitou uma requisição sem token.");

  let smokeAccount;
  if (!ACCESS_TOKEN) {
    smokeAccount = "AsteriaSmokeTest";
    let response = await fetch(`${BASE_URL}/api/account`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: smokeAccount, password: "teste123", create: false }),
    });
    if (response.status === 401) response = await fetch(`${BASE_URL}/api/account`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: smokeAccount, password: "teste123", create: true }),
    });
    if (!response.ok) throw new Error(`Conta controlada de teste respondeu ${response.status}.`);
    const authenticated = await response.json();
    ACCESS_TOKEN = authenticated.access_token;
  } else {
    const profile = await fetchJson("/api/me");
    smokeAccount = profile.user?.username || "SmokeAccount";
  }
  const databaseSummary = await fetchJson("/api/database-summary");
  if (databaseSummary.database?.engine !== "SQLite" || databaseSummary.database?.integrity !== "ok") throw new Error("Banco SQLite consolidado não passou na integridade.");
  if (databaseSummary.database.accounts < 1) throw new Error("Banco consolidado não trouxe contas.");
  const smokeName = `Smoke${Date.now().toString().slice(-6)}`;
  const joined = await fetchJson("/api/join", {
    method: "POST",
    body: JSON.stringify({ account: smokeAccount, name: smokeName, className: "Arcanista" }),
  });

  if (joined.player?.name !== smokeName) throw new Error("Criação de personagem falhou.");
  if (!Array.isArray(joined.player.inventory) || joined.player.inventory.length === 0) throw new Error("Inventário inicial não foi criado.");
  if (!Array.isArray(joined.player.skills) || joined.player.skills.length < 3) throw new Error("Habilidades da classe não foram criadas.");
  if (!joined.player.proficiencies?.magic) throw new Error("Proficiências do personagem não foram criadas.");
  if (!joined.player.attributes || !["power", "vitality", "focus", "resilience"].every((key) => key in joined.player.attributes)) throw new Error("Atributos manuais do personagem não foram criados.");
  if (!joined.player.maxMana || joined.player.mana == null) throw new Error("Mana do personagem não foi criada.");
  if (!Array.isArray(joined.player.quests) || joined.player.quests.length !== 4) throw new Error("As quatro quests não foram carregadas para o personagem.");
  const goldBeforeInvalidClaim = joined.player.gold;
  const invalidClaim = await fetchJson("/api/input", {
    method: "POST",
    body: JSON.stringify({ id: joined.player.id, type: "claimQuest", questId: joined.player.quests[0].id }),
  });
  if (invalidClaim.player.gold !== goldBeforeInvalidClaim) throw new Error("Quest incompleta liberou recompensa indevidamente.");

  const sellTarget = joined.player.inventory.find((item) => Number(item.qty || 1) > 1);
  if (!sellTarget?.sellValue) throw new Error("Item inicial não trouxe valor de venda.");
  const sold = await fetchJson("/api/input", {
    method: "POST",
    body: JSON.stringify({ id: joined.player.id, type: "sellItem", itemUid: sellTarget.uid }),
  });
  const soldStack = sold.player.inventory.find((item) => item.uid === sellTarget.uid);
  if (sold.player.gold !== goldBeforeInvalidClaim + sellTarget.sellValue || Number(soldStack?.qty || 0) !== Number(sellTarget.qty) - 1) throw new Error("Venda de item não creditou ouro ou não retirou uma unidade.");

  const stateWithShop = await fetchJson("/api/state");
  const starterMerchant = stateWithShop.npcs?.find((npc) => npc.id === "merchant-lyra");
  if (!starterMerchant?.shopItems?.length) throw new Error("Mercador inicial não trouxe catálogo de compra.");
  const expensiveOffer = starterMerchant.shopItems.find((item) => Number(item.price || 0) > sold.player.gold);
  if (!expensiveOffer) throw new Error("Catálogo inicial não trouxe item com preço validável.");
  const blockedBuy = await fetchJson("/api/input", {
    method: "POST",
    body: JSON.stringify({ id: joined.player.id, type: "buyItem", npcId: starterMerchant.id, itemId: expensiveOffer.id }),
  });
  if (blockedBuy.player.gold !== sold.player.gold || blockedBuy.player.inventory.length !== sold.player.inventory.length) throw new Error("Compra sem ouro suficiente alterou o personagem.");

  const shopFund = sold.player.inventory.find((item) => item.id === "iron-sword") || sold.player.inventory.find((item) => item.uid !== sellTarget.uid);
  const funded = await fetchJson("/api/input", {
    method: "POST",
    body: JSON.stringify({ id: joined.player.id, type: "sellItem", itemUid: shopFund.uid }),
  });
  const cheapOffer = starterMerchant.shopItems
    .filter((item) => Number(item.price || 0) <= funded.player.gold)
    .sort((a, b) => Number(a.price || 0) - Number(b.price || 0))[0];
  if (!cheapOffer) throw new Error("Venda inicial não gerou ouro suficiente para comprar no NPC.");
  const bought = await fetchJson("/api/input", {
    method: "POST",
    body: JSON.stringify({ id: joined.player.id, type: "buyItem", npcId: starterMerchant.id, itemId: cheapOffer.id }),
  });
  if (bought.player.gold !== funded.player.gold - cheapOffer.price || !bought.player.inventory.some((item) => item.id === cheapOffer.id)) throw new Error("Compra no NPC não debitou ouro ou não adicionou item.");

  const deleteTarget = bought.player.inventory.find((item) => item.uid !== sellTarget.uid);
  const discarded = await fetchJson("/api/input", {
    method: "POST",
    body: JSON.stringify({ id: joined.player.id, type: "deleteItem", itemUid: deleteTarget.uid }),
  });
  if (discarded.player.inventory.some((item) => item.uid === deleteTarget.uid)) throw new Error("Descarte não removeu o item escolhido.");

  await fetchJson("/api/input", {
    method: "POST",
    body: JSON.stringify({ id: joined.player.id, type: "skill", skillId: "mend" }),
  });
  const afterSkillState = await fetchJson("/api/state");
  const afterSkillPlayer = afterSkillState.players?.find((player) => player.id === joined.player.id);
  if (!afterSkillPlayer || afterSkillPlayer.mana >= joined.player.mana) throw new Error("Habilidade mágica autocentrada não consumiu mana.");

  const physicalName = `SmokeFisico${Date.now().toString().slice(-6)}`;
  const physical = await fetchJson("/api/join", {
    method: "POST",
    body: JSON.stringify({ account: smokeAccount, name: physicalName, className: "Guardião" }),
  });
  await fetchJson("/api/input", {
    method: "POST",
    body: JSON.stringify({ id: physical.player.id, type: "skill", skillId: "slash" }),
  });
  const afterPhysicalState = await fetchJson("/api/state");
  const afterPhysical = afterPhysicalState.players?.find((player) => player.id === physical.player.id);
  if (!afterPhysical || afterPhysical.mana !== physical.player.mana) throw new Error("Ataque físico 1 não deve consumir mana.");

  const armedPvp = await fetchJson("/api/input", {
    method: "POST",
    body: JSON.stringify({ id: joined.player.id, type: "togglePvp" }),
  });
  if (!armedPvp.player?.pvpEnabled || !armedPvp.player?.inSafeArea) throw new Error("PvP não pôde ser armado mantendo a proteção da cidade.");
  let pvpFloor = await fetchJson("/api/input", {
    method: "POST",
    body: JSON.stringify({ id: joined.player.id, type: "floor", floor: 2 }),
  });
  if (!pvpFloor.player?.inSafeArea || !pvpFloor.player?.pvpEnabled) throw new Error("A cidade do andar 2 não manteve a proteção territorial com o PvP armado.");
  const floorTwo = pvpFloor.world?.floors?.find?.((floor) => Number(floor.id) === 2) || joined.world?.floors?.find?.((floor) => Number(floor.id) === 2);
  if (!floorTwo?.spawn || Math.hypot(pvpFloor.player.x - floorTwo.spawn.x, pvpFloor.player.y - floorTwo.spawn.y) > 60) throw new Error("Jogador não nasceu na vila configurada do andar 2.");
  let physicalArena = await fetchJson("/api/input", {
    method: "POST",
    body: JSON.stringify({ id: physical.player.id, type: "floor", floor: 2 }),
  });
  const physicalArmed = await fetchJson("/api/input", {
    method: "POST",
    body: JSON.stringify({ id: physical.player.id, type: "togglePvp" }),
  });
  if (!physicalArmed.player?.pvpEnabled || !physicalArmed.player?.inSafeArea) throw new Error("Segundo jogador não ficou protegido dentro da cidade do andar 2.");
  for (let step = 0; step < 34; step += 1) {
    pvpFloor = await fetchJson("/api/input", { method: "POST", body: JSON.stringify({ id: joined.player.id, type: "input", dx: 0, dy: 1 }) });
    physicalArena = await fetchJson("/api/input", { method: "POST", body: JSON.stringify({ id: physical.player.id, type: "input", dx: 0, dy: 1 }) });
    await new Promise(resolve => setTimeout(resolve, 80));
  }
  pvpFloor = await fetchJson("/api/input", { method: "POST", body: JSON.stringify({ id: joined.player.id, type: "input", dx: 0, dy: 0 }) });
  physicalArena = await fetchJson("/api/input", { method: "POST", body: JSON.stringify({ id: physical.player.id, type: "input", dx: 0, dy: 0 }) });
  if (pvpFloor.player?.inSafeArea || physicalArena.player?.inSafeArea) throw new Error("Jogadores não conseguiram sair pelo portão sul para a área PvP.");
  const hpBeforePvp = physicalArena.player.hp;
  const pvpAttack = await fetchJson("/api/input", {
    method: "POST",
    body: JSON.stringify({ id: joined.player.id, type: "skill", skillId: "spark", targetId: physical.player.id }),
  });
  const afterPvpState = await fetchJson("/api/state");
  const afterPvpTarget = afterPvpState.players?.find((player) => player.id === physical.player.id);
  if (!afterPvpTarget || afterPvpTarget.hp >= hpBeforePvp) {
    const attackerState = afterPvpState.players?.find((player) => player.id === joined.player.id);
    const distance = attackerState && afterPvpTarget ? Math.round(Math.hypot(attackerState.x - afterPvpTarget.x, attackerState.y - afterPvpTarget.y)) : -1;
    throw new Error(`Ataque PvP não retirou vida do oponente (atacante=${attackerState?.pvpEnabled}/${attackerState?.floor}, alvo=${afterPvpTarget?.pvpEnabled}/${afterPvpTarget?.floor}, distância=${distance}, mana=${pvpAttack.player?.mana}).`);
  }
  await fetchJson("/api/input", {
    method: "POST",
    body: JSON.stringify({ id: joined.player.id, type: "floor", floor: 1 }),
  });

  if (!joined.player.inSafeArea) throw new Error("Jogador deveria nascer na área segura.");
  if (!Array.isArray(joined.player.conditions) || !joined.player.conditions.some((item) => item.id === "safe")) throw new Error("Condição de área segura não foi aplicada.");
  if (!Array.isArray(joined.player.history) || joined.player.history.length === 0) throw new Error("Histórico do personagem não foi criado.");
  if (!Array.isArray(joined.player.achievements) || joined.player.achievements.length === 0) throw new Error("Conquistas iniciais não foram criadas.");

  const chatText = `MensagemSmoke${Date.now().toString().slice(-5)}`;
  await fetchJson("/api/chat", {
    method: "POST",
    body: JSON.stringify({ id: joined.player.id, text: chatText }),
  });
  const chatState = await fetchJson("/api/state");
  const sentMessage = chatState.chat?.find((message) => message.text === chatText);
  if (!sentMessage || sentMessage.channel !== "local" || sentMessage.kind !== "player") throw new Error("Canal local não classificou a mensagem do jogador.");

  const listed = await fetchJson(`/api/characters?account=${encodeURIComponent(smokeAccount)}&includeTests=1`);
  if (!listed.characters?.some((character) => character.name === smokeName && character.className === "Arcanista")) throw new Error("Personagem salvo não apareceu na seleção de personagens.");

  const usableItem = joined.player.inventory.find((item) => item.usable);
  if (!usableItem) throw new Error("Nenhum item usável foi criado.");
  const used = await fetchJson("/api/use-item", {
    method: "POST",
    body: JSON.stringify({ id: joined.player.id, itemUid: usableItem.uid }),
  });
  if (!used.player) throw new Error("Uso de item não retornou jogador atualizado.");
  if (!used.player.history.some((entry) => entry.type === "item")) throw new Error("Uso de item não entrou no histórico.");

  const rejoined = await fetchJson("/api/join", {
    method: "POST",
    body: JSON.stringify({ account: smokeAccount, name: smokeName, className: "Arcanista" }),
  });
  if (!rejoined.player.history.some((entry) => entry.type === "login")) throw new Error("Personagem salvo não recarregou histórico de login.");

  const deleteName = `SmokeDelete${Date.now().toString().slice(-6)}`;
  await fetchJson("/api/join", {
    method: "POST",
    body: JSON.stringify({ account: smokeAccount, name: deleteName, className: "Guardião" }),
  });
  const deleted = await fetchJson("/api/delete-character", {
    method: "POST",
    body: JSON.stringify({ name: deleteName, className: "Guardião" }),
  });
  if (!deleted.ok) throw new Error("Exclusão de personagem salvo falhou.");

  const respawned = await fetchJson("/api/respawn", {
    method: "POST",
    body: JSON.stringify({ id: rejoined.player.id }),
  });
  if (!respawned.player || respawned.player.dead) throw new Error("Ressurgimento não respondeu corretamente.");

  await fetchJson("/api/input", {
    method: "POST",
    body: JSON.stringify({ id: rejoined.player.id, dx: 1, dy: 0 }),
  });
  await new Promise(resolve => setTimeout(resolve, 100));
  const moved = await fetchJson("/api/input", { method: "POST", body: JSON.stringify({ id: rejoined.player.id, type: "input", dx: 0, dy: 0 }) });
  if (moved.player?.direction !== "east") throw new Error("Direção visual do personagem não acompanhou o movimento.");

  const state = await fetchJson("/api/state");
  if (!Array.isArray(state.corpses)) throw new Error("Estado do mundo não trouxe lista de corpos.");
  if (!Array.isArray(state.magicWalls)) throw new Error("Estado do mundo não trouxe lista de Muralhas Mágicas.");
  if (!state.npcs?.some((npc) => npc.temple)) throw new Error("O mundo não trouxe os guardiões de Templo para Bênçãos.");
  if (!Array.isArray(rejoined.player.blessings)) throw new Error("Personagem não trouxe lista de Bênçãos.");
  if (!Array.isArray(state.monsters) || state.monsters.length === 0) throw new Error("Estado do mundo não trouxe monstros.");
  const monsterKinds = new Set(state.monsters.map((monster) => monster.kind));
  if (!["boar", "wolf", "spider", "bandit", "wisp", "golem"].every((kind) => monsterKinds.has(kind))) throw new Error("O mundo não trouxe todas as famílias de oponentes.");
  if (!Array.isArray(state.npcs) || state.npcs.length < 16) throw new Error("O mundo não trouxe os quatro NPCs de cada cidadela.");
  if (![1, 2, 3, 4].every((floor) => state.npcs.filter((npc) => Number(npc.floor) === floor).length >= 4)) throw new Error("Há cidadela sem a formação completa de NPCs.");
  const safeArea = state.world?.safeArea;
  const citadel = state.world?.citadel;
  if (!citadel?.width || !citadel?.height || !citadel?.gate?.width) throw new Error("A cidadela inicial não trouxe muralhas e portão configurados.");
  if (citadel.gate.side !== "south" || citadel.gate.width < 100) throw new Error("O portão sul da cidadela não está transitável.");
  if (![1, 2, 3, 4].every((floor) => {
    const settlement = state.world?.floors?.find((entry) => Number(entry.id) === floor)?.settlement;
    return settlement?.width === citadel.width && settlement?.height === citadel.height;
  })) throw new Error("As cidadelas dos andares 2, 3 e 4 não repetem a formação territorial do andar 1.");
  const invadedTown = (monster) => {
    const area = Number(monster.floor || 1) === 1 ? safeArea : state.world?.floors?.find((floor) => Number(floor.id) === Number(monster.floor || 1))?.settlement;
    return area && Math.abs(monster.x - area.x) <= area.width / 2 + 150 && Math.abs(monster.y - area.y) <= area.height / 2 + 150;
  };
  if (!safeArea?.width || !safeArea?.height || state.monsters.some(invadedTown)) throw new Error("Um oponente invadiu a faixa protegida de uma cidadela.");
  const outsideTown = (npc) => Math.abs(npc.x - safeArea.x) > safeArea.width / 2 || Math.abs(npc.y - safeArea.y) > safeArea.height / 2;
  if (state.npcs.filter((npc) => Number(npc.floor || 1) === 1).some(outsideTown)) throw new Error("Um NPC principal ficou fora da vila inicial.");
  if (!Array.isArray(state.players) || !state.players.some((player) => player.id === rejoined.player.id)) throw new Error("Jogador não apareceu no estado do mundo.");

  await fetchJson("/api/delete-character", {
    method: "POST",
    body: JSON.stringify({ name: smokeName, className: "Arcanista" }),
  });
  await fetchJson("/api/delete-character", {
    method: "POST",
    body: JSON.stringify({ name: physicalName, className: "Guardião" }),
  });

  console.log("✅ Asteria passou no teste rápido.");
  console.log(`Servidor: ${BASE_URL}`);
  console.log(`Página: ${home.status}`);
  console.log(`Monstros no mundo: ${state.monsters.length}`);
  console.log(`Conta: ${smokeAccount}`);
  console.log(`Personagem: ${joined.player.name} (${joined.player.className})`);
  console.log(`Habilidades: ${joined.player.skills.map((skill) => skill.name).join(", ")}`);
  console.log(`Proficiências: ${Object.keys(joined.player.proficiencies).join(", ")}`);
  console.log(`Mana: ${joined.player.mana}/${joined.player.maxMana}`);
  console.log(`Itens iniciais: ${joined.player.inventory.map((item) => item.name).join(", ")}`);
  console.log(`Item usado no teste: ${usableItem.name}`);
  console.log(`Condições: ${joined.player.conditions.map((item) => item.name).join(", ")}`);
  console.log(`Conquistas salvas: ${rejoined.player.achievements.length}`);
  console.log(`Histórico salvo: ${rejoined.player.history.length} eventos`);
}

main().catch((error) => {
  console.error("❌ Teste rápido falhou:", error.message);
  console.error("Destino do teste:", BASE_URL);
  if (error.cause) console.error("Causa:", error.cause.code || error.cause.message);
  console.error(error.stack);
  console.error("Dica: inicie o servidor com npm start antes de rodar npm run check.");
  process.exitCode = 1;
});





