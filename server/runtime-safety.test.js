const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { sessionSecret, canUseDevCommands } = require("./runtime-safety");

test("segredo aleatório persiste e instalações diferentes não compartilham chave", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "asteria-secret-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const a = sessionSecret(path.join(dir, "a"), {});
  assert.match(a, /^[a-f0-9]{96}$/);
  assert.equal(a, sessionSecret(path.join(dir, "a"), {}));
  assert.notEqual(a, sessionSecret(path.join(dir, "b"), {}));
  assert.throws(() => sessionSecret(dir, { NODE_ENV: "production" }));
  assert.throws(() => sessionSecret(dir, { LOCAL_SESSION_SECRET: "short" }));
  fs.writeFileSync(path.join(dir, "a", "session-secret.key"), "invalid");
  assert.throws(() => sessionSecret(path.join(dir, "a"), {}));
});
test("itens de teste exigem ativação e conta autorizada, nunca em produção", () => {
  const config = { ENABLE_DEV_COMMANDS: "1", DEV_ACCOUNT: "TestAdmin" };
  assert.equal(canUseDevCommands({ account: "TestAdmin" }, config), true);
  assert.equal(canUseDevCommands({ account: "Visitor", name: "Rafa" }, config), false);
  assert.equal(canUseDevCommands({ account: "TestAdmin" }, {}), false);
  assert.equal(canUseDevCommands({ account: "TestAdmin" }, { ...config, NODE_ENV: "production" }), false);
});
