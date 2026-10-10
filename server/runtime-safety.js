const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

function sessionSecret(dataDir, env = process.env) {
  if (env.LOCAL_SESSION_SECRET) {
    if (env.LOCAL_SESSION_SECRET.length < 32) throw new Error("LOCAL_SESSION_SECRET precisa ter pelo menos 32 caracteres.");
    return env.LOCAL_SESSION_SECRET;
  }
  if (env.NODE_ENV === "production") throw new Error("Configure LOCAL_SESSION_SECRET em produção.");
  fs.mkdirSync(dataDir, { recursive: true });
  const file = path.join(dataDir, "session-secret.key");
  try {
    fs.writeFileSync(file, crypto.randomBytes(48).toString("hex"), { flag: "wx", mode: 0o600 });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
  const secret = fs.readFileSync(file, "utf8").trim();
  if (!/^[a-f0-9]{96}$/.test(secret)) throw new Error("Arquivo de sessão local inválido; restaure session-secret.key.");
  return secret;
}

function canUseDevCommands(player, env = process.env) {
  return env.NODE_ENV !== "production" && env.ENABLE_DEV_COMMANDS === "1"
    && Boolean(env.DEV_ACCOUNT)
    && String(player.account || "").trim().toLowerCase() === env.DEV_ACCOUNT.trim().toLowerCase();
}

module.exports = { sessionSecret, canUseDevCommands };
