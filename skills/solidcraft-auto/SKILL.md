---
name: solidcraft-auto
description: SolidCraft, opened by itself. Use it when the person asks for SolidCraft, or wants to watch the part being built in a window. The first tool call may take a minute while SolidCraft starts.
---

# SolidCraft, opened by itself

These are SolidCraft's own MCP tools. This plugin only adds one thing: when SolidCraft is closed, it opens it and waits, so that the person watches the part appear in its window.

- The first tool call can take up to a minute and a half, because SolidCraft has to start. Do not call it a failure before that.
- Call `skill_reference` before your first command, and `inspect_design` before you change anything.
- If a tool says that the person cannot see this session, tell them to tick **Let AI agents connect** in SolidCraft's Preferences, under Assistant, and go on.
- Lengths are millimetres and angles are degrees.
- SolidCraft does not see the design that is open in Open Maker. Save it as STEP first, and open that file.
- SolidCraft stays open afterwards. The person closes it.
