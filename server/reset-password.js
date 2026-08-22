const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { DatabaseSync } = require("node:sqlite");

const username = String(process.argv[2] || "").trim();
const password = String(process.argv[3] || "");
const accountKey = username.toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 32);

if (!accountKey || password.length < 6) {
  console.error("Uso: npm run reset-password -- <conta> <nova-senha>");
  process.exit(1);
}

const dataDir = path.join(__dirname, "..", "data");
const accountsFile = path.join(dataDir, "accounts.json");
const databaseFile = path.join(dataDir, "asteria.sqlite");
const accounts = JSON.parse(fs.readFileSync(accountsFile, "utf8"));
const account = accounts[accountKey];

if (!account) {
  console.error(`Conta ${username} não encontrada.`);
  process.exit(1);
}

const passwordHash = `scrypt$${crypto.scryptSync(password, account.salt, 32).toString("hex")}`;
account.passwordHash = passwordHash;
fs.writeFileSync(accountsFile, JSON.stringify(accounts, null, 2), "utf8");

const db = new DatabaseSync(databaseFile);
const result = db.prepare("UPDATE accounts SET password_hash = ? WHERE account_key = ?").run(passwordHash, accountKey);
db.close();

if (Number(result.changes || 0) !== 1) {
  console.error(`Conta ${username} não foi atualizada no SQLite.`);
  process.exit(1);
}

console.log(`Senha da conta ${account.username} redefinida no SQLite e no backup local.`);
