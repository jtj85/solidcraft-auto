<img src="icon.svg" width="96" alt="">

# solidcraft-auto

A plugin for [Open Maker](https://github.com/afterlight-engineering/open-maker) and other MCP clients. It opens [SolidCraft](https://solidcraft.io) by itself when your AI needs it, so you watch the part appear instead of getting it from a hidden session.

## What you need

- SolidCraft 0.74 or newer, with **Let AI agents connect** ticked in Preferences, under Assistant
- [Node.js](https://nodejs.org) 18 or newer, and [uv](https://docs.astral.sh/uv/)

## How it works

`solidcraft-auto.mjs` is a small MCP server with no dependencies. With the first tool call, and not before, it looks whether SolidCraft's control channel answers on `127.0.0.1:27878`. If not, it opens SolidCraft and waits up to a minute and a half. From its start it runs SolidCraft's own MCP server (`uvx solidcraft==0.74.0 mcp`) and hands every message on unchanged. Only tool calls wait until the app answers.

If SolidCraft can't be opened, the work goes on without a window, as it does without this plugin.

SolidCraft stays open when the AI is done.

## Settings

| Variable | What it does | Default |
| --- | --- | --- |
| `SOLIDCRAFT_EXE` | The SolidCraft program to open | Found by itself |
| `SOLIDCRAFT_CONTROL_PORT` | The port of the control channel | `27878` |
| `SOLIDCRAFT_AUTO_WAIT_MS` | How long to wait for SolidCraft | `90000` |
| `SOLIDCRAFT_MCP_COMPACT` | `0` gives long tool answers. Compact, to save tokens | `1` |

## Safety

Your AI can open, change and save designs in SolidCraft. What it may do without asking is set in SolidCraft's Preferences, under Assistant. The control channel listens only on this computer.

## Licence

[MIT](LICENSE)
