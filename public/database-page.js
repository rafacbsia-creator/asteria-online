const statusCard = document.querySelector("#database-status");
const metrics = document.querySelector("#database-metrics");
const characterTable = document.querySelector("#database-characters");
const accountLabel = document.querySelector("#database-account");
const fileLabel = document.querySelector("#database-file");
const help = document.querySelector("#database-help");
const refreshButton = document.querySelector("#refresh-database");

function sessionToken() {
  try { return JSON.parse(localStorage.getItem("asteria.local.session") || "null")?.access_token || ""; } catch (_) { return ""; }
}

function metric(label, value) {
  return `<article class="metric-card"><small>${label}</small><strong>${value}</strong></article>`;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}

function renderCharacters(characters) {
  if (!characters.length) return '<div class="empty-row">Nenhum personagem salvo nesta conta.</div>';
  const header = '<div class="character-row header"><span>Personagem</span><span>Classe</span><span>Nível</span><span>Ouro</span><span>Andar</span><span>Itens</span><span>Histórico</span></div>';
  return header + characters.map((item) => `<div class="character-row"><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.className)}</span><span>${Number(item.level || 1)}</span><span>${Number(item.gold || 0)}</span><span>${Number(item.floor || 1)}</span><span>${Number(item.inventoryCount || 0)}</span><span>${Number(item.historyCount || 0)}</span></div>`).join("");
}

async function testDatabase() {
  statusCard.className = "status-card loading";
  statusCard.querySelector("strong").textContent = "Verificando banco...";
  const token = sessionToken();
  if (!token) {
    statusCard.className = "status-card error";
    statusCard.querySelector("strong").textContent = "Faça login no jogo primeiro";
    statusCard.querySelector("small").textContent = "A consulta é protegida e não expõe senhas.";
    help.innerHTML = 'Entre em <a href="/">Asteria Online</a> e volte para testar o banco.';
    return;
  }
  try {
    const response = await fetch("/api/database-summary", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!response.ok) throw new Error(`Servidor respondeu ${response.status}`);
    const payload = await response.json();
    const db = payload.database;
    statusCard.className = "status-card ok";
    statusCard.querySelector("strong").textContent = "Banco íntegro e conectado";
    statusCard.querySelector("small").textContent = `${db.engine} · integridade ${db.integrity} · atualizado ${new Date(db.updatedAt).toLocaleString("pt-BR")}`;
    metrics.innerHTML = metric("Contas", db.accounts) + metric("Personagens", db.characters) + metric("Maior nível", db.highestLevel) + metric("Ouro registrado", db.totalGold);
    accountLabel.textContent = payload.account;
    fileLabel.textContent = `${db.file} · ${(db.sizeBytes / 1024).toFixed(1)} KB`;
    characterTable.innerHTML = renderCharacters(payload.characters || []);
    help.textContent = "Teste somente leitura concluído. Hashes de senha nunca são enviados para esta página.";
  } catch (error) {
    statusCard.className = "status-card error";
    statusCard.querySelector("strong").textContent = "Falha ao consultar o banco";
    statusCard.querySelector("small").textContent = error.message;
  }
}

refreshButton.addEventListener("click", testDatabase);
testDatabase();
