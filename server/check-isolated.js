// Starts a disposable world. Never opens the project's account database.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { once } = require("node:events");

async function main() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "asteria-integration-"));
  const env = { ...process.env, NODE_ENV: "test", PORT: "0", ASTERIA_DATA_DIR: dir,
    LOCAL_SESSION_SECRET: "", ENABLE_DEV_COMMANDS: "0", SUPABASE_TEST_ACCESS_TOKEN: "" };
  const server = spawn(process.execPath, [path.join(__dirname, "index.js")], { env, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
  const exited = once(server, "exit");
  server.stderr.on("data", chunk => process.stderr.write(chunk));
  try {
    const url = await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("Servidor de teste não iniciou em 60s.")), 60000);
      let output = "";
      server.stdout.on("data", chunk => {
        output += chunk.toString();
        const match = output.match(/http:\/\/localhost:(\d+)/);
        if (match) { clearTimeout(timeout); resolve(`http://127.0.0.1:${match[1]}`); }
      });
      server.once("error", error => { clearTimeout(timeout); reject(error); });
      server.once("exit", () => { clearTimeout(timeout); reject(new Error("Servidor encerrou antes de ficar disponível.")); });
    });
    const runner = spawn(process.execPath, [path.join(__dirname, "smoke-test.js")], {
      env: { ...env, BASE_URL: url }, windowsHide: true, stdio: "inherit",
    });
    const [code] = await once(runner, "exit");
    if (code !== 0) throw new Error(`Smoke test terminou com código ${code}.`);
  } finally {
    server.kill();
    await exited;
    // Only remove the directory created by mkdtemp for this run.
    if (path.dirname(dir) === path.resolve(os.tmpdir()) && path.basename(dir).startsWith("asteria-integration-")) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
