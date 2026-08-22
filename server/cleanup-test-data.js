const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const dataDir = path.join(__dirname, "..", "data");
const db = new DatabaseSync(path.join(dataDir, "asteria.sqlite"));

db.exec("BEGIN IMMEDIATE");
try {
  const characters = db.prepare("DELETE FROM characters WHERE lower(name) LIKE 'smoke%' OR lower(account) LIKE 'smoke%'").run();
  const accounts = db.prepare("DELETE FROM accounts WHERE lower(username) LIKE 'smoke%'").run();
  db.exec("COMMIT");
  db.exec("PRAGMA wal_checkpoint(TRUNCATE)");

  for (const [filename, isTest] of [
    ["accounts.json", (key, value) => key.toLowerCase().startsWith("smoke") || String(value?.username || "").toLowerCase().startsWith("smoke")],
    ["characters.json", (key, value) => key.toLowerCase().includes("smoke") || String(value?.name || "").toLowerCase().startsWith("smoke") || String(value?.account || "").toLowerCase().startsWith("smoke")],
  ]) {
    const file = path.join(dataDir, filename);
    const source = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
    const clean = Object.fromEntries(Object.entries(source).filter(([key, value]) => !isTest(key, value)));
    fs.writeFileSync(file, JSON.stringify(clean, null, 2), "utf8");
  }

  console.log(`Dados de teste removidos: ${Number(accounts.changes || 0)} contas e ${Number(characters.changes || 0)} personagens.`);
} catch (error) {
  db.exec("ROLLBACK");
  throw error;
} finally {
  db.close();
}
