/**
 * Local dev orchestrator (DEV-001).
 *
 * One command → Postgres (best-effort) + API + WEB, in parallel, with prefixed
 * logs. Pure Node (child_process) — no extra dependency, cross-platform.
 *
 *   npm run dev        # everything
 *   npm run dev:api    # API only  (http://localhost:3000/api/v1)
 *   npm run dev:web    # WEB only  (http://localhost:3001)
 */
const { spawn } = require("node:child_process");

const isWin = process.platform === "win32";
const npm = isWin ? "npm.cmd" : "npm";

function pipe(name, child) {
  const write = (stream, data) =>
    data
      .toString()
      .split(/\r?\n/)
      .filter((l) => l.length)
      .forEach((l) => stream.write(`[${name}] ${l}\n`));
  child.stdout?.on("data", (d) => write(process.stdout, d));
  child.stderr?.on("data", (d) => write(process.stderr, d));
  child.on("exit", (code) => process.stdout.write(`[${name}] exited (${code})\n`));
}

// 1) Best-effort: start the existing Postgres container (non-destructive:
//    `docker start` only, never create/recreate/down). A missing Docker or
//    container just prints a hint — API/WEB still start.
const db = spawn("docker", ["start", "kirapass-postgres"], { shell: isWin });
db.on("error", () =>
  process.stdout.write(
    "[db] docker unavailable — ensure Postgres is running on :5432\n",
  ),
);
db.on("exit", (code) =>
  process.stdout.write(
    code === 0
      ? "[db] kirapass-postgres running\n"
      : "[db] could not auto-start kirapass-postgres — ensure Postgres is running on :5432\n",
  ),
);

// 2) API + WEB in parallel via the existing workspace scripts.
const api = spawn(npm, ["run", "dev", "--workspace=apps/api"], { shell: isWin });
const web = spawn(npm, ["run", "dev", "--workspace=apps/web"], { shell: isWin });
pipe("api", api);
pipe("web", web);

// 3) Ctrl+C tears the whole dev stack down.
function shutdown() {
  for (const c of [api, web]) {
    try {
      c.kill();
    } catch {
      /* already gone */
    }
  }
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
