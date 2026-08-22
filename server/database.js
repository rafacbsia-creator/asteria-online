const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");

function createDatabase(dataDir) {
  fs.mkdirSync(dataDir, { recursive: true });
  const file = path.join(dataDir, "asteria.sqlite");
  const db = new DatabaseSync(file);

  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS metadata (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS accounts (
      account_key TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      last_login_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS characters (
      storage_key TEXT PRIMARY KEY,
      user_id TEXT,
      account TEXT,
      name TEXT NOT NULL,
      class_name TEXT NOT NULL,
      level INTEGER NOT NULL DEFAULT 1,
      gold INTEGER NOT NULL DEFAULT 0,
      floor INTEGER NOT NULL DEFAULT 1,
      payload TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_characters_account ON characters(account);
    CREATE INDEX IF NOT EXISTS idx_characters_user ON characters(user_id);
    CREATE INDEX IF NOT EXISTS idx_characters_level ON characters(level DESC);
  `);

  const accountInsert = db.prepare(`
    INSERT INTO accounts(account_key, username, salt, password_hash, created_at, last_login_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const characterInsert = db.prepare(`
    INSERT INTO characters(storage_key, user_id, account, name, class_name, level, gold, floor, payload, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const accountUpsert = db.prepare(`
    INSERT INTO accounts(account_key, username, salt, password_hash, created_at, last_login_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(account_key) DO UPDATE SET
      username = excluded.username,
      salt = excluded.salt,
      password_hash = excluded.password_hash,
      created_at = excluded.created_at,
      last_login_at = excluded.last_login_at
  `);
  const characterUpsert = db.prepare(`
    INSERT INTO characters(storage_key, user_id, account, name, class_name, level, gold, floor, payload, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(storage_key) DO UPDATE SET
      user_id = excluded.user_id,
      account = excluded.account,
      name = excluded.name,
      class_name = excluded.class_name,
      level = excluded.level,
      gold = excluded.gold,
      floor = excluded.floor,
      payload = excluded.payload,
      updated_at = excluded.updated_at
  `);

  function importLegacy(accounts = {}, characters = {}) {
    const count = db.prepare("SELECT COUNT(*) AS total FROM accounts").get().total;
    const characterCount = db.prepare("SELECT COUNT(*) AS total FROM characters").get().total;
    if (count || characterCount) return;
    replaceAccounts(accounts);
    replaceCharacters(characters);
    db.prepare("INSERT OR REPLACE INTO metadata(key, value) VALUES ('legacy_migrated_at', ?)").run(String(Date.now()));
  }

  function loadAccounts() {
    const result = {};
    for (const row of db.prepare("SELECT * FROM accounts").all()) {
      result[row.account_key] = {
        username: row.username,
        salt: row.salt,
        passwordHash: row.password_hash,
        createdAt: row.created_at,
        lastLoginAt: row.last_login_at,
      };
    }
    return result;
  }

  function loadCharacters() {
    const result = {};
    for (const row of db.prepare("SELECT storage_key, payload FROM characters").all()) {
      try { result[row.storage_key] = JSON.parse(row.payload); } catch (_) {}
    }
    return result;
  }

  function replaceAccounts(accounts = {}) {
    db.exec("BEGIN IMMEDIATE");
    try {
      db.exec("DELETE FROM accounts");
      for (const [key, account] of Object.entries(accounts)) {
        accountInsert.run(
          key,
          account.username || key,
          account.salt || "",
          account.passwordHash || "",
          Number(account.createdAt || Date.now()),
          Number(account.lastLoginAt || account.createdAt || Date.now()),
        );
      }
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  function replaceCharacters(characters = {}) {
    db.exec("BEGIN IMMEDIATE");
    try {
      db.exec("DELETE FROM characters");
      for (const [key, character] of Object.entries(characters)) {
        characterInsert.run(
          key,
          character.userId || "",
          character.account || "",
          character.name || "Viajante",
          character.className || "Guardião",
          Number(character.level || 1),
          Number(character.gold || 0),
          Number(character.floor || 1),
          JSON.stringify(character),
          Number(character.updatedAt || Date.now()),
        );
      }
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  function upsertAccount(key, account) {
    accountUpsert.run(key, account.username || key, account.salt || "", account.passwordHash || "", Number(account.createdAt || Date.now()), Number(account.lastLoginAt || Date.now()));
  }

  function upsertCharacter(key, character) {
    characterUpsert.run(key, character.userId || "", character.account || "", character.name || "Viajante", character.className || "Guardião", Number(character.level || 1), Number(character.gold || 0), Number(character.floor || 1), JSON.stringify(character), Number(character.updatedAt || Date.now()));
  }

  function deleteCharacter(key) {
    return db.prepare("DELETE FROM characters WHERE storage_key = ?").run(key);
  }

  function checkpoint() {
    return db.prepare("PRAGMA wal_checkpoint(PASSIVE)").get();
  }

  function close() {
    checkpoint();
    db.close();
  }

  function health() {
    const accounts = Number(db.prepare("SELECT COUNT(*) AS total FROM accounts").get().total);
    const characters = Number(db.prepare("SELECT COUNT(*) AS total FROM characters").get().total);
    const progression = db.prepare(`
      SELECT COALESCE(MAX(level), 0) AS highest_level,
             COALESCE(SUM(gold), 0) AS total_gold,
             COALESCE(SUM(level), 0) AS combined_levels
      FROM characters
    `).get();
    const integrity = db.prepare("PRAGMA integrity_check").get().integrity_check;
    const files = [file, `${file}-wal`, `${file}-shm`].filter((entry) => fs.existsSync(entry)).map((entry) => fs.statSync(entry));
    return {
      engine: "SQLite",
      file: path.basename(file),
      integrity,
      accounts,
      characters,
      highestLevel: Number(progression.highest_level || 0),
      combinedLevels: Number(progression.combined_levels || 0),
      totalGold: Number(progression.total_gold || 0),
      sizeBytes: files.reduce((sum, stat) => sum + stat.size, 0),
      updatedAt: Math.max(...files.map((stat) => stat.mtimeMs)),
    };
  }

  return { file, importLegacy, loadAccounts, loadCharacters, replaceAccounts, replaceCharacters, upsertAccount, upsertCharacter, deleteCharacter, checkpoint, close, health };
}

module.exports = { createDatabase };
