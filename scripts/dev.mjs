// One command starter: `pnpm dev` runs the Python API and the Next.js app together.
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const isWindows = process.platform === "win32";
const venv = join(root, ".venv");
const python = join(venv, isWindows ? "Scripts/python.exe" : "bin/python");
const requirements = join(root, "backend", "requirements.txt");
const stamp = join(venv, ".requirements-hash");
const nextBin = join(root, "node_modules", "next", "dist", "bin", "next");
const API_PORT = "8765";

const log = (message) => console.log(`\x1b[32m[setup]\x1b[0m ${message}`);
const fail = (message) => { console.error(`\x1b[31m[error]\x1b[0m ${message}`); process.exit(1); };
const run = (command, args) => spawnSync(command, args, { cwd: root, stdio: "inherit" }).status === 0;

// 1. JavaScript packages
if (!existsSync(nextBin)) {
  log("Installing JavaScript packages (first time only)...");
  if (spawnSync("pnpm install", { cwd: root, stdio: "inherit", shell: true }).status !== 0) fail("pnpm install failed.");
}

// 2. Python virtual environment (created again if it is missing or incomplete)
const venvWorks = () => existsSync(python) && spawnSync(python, ["-m", "pip", "--version"]).status === 0;
if (!venvWorks()) {
  const candidates = isWindows ? [["py", ["-3"]], ["python", []], ["python3", []]] : [["python3", []], ["python", []]];
  const check = "import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)";
  const found = candidates.find(([cmd, args]) => spawnSync(cmd, [...args, "-c", check]).status === 0);
  if (!found) fail("Python 3.10 or newer was not found. Install it from https://www.python.org (tick 'Add to PATH').");
  log("Creating Python environment (first time only)...");
  rmSync(venv, { recursive: true, force: true });
  if (!run(found[0], [...found[1], "-m", "venv", venv]) || !venvWorks()) {
    rmSync(venv, { recursive: true, force: true });
    fail(isWindows ? "Could not create the Python environment." : "Could not create the Python environment. Run:  sudo apt install python3-venv  and then  pnpm dev  again.");
  }
}

// 3. Python packages (installed again only if requirements.txt changes)
const hash = createHash("sha256").update(readFileSync(requirements)).digest("hex");
if (!existsSync(stamp) || readFileSync(stamp, "utf8") !== hash) {
  log("Installing Python packages (first time only, may take a few minutes)...");
  if (!run(python, ["-m", "pip", "install", "--disable-pip-version-check", "-r", requirements])) fail("pip install failed.");
  writeFileSync(stamp, hash);
}

// 4. Start both servers
log("Starting model API and web app...");
const api = spawn(python, ["-m", "uvicorn", "main:app", "--app-dir", "backend", "--host", "127.0.0.1", "--port", API_PORT], { cwd: root, stdio: "inherit" });
const web = spawn(process.execPath, [nextBin, "dev", ...process.argv.slice(2)], { cwd: root, stdio: "inherit" });

let closing = false;
function stop(code = 0) {
  if (closing) return;
  closing = true;
  api.kill();
  web.kill();
  setTimeout(() => process.exit(code), 500);
}
api.on("exit", (code) => stop(code ?? 1));
web.on("exit", (code) => stop(code ?? 1));
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
