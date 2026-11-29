const fs = require("fs");
const path = require("path");

let waitUntilFn = null;
let metricFn = null;
try {
  const vercelFns = require("@vercel/functions");
  if (typeof vercelFns.waitUntil === "function") waitUntilFn = vercelFns.waitUntil;
  if (typeof vercelFns.metric === "function") metricFn = vercelFns.metric;
} catch (_) {}

function trackBackground(promise) {
  const guarded = Promise.resolve(promise).catch((error) => {
    console.error("[Asteria DB] Falha em gravação assíncrona:", error.message);
  });
  if (waitUntilFn) {
    try { waitUntilFn(guarded); } catch (_) {}
  }
  return guarded;
}

function emitDbMetric(name, value, tags) {
  if (!metricFn) return;
  try { metricFn(name, value, tags); } catch (_) {}
}

function createNeonDatabase(connectionString) {
  const { neon } = require("@neondatabase/serverless");
  const sql = neon(connectionString);
  const accountsCache = {};
  const charactersCache = {};
  let initialized = false;
  let lastSyncAt = 0;
  let pendingInit = null;

  async function ensureSchema() {
    await sql`
      CREATE TABLE IF NOT EXISTS metadata (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS accounts (
        account_key TEXT PRIMARY KEY,
        username TEXT NOT NULL,
        salt TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        created_at BIGINT NOT NULL,
        last_login_at BIGINT NOT NULL
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS characters (
        storage_key TEXT PRIMARY KEY,
        user_id TEXT,
        account TEXT,
        name TEXT NOT NULL,
        class_name TEXT NOT NULL,
        level INTEGER NOT NULL DEFAULT 1,
        gold BIGINT NOT NULL DEFAULT 0,
        floor INTEGER NOT NULL DEFAULT 1,
        payload TEXT NOT NULL,
        updated_at BIGINT NOT NULL
      )
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_characters_account ON characters(account)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_characters_user ON characters(user_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_characters_level ON characters(level DESC)`;
  }

  async function pullAll() {
    const started = performance.now();
    try {
      const accountRows = await sql`SELECT * FROM accounts`;
      const nextAccounts = {};
      for (const row of accountRows) {
        nextAccounts[row.account_key] = {
          username: row.username,
          salt: row.salt,
          passwordHash: row.password_hash,
          createdAt: Number(row.created_at || 0),
          lastLoginAt: Number(row.last_login_at || 0),
        };
      }

      const characterRows = await sql`SELECT storage_key, payload FROM characters`;
      const nextCharacters = {};
      for (const row of characterRows) {
        try {
          nextCharacters[row.storage_key] = typeof row.payload === "string" ? JSON.parse(row.payload) : row.payload;
        } catch (_) {}
      }

      for (const k of Object.keys(accountsCache)) delete accountsCache[k];
      Object.assign(accountsCache, nextAccounts);

      for (const k of Object.keys(charactersCache)) delete charactersCache[k];
      Object.assign(charactersCache, nextCharacters);

      lastSyncAt = Date.now();
      emitDbMetric("asteria.db_sync.duration_ms", performance.now() - started, { provider: "neon", outcome: "success" });
    } catch (error) {
      emitDbMetric("asteria.db_sync.duration_ms", performance.now() - started, { provider: "neon", outcome: "error" });
      throw error;
    }
  }

  function ready() {
    if (initialized) return Promise.resolve();
    if (!pendingInit) {
      pendingInit = (async () => {
        await ensureSchema();
        await pullAll();
        initialized = true;
      })().finally(() => {
        pendingInit = null;
      });
    }
    return pendingInit;
  }

  async function syncInto(accountStore, characterStore, { force = false } = {}) {
    await ready();
    if (force || Date.now() - lastSyncAt > 2500) {
      await pullAll();
    }
    if (accountStore) {
      for (const [k, v] of Object.entries(accountsCache)) {
        accountStore[k] = v;
      }
    }
    if (characterStore) {
      for (const k of Object.keys(characterStore)) {
        if (!(k in charactersCache)) delete characterStore[k];
      }
      for (const [k, v] of Object.entries(charactersCache)) {
        characterStore[k] = v;
      }
    }
  }

  function importLegacy() {
    // Em nuvem (Neon Postgres), não sobrescreve com arquivos locais de legado.
  }

  function loadAccounts() {
    return { ...accountsCache };
  }

  function loadCharacters() {
    return { ...charactersCache };
  }

  function upsertAccount(key, account) {
    accountsCache[key] = account;
    return trackBackground((async () => {
      await ready();
      await sql`
        INSERT INTO accounts(account_key, username, salt, password_hash, created_at, last_login_at)
        VALUES (
          ${key},
          ${account.username || key},
          ${account.salt || ""},
          ${account.passwordHash || ""},
          ${Number(account.createdAt || Date.now())},
          ${Number(account.lastLoginAt || Date.now())}
        )
        ON CONFLICT (account_key) DO UPDATE SET
          username = EXCLUDED.username,
          salt = EXCLUDED.salt,
          password_hash = EXCLUDED.password_hash,
          created_at = EXCLUDED.created_at,
          last_login_at = EXCLUDED.last_login_at
      `;
    })());
  }

  function upsertCharacter(key, character) {
    charactersCache[key] = character;
    const payload = JSON.stringify(character);
    return trackBackground((async () => {
      await ready();
      await sql`
        INSERT INTO characters(storage_key, user_id, account, name, class_name, level, gold, floor, payload, updated_at)
        VALUES (
          ${key},
          ${character.userId || ""},
          ${character.account || ""},
          ${character.name || "Viajante"},
          ${character.className || "Guardião"},
          ${Number(character.level || 1)},
          ${Number(character.gold || 0)},
          ${Number(character.floor || 1)},
          ${payload},
          ${Number(character.updatedAt || Date.now())}
        )
        ON CONFLICT (storage_key) DO UPDATE SET
          user_id = EXCLUDED.user_id,
          account = EXCLUDED.account,
          name = EXCLUDED.name,
          class_name = EXCLUDED.class_name,
          level = EXCLUDED.level,
          gold = EXCLUDED.gold,
          floor = EXCLUDED.floor,
          payload = EXCLUDED.payload,
          updated_at = EXCLUDED.updated_at
      `;
    })());
  }

  function deleteCharacter(key) {
    delete charactersCache[key];
    return trackBackground((async () => {
      await ready();
      await sql`DELETE FROM characters WHERE storage_key = ${key}`;
    })());
  }

  async function replaceAccounts(accounts = {}) {
    await ready();
    await sql`DELETE FROM accounts`;
    for (const [key, account] of Object.entries(accounts)) {
      await upsertAccount(key, account);
    }
  }

  async function replaceCharacters(characters = {}) {
    await ready();
    await sql`DELETE FROM characters`;
    for (const [key, character] of Object.entries(characters)) {
      await upsertCharacter(key, character);
    }
  }

  function checkpoint() {
    return { ok: true, provider: "neon" };
  }

  function close() {}

  async function health() {
    await ready();
    const accRows = await sql`SELECT COUNT(*)::int AS total FROM accounts`;
    const charStats = await sql`
      SELECT COUNT(*)::int AS total,
             COALESCE(MAX(level), 0)::int AS highest_level,
             COALESCE(SUM(gold), 0)::bigint AS total_gold,
             COALESCE(SUM(level), 0)::int AS combined_levels,
             COALESCE(MAX(updated_at), 0)::bigint AS updated_at
      FROM characters
    `;
    const stat = charStats[0] || {};
    return {
      engine: "Neon Postgres",
      file: "neon-serverless",
      integrity: "ok",
      accounts: Number(accRows[0]?.total || 0),
      characters: Number(stat.total || 0),
      highestLevel: Number(stat.highest_level || 0),
      combinedLevels: Number(stat.combined_levels || 0),
      totalGold: Number(stat.total_gold || 0),
      sizeBytes: 0,
      updatedAt: Number(stat.updated_at || Date.now()),
    };
  }

  return {
    isRemote: true,
    file: "neon-serverless",
    ready,
    syncInto,
    importLegacy,
    loadAccounts,
    loadCharacters,
    replaceAccounts,
    replaceCharacters,
    upsertAccount,
    upsertCharacter,
    deleteCharacter,
    checkpoint,
    close,
    health,
  };
}

function createSqliteDatabase(dataDir) {
  const { DatabaseSync } = require("node:sqlite");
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
    CREATE TABLE IF NOT EXISTS market_listings (
      id TEXT PRIMARY KEY,
      seller_user_id TEXT NOT NULL,
      seller_key TEXT NOT NULL,
      seller_name TEXT NOT NULL,
      item TEXT NOT NULL,
      price INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_market_created ON market_listings(created_at DESC);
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
          Number(account.lastLoginAt || account.createdAt || Date.now())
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
          Number(character.updatedAt || Date.now())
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
      engine: process.env.VERCEL ? "SQLite (/tmp efêmero — conecte Neon DATABASE_URL)" : "SQLite",
      file: path.basename(file),
      integrity,
      accounts,
      characters,
      highestLevel: Number(progression.highest_level || 0),
      combinedLevels: Number(progression.combined_levels || 0),
      totalGold: Number(progression.total_gold || 0),
      sizeBytes: files.reduce((sum, stat) => sum + stat.size, 0),
      updatedAt: files.length ? Math.max(...files.map((stat) => stat.mtimeMs)) : Date.now(),
    };
  }

  function loadMarket() {
    const out = {};
    const rows = db.prepare("SELECT * FROM market_listings ORDER BY created_at DESC").all();
    for (const row of rows) {
      try {
        out[row.id] = {
          id: row.id,
          sellerUserId: row.seller_user_id,
          sellerKey: row.seller_key,
          sellerName: row.seller_name,
          item: JSON.parse(row.item),
          price: Number(row.price || 1),
          createdAt: Number(row.created_at || 0),
        };
      } catch (_) {}
    }
    return out;
  }

  function upsertMarketListing(listing) {
    db.prepare(`
      INSERT INTO market_listings(id, seller_user_id, seller_key, seller_name, item, price, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        item = excluded.item,
        price = excluded.price,
        created_at = excluded.created_at
    `).run(
      listing.id,
      listing.sellerUserId || "",
      listing.sellerKey || "",
      listing.sellerName || "Viajante",
      JSON.stringify(listing.item),
      Number(listing.price || 1),
      Number(listing.createdAt || Date.now()),
    );
    return Promise.resolve({ ok: true });
  }

  function deleteMarketListing(id) {
    const res = db.prepare("DELETE FROM market_listings WHERE id = ?").run(id);
    return Promise.resolve({ ok: true, deleted: Number(res.changes || 0) > 0 });
  }

  return {
    isRemote: false,
    file,
    ready: () => Promise.resolve(),
    syncInto: () => Promise.resolve(),
    importLegacy,
    loadAccounts,
    loadCharacters,
    loadMarket,
    replaceAccounts,
    replaceCharacters,
    upsertAccount,
    upsertCharacter,
    deleteCharacter,
    upsertMarketListing,
    deleteMarketListing,
    checkpoint,
    close,
    health,
  };
}

function createSupabaseDatabase(supabaseUrl, serviceRoleKey) {
  const baseUrl = String(supabaseUrl).replace(/\/$/, "");
  const restBase = `${baseUrl}/rest/v1`;
  const accountsCache = {};
  const charactersCache = {};
  let initialized = false;
  let lastSyncAt = 0;
  let pendingInit = null;

  async function request(endpoint, options = {}) {
    const response = await fetch(`${restBase}${endpoint}`, {
      ...options,
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(`Supabase REST ${response.status}: ${detail || response.statusText}`);
    }
    if (response.status === 204) return null;
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }

  async function pullAll() {
    const started = performance.now();
    try {
      const [accountRows, characterRows] = await Promise.all([
        request("/asteria_accounts?select=*"),
        request("/asteria_characters?select=storage_key,payload"),
      ]);

      const nextAccounts = {};
      for (const row of accountRows || []) {
        nextAccounts[row.account_key] = {
          username: row.username,
          salt: row.salt,
          passwordHash: row.password_hash,
          createdAt: Number(row.created_at || 0),
          lastLoginAt: Number(row.last_login_at || 0),
        };
      }

      const nextCharacters = {};
      for (const row of characterRows || []) {
        try {
          nextCharacters[row.storage_key] = typeof row.payload === "string" ? JSON.parse(row.payload) : row.payload;
        } catch (_) {}
      }

      for (const k of Object.keys(accountsCache)) delete accountsCache[k];
      Object.assign(accountsCache, nextAccounts);

      for (const k of Object.keys(charactersCache)) delete charactersCache[k];
      Object.assign(charactersCache, nextCharacters);

      lastSyncAt = Date.now();
      emitDbMetric("asteria.db_sync.duration_ms", performance.now() - started, { provider: "supabase", outcome: "success" });
    } catch (error) {
      emitDbMetric("asteria.db_sync.duration_ms", performance.now() - started, { provider: "supabase", outcome: "error" });
      throw error;
    }
  }

  function ready() {
    if (initialized) return Promise.resolve();
    if (!pendingInit) {
      pendingInit = (async () => {
        await pullAll();
        initialized = true;
      })().finally(() => {
        pendingInit = null;
      });
    }
    return pendingInit;
  }

  async function syncInto(accountStore, characterStore, { force = false } = {}) {
    await ready();
    if (force || Date.now() - lastSyncAt > 2500) {
      await pullAll();
    }
    if (accountStore) {
      for (const [k, v] of Object.entries(accountsCache)) {
        accountStore[k] = v;
      }
    }
    if (characterStore) {
      for (const k of Object.keys(characterStore)) {
        if (!(k in charactersCache)) delete characterStore[k];
      }
      for (const [k, v] of Object.entries(charactersCache)) {
        characterStore[k] = v;
      }
    }
  }

  function importLegacy() {
    // Em nuvem (Supabase), não sobrescreve com arquivos locais de legado.
  }

  function loadAccounts() {
    return { ...accountsCache };
  }

  function loadCharacters() {
    return { ...charactersCache };
  }

  function upsertAccount(key, account) {
    accountsCache[key] = account;
    return trackBackground((async () => {
      await ready();
      await request("/asteria_accounts?on_conflict=account_key", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify({
          account_key: key,
          username: account.username || key,
          salt: account.salt || "",
          password_hash: account.passwordHash || "",
          created_at: Number(account.createdAt || Date.now()),
          last_login_at: Number(account.lastLoginAt || Date.now()),
        }),
      });
    })());
  }

  function upsertCharacter(key, character) {
    charactersCache[key] = character;
    return trackBackground((async () => {
      await ready();
      await request("/asteria_characters?on_conflict=storage_key", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify({
          storage_key: key,
          user_id: character.userId || "",
          account: character.account || "",
          name: character.name || "Viajante",
          class_name: character.className || "Guardião",
          level: Number(character.level || 1),
          gold: Number(character.gold || 0),
          floor: Number(character.floor || 1),
          payload: character,
          updated_at: Number(character.updatedAt || Date.now()),
        }),
      });
    })());
  }

  function deleteCharacter(key) {
    delete charactersCache[key];
    return trackBackground((async () => {
      await ready();
      await request(`/asteria_characters?storage_key=eq.${encodeURIComponent(key)}`, {
        method: "DELETE",
        headers: { Prefer: "return=minimal" },
      });
    })());
  }

  async function replaceAccounts(accounts = {}) {
    await ready();
    await request("/asteria_accounts?account_key=neq.", { method: "DELETE", headers: { Prefer: "return=minimal" } });
    for (const [key, account] of Object.entries(accounts)) {
      await upsertAccount(key, account);
    }
  }

  async function replaceCharacters(characters = {}) {
    await ready();
    await request("/asteria_characters?storage_key=neq.", { method: "DELETE", headers: { Prefer: "return=minimal" } });
    for (const [key, character] of Object.entries(characters)) {
      await upsertCharacter(key, character);
    }
  }

  function checkpoint() {
    return { ok: true, provider: "supabase" };
  }

  function close() {}

  async function health() {
    await ready();
    const [accRows, charRows] = await Promise.all([
      request("/asteria_accounts?select=account_key"),
      request("/asteria_characters?select=level,gold,updated_at"),
    ]);
    let highestLevel = 0;
    let combinedLevels = 0;
    let totalGold = 0;
    let updatedAt = 0;
    for (const row of charRows || []) {
      const lvl = Number(row.level || 0);
      if (lvl > highestLevel) highestLevel = lvl;
      combinedLevels += lvl;
      totalGold += Number(row.gold || 0);
      const ts = Number(row.updated_at || 0);
      if (ts > updatedAt) updatedAt = ts;
    }
    return {
      engine: "Supabase Postgres",
      file: "supabase-rest",
      integrity: "ok",
      accounts: (accRows || []).length,
      characters: (charRows || []).length,
      highestLevel,
      combinedLevels,
      totalGold,
      sizeBytes: 0,
      updatedAt: updatedAt || Date.now(),
    };
  }

  return {
    isRemote: true,
    file: "supabase-rest",
    ready,
    syncInto,
    importLegacy,
    loadAccounts,
    loadCharacters,
    replaceAccounts,
    replaceCharacters,
    upsertAccount,
    upsertCharacter,
    deleteCharacter,
    checkpoint,
    close,
    health,
  };
}

function createSupabaseBridgeDatabase(supabaseUrl, bridgeToken) {
  const endpointUrl = `${String(supabaseUrl).replace(/\/$/, "")}/functions/v1/asteria-db`;
  const accountsCache = {};
  const charactersCache = {};
  const marketCache = {};
  let initialized = false;
  let lastSyncAt = 0;
  let pendingInit = null;

  async function callBridge(body) {
    const response = await fetch(endpointUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-asteria-token": bridgeToken,
      },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(`Supabase Bridge ${response.status}: ${detail || response.statusText}`);
    }
    return response.json();
  }

  async function pullAll() {
    const started = performance.now();
    try {
      const data = await callBridge({ action: "pullAll" });
      const nextAccounts = {};
      for (const row of data.accounts || []) {
        nextAccounts[row.account_key] = {
          username: row.username,
          salt: row.salt,
          passwordHash: row.password_hash,
          createdAt: Number(row.created_at || 0),
          lastLoginAt: Number(row.last_login_at || 0),
        };
      }

      const nextCharacters = {};
      for (const row of data.characters || []) {
        try {
          nextCharacters[row.storage_key] = typeof row.payload === "string" ? JSON.parse(row.payload) : row.payload;
        } catch (_) {}
      }

      for (const k of Object.keys(accountsCache)) delete accountsCache[k];
      Object.assign(accountsCache, nextAccounts);

      for (const k of Object.keys(charactersCache)) delete charactersCache[k];
      Object.assign(charactersCache, nextCharacters);

      const nextMarket = {};
      for (const row of data.market || []) {
        try {
          nextMarket[row.id] = {
            id: row.id,
            sellerUserId: row.seller_user_id,
            sellerKey: row.seller_key,
            sellerName: row.seller_name,
            item: typeof row.item === "string" ? JSON.parse(row.item) : row.item,
            price: Number(row.price || 1),
            createdAt: Number(row.created_at || 0),
          };
        } catch (_) {}
      }
      for (const k of Object.keys(marketCache)) delete marketCache[k];
      Object.assign(marketCache, nextMarket);

      lastSyncAt = Date.now();
      emitDbMetric("asteria.db_sync.duration_ms", performance.now() - started, { provider: "supabase-bridge", outcome: "success" });
    } catch (error) {
      emitDbMetric("asteria.db_sync.duration_ms", performance.now() - started, { provider: "supabase-bridge", outcome: "error" });
      throw error;
    }
  }

  function ready() {
    if (initialized) return Promise.resolve();
    if (!pendingInit) {
      pendingInit = (async () => {
        await pullAll();
        initialized = true;
      })().finally(() => {
        pendingInit = null;
      });
    }
    return pendingInit;
  }

  async function syncInto(accountStore, characterStore, { force = false } = {}, marketStore = null) {
    await ready();
    if (force || Date.now() - lastSyncAt > 2500) {
      await pullAll();
    }
    if (accountStore) {
      for (const [k, v] of Object.entries(accountsCache)) {
        accountStore[k] = v;
      }
    }
    if (characterStore) {
      for (const k of Object.keys(characterStore)) {
        if (!(k in charactersCache)) delete characterStore[k];
      }
      for (const [k, v] of Object.entries(charactersCache)) {
        characterStore[k] = v;
      }
    }
    if (marketStore) {
      for (const k of Object.keys(marketStore)) {
        if (!(k in marketCache)) delete marketStore[k];
      }
      for (const [k, v] of Object.entries(marketCache)) {
        marketStore[k] = v;
      }
    }
  }

  function importLegacy() {}

  function loadAccounts() {
    return { ...accountsCache };
  }

  function loadCharacters() {
    return { ...charactersCache };
  }

  function loadMarket() {
    return { ...marketCache };
  }

  function upsertAccount(key, account) {
    accountsCache[key] = account;
    return trackBackground((async () => {
      await ready();
      await callBridge({
        action: "upsertAccount",
        row: {
          account_key: key,
          username: account.username || key,
          salt: account.salt || "",
          password_hash: account.passwordHash || "",
          created_at: Number(account.createdAt || Date.now()),
          last_login_at: Number(account.lastLoginAt || Date.now()),
        },
      });
    })());
  }

  function upsertCharacter(key, character) {
    charactersCache[key] = character;
    return trackBackground((async () => {
      await ready();
      await callBridge({
        action: "upsertCharacter",
        row: {
          storage_key: key,
          user_id: character.userId || "",
          account: character.account || "",
          name: character.name || "Viajante",
          class_name: character.className || "Guardião",
          level: Number(character.level || 1),
          gold: Number(character.gold || 0),
          floor: Number(character.floor || 1),
          payload: character,
          updated_at: Number(character.updatedAt || Date.now()),
        },
      });
    })());
  }

  function deleteCharacter(key) {
    delete charactersCache[key];
    return trackBackground((async () => {
      await ready();
      await callBridge({ action: "deleteCharacter", key });
    })());
  }

  async function replaceAccounts(accounts = {}) {
    await ready();
    for (const [key, account] of Object.entries(accounts)) {
      await upsertAccount(key, account);
    }
  }

  async function replaceCharacters(characters = {}) {
    await ready();
    for (const [key, character] of Object.entries(characters)) {
      await upsertCharacter(key, character);
    }
  }

  function checkpoint() {
    return { ok: true, provider: "supabase-bridge" };
  }

  function close() {}

  async function health() {
    await ready();
    const data = await callBridge({ action: "health" });
    let highestLevel = 0;
    let combinedLevels = 0;
    let totalGold = 0;
    let updatedAt = 0;
    for (const row of data.characters || []) {
      const lvl = Number(row.level || 0);
      if (lvl > highestLevel) highestLevel = lvl;
      combinedLevels += lvl;
      totalGold += Number(row.gold || 0);
      const ts = Number(row.updated_at || 0);
      if (ts > updatedAt) updatedAt = ts;
    }
    return {
      engine: "Supabase Postgres",
      file: "supabase-edge-bridge",
      integrity: "ok",
      accounts: (data.accounts || []).length,
      characters: (data.characters || []).length,
      highestLevel,
      combinedLevels,
      totalGold,
      sizeBytes: 0,
      updatedAt: updatedAt || Date.now(),
    };
  }

  async function upsertMarketListing(listing) {
    marketCache[listing.id] = listing;
    await ready();
    await callBridge({
      action: "upsertMarketListing",
      row: {
        id: listing.id,
        seller_user_id: listing.sellerUserId || "",
        seller_key: listing.sellerKey || "",
        seller_name: listing.sellerName || "Viajante",
        item: listing.item,
        price: Number(listing.price || 1),
        created_at: Number(listing.createdAt || Date.now()),
      },
    });
    return { ok: true };
  }

  async function deleteMarketListing(id) {
    delete marketCache[id];
    await ready();
    const res = await callBridge({ action: "deleteMarketListing", id });
    return { ok: true, deleted: Boolean(res?.deleted) };
  }

  return {
    isRemote: true,
    file: "supabase-edge-bridge",
    ready,
    syncInto,
    importLegacy,
    loadAccounts,
    loadCharacters,
    loadMarket,
    replaceAccounts,
    replaceCharacters,
    upsertAccount,
    upsertCharacter,
    deleteCharacter,
    upsertMarketListing,
    deleteMarketListing,
    checkpoint,
    close,
    health,
  };
}

function createDatabase(dataDir, env = process.env) {
  const supabaseUrl = env.SUPABASE_URL || "";
  const supabaseSecretKey = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SECRET_KEY || "";
  if (supabaseUrl && supabaseSecretKey) {
    return createSupabaseDatabase(supabaseUrl, supabaseSecretKey);
  }
  const bridgeToken = env.ASTERIA_DB_TOKEN || "";
  if (supabaseUrl && bridgeToken) {
    return createSupabaseBridgeDatabase(supabaseUrl, bridgeToken);
  }
  const connectionString = env.DATABASE_URL_POOLED || env.DATABASE_URL || env.POSTGRES_URL || "";
  if (connectionString) {
    return createNeonDatabase(connectionString);
  }
  return createSqliteDatabase(dataDir);
}

module.exports = { createDatabase };
