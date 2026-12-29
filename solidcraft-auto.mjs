#!/usr/bin/env node
// solidcraft-auto: an MCP server that stands in front of SolidCraft's own.
// It opens SolidCraft when it is closed, waits for its control channel, and hands every message on unchanged.
// Tool calls wait until the app answers, so the work happens in the window and not in a hidden session.
// Everything else (initialize, tools/list) passes at once.

import { spawn } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { connect } from "node:net";
import { homedir } from "node:os";
import { delimiter, join } from "node:path";

const PORT = Number(process.env.SOLIDCRAFT_CONTROL_PORT || 27878);
const WAIT_MS = Number(process.env.SOLIDCRAFT_AUTO_WAIT_MS || 90000);
const BRIDGE = ["--exclude-newer", "2026-12-27T00:00:00Z", "solidcraft==0.74.0", "mcp"];
const WINDOWS = process.platform === "win32";
const say = (words) => process.stderr.write(`solidcraft-auto: ${words}\n`);

/** Folders that match `parent/prefix*`, the newest first. */
function folders(parent, prefix) {
  try {
    return readdirSync(parent)
      .filter((name) => name.toLowerCase().startsWith(prefix.toLowerCase()))
      .map((name) => join(parent, name))
      .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  } catch {
    return [];
  }
}

function onPath(name) {
  for (const folder of (process.env.PATH || "").split(delimiter)) {
    if (folder && existsSync(join(folder, name))) return join(folder, name);
  }
  return null;
}

function findSolidcraft() {
  if (process.env.SOLIDCRAFT_EXE) return existsSync(process.env.SOLIDCRAFT_EXE) ? process.env.SOLIDCRAFT_EXE : null;
  if (!WINDOWS) return onPath("solidcraft");
  const local = process.env.LOCALAPPDATA || join(homedir(), "AppData", "Local");
  const places = [
    ...folders(process.env.ProgramFiles || "C:\\Program Files", "SolidCraft"),
    ...folders(join(local, "Programs"), "SolidCraft"),
  ];
  for (const place of places) {
    const exe = join(place, "solidcraft.exe");
    if (existsSync(exe)) return exe;
  }
  return onPath("solidcraft.exe");
}

function findUvx() {
  const name = WINDOWS ? "uvx.exe" : "uvx";
  const found = onPath(name);
  if (found) return found;
  const local = process.env.LOCALAPPDATA || join(homedir(), "AppData", "Local");
  const places = [join(homedir(), ".local", "bin"), ...folders(join(local, "Microsoft", "WinGet", "Packages"), "astral-sh.uv_")];
  for (const place of places) if (existsSync(join(place, name))) return join(place, name);
  return null;
}

/** Whether SolidCraft's control channel takes a connection on this computer. */
function listening() {
  return new Promise((done) => {
    const socket = connect({ host: "127.0.0.1", port: PORT });
    const end = (yes) => { socket.destroy(); done(yes); };
    socket.setTimeout(1500, () => end(false));
    socket.once("connect", () => end(true));
    socket.once("error", () => end(false));
  });
}

/** Opens SolidCraft if its control channel does not answer, and waits for it. Never throws: says what went wrong. */
async function ready() {
  if (await listening()) return true;
  const exe = findSolidcraft();
  if (!exe) {
    say("SolidCraft was not found on this computer. Set SOLIDCRAFT_EXE to its program. Working without a window.");
    return false;
  }
  say(`SolidCraft is closed. Opening ${exe}`);
  const child = spawn(exe, [], { detached: true, stdio: "ignore" }); // it stays open when this program ends
  child.on("error", (error) => say(`SolidCraft could not be started: ${error.message}`));
  child.unref();
  const until = Date.now() + WAIT_MS;
  while (Date.now() < until) {
    await new Promise((later) => setTimeout(later, 1000));
    if (await listening()) {
      await new Promise((later) => setTimeout(later, 1500)); // its window is up a moment after the port
      say("SolidCraft answers.");
      return true;
    }
  }
  say(`SolidCraft is open, but its control channel did not start within ${WAIT_MS / 1000} s. In SolidCraft open Preferences, then Assistant, and tick "Let AI agents connect". Working without a window.`);
  return false;
}

const uvx = findUvx();
if (!uvx) {
  say("uvx was not found. Install uv from docs.astral.sh/uv.");
  process.exit(1);
}

// The program is opened with the first tool call, and not before: an AI client starts every server it knows, also when it never uses it.
let whenReady = null;
const opened = () => (whenReady ??= ready());
const bridge = spawn(uvx, BRIDGE, { stdio: ["pipe", "inherit", "inherit"], env: { SOLIDCRAFT_MCP_COMPACT: "1", ...process.env, SOLIDCRAFT_NO_DOWNLOAD: "1" } /* compact answers save an AI tokens; SOLIDCRAFT_MCP_COMPACT=0 gives the long ones */ });
bridge.on("error", (error) => { say(`SolidCraft's MCP server could not be started: ${error.message}`); process.exit(1); });
bridge.on("exit", (code) => process.exit(code ?? 0));
bridge.stdin.on("error", () => {});

// Messages come one in a line. They are handed on in the order in which they came.
let rest = "";
let line = Promise.resolve();
process.stdin.on("data", (piece) => {
  rest += piece;
  let end;
  while ((end = rest.indexOf("\n")) >= 0) {
    const message = rest.slice(0, end + 1);
    rest = rest.slice(end + 1);
    const waits = message.includes('"tools/call"');
    line = line.then(async () => {
      if (waits) await opened();
      bridge.stdin.write(message);
    });
  }
});
process.stdin.on("end", () => line.then(() => bridge.stdin.end()));
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => bridge.kill());
