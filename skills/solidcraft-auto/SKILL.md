---
name: solidcraft-auto
description: SolidCraft, opened by itself. Use it when the person asks for SolidCraft, or wants to watch the part being built in a window. The first tool call may take a minute while SolidCraft starts.
---

# SolidCraft, opened by itself

These are SolidCraft's own tools. SolidCraft opens by itself with your first tool call, and the person watches the part appear: wait up to a minute and a half before you call that a failure. It stays open afterwards, and the person closes it.

## Order of work

1. `inspect_design` first. If something is in it that you didn't make, ask before you change it.
2. For a command that you don't know, `find_commands` with two or three words. For its exact form, `skill_reference`: load the one guide that you need, once.
3. Plan the origin and the order: base solid, added parts, cuts and holes, patterns and mirrors, fillets and chamfers last.
4. Send the steps of one feature together in one `batch`.
5. Read what comes back after each stage. If a step was undone and names a suggestion, follow it. Never send the same failing call again.
6. `measure` every size that the person gave you.
7. Export STEP, and STL or 3MF for printing, into the person's Downloads folder with `file.export`. Tell them the full path.
8. Show it in Open Maker: if you have a tool `bring_part`, give it the STEP file's full path, then call `draw` with a program whose `build(p)` returns `brought("the name it gave")`, or a dict of several such parts. Without that tool, skip this step.

Lengths are millimetres and angles are degrees.

## Few tokens

- Tool answers are compact here. Ask for details only of the body or the sketch that you work on.
- One `screenshot`, when the part is done. The person sees the window anyway.
- Stay out of `conjure_mode`, which adds a picture to every step. Use it only to build from a drawing or to change a STEP file.
- Don't call `inspect_design` again after a step that already told you what changed.

## When it fails

- A tool says that the person cannot see this session: go on, and tell them once to tick **Let AI agents connect** in SolidCraft's Preferences, under Assistant.
- `pending` shows what is still running. Wait for it. Don't start it again.

SolidCraft does not see the design that is open in Open Maker. Save that as STEP first, and open the file.
