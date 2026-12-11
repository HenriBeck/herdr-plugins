# open-in-zed Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A "Zed" button beside Herdr's tab bar that opens the focused pane's checkout (worktree root) in Zed.

**Architecture:** A new Herdr mod `open-in-zed`, a sibling block of `repo-link` in the layout's `tabs-row`. Pure logic (`root.js`) resolves the folder via `git rev-parse --show-toplevel`; the view (`main.js`) caches it per folder and runs `zed <root>` on click.

**Tech Stack:** Herdr mod API (`herdr`, `gpui-kit`, `gpui-base`), plain ES modules, `node --test`, `jq`.

**Spec:** `docs/superpowers/specs/2026-12-11-open-in-zed-design.md`

## Global Constraints

- Mod folder `open-in-zed/mod`; served icon path `mods/open-in-zed/code.svg`; layout block id `open-in-zed`.
- Button label exactly `Zed`; tooltip `Open <root> in Zed` with `$HOME` shown as `~`.
- Remote panes (machine not null): no button.
- Git root cached per folder, looked up again after 60000 ms, at most 200 folders kept (repo-link's numbers).
- `bare` prop: same sizes as repo-link's bare look (h 28, px 9, gap 6, rounded 7, text 12.5, inside a 35 px row aligned to the bottom).
- Launch failures are never silent: `notify({ level: "error", ... })`.

## Review Focus

- Pane folder isn't in git → opens the folder itself (test in Task 1).
- `git` missing or the folder is gone (exec rejects) → falls back to the folder, never throws (test in Task 1).
- Pane inside a subfolder of a worktree → opens the worktree root, not the main checkout (test in Task 1).
- `zed` not on PATH → error toast naming the problem (manual check in Task 2).
- Folder path with spaces → passed as one argument, no shell (Task 2: `exec("zed", [root])`).

---

### Task 1: Resolve the folder to open

**Files:**
- Create: `open-in-zed/mod/root.js`
- Test: `open-in-zed/mod/root.test.mjs`

**Interfaces:**
- Produces: `export async function loadRoot(where: { cwd: string, on: string | null }, exec): Promise<string>` — never rejects; `export function tildePath(path: string, home: string): string`.

- [ ] **Step 1: Write failing tests** (fake `exec` like `repo-link/mod/repo.test.mjs`)
  - `loadRoot`: exec returns `{ code: 0, stdout: "/w/wt\n" }` → `"/w/wt"`, and exec was called with `("git", ["rev-parse", "--show-toplevel"], { cwd: "/w/wt/src", on: null, timeout: 10000 })`.
  - `loadRoot`: exec returns `{ code: 128, stdout: "", stderr: "not a git repository" }` → `"/tmp/x"` (the cwd).
  - `loadRoot`: exec rejects → the cwd.
  - `loadRoot`: code 0 with empty stdout → the cwd.
  - `tildePath("/Users/a/p", "/Users/a")` → `"~/p"`; `tildePath("/Users/a", "/Users/a")` → `"~"`; `tildePath("/Users/ab/p", "/Users/a")` → `"/Users/ab/p"`.
- [ ] **Step 2:** `node --test open-in-zed/mod/` → FAIL (module missing).
- [ ] **Step 3:** Implement `root.js` (no imports, header comment like `repo.js`).
- [ ] **Step 4:** `node --test open-in-zed/mod/` → PASS.
- [ ] **Step 5:** Commit `feat: open-in-zed resolves the pane's checkout root`.

### Task 2: The button, install and layout

**Files:**
- Create: `open-in-zed/mod/main.js`, `open-in-zed/mod/mod.json` (`{ "place": "none", "title": "Open in Zed" }`), `open-in-zed/mod/code.svg` (24×24 `</>` stroke icon, `currentColor`), `open-in-zed/install.sh` (copy of repo-link's, with this mod's files), `open-in-zed/README.md`
- Modify: `main-usage.jq` (add block), `README.md` (plugins table, install list, layout step)

**Interfaces:**
- Consumes: `loadRoot`, `tildePath` from Task 1.

- [ ] **Step 1:** `main.js`: class `OpenInZed extends View`, structure copied from `repo-link/mod/main.js` (`location()`, `tick`, cache Map, `checking()` guard, `POLL_MS` timer, `bare` prop). No button when `where.on` is not null or no root is known. Click: `cx.spawn` → `exec("zed", [root])`; reject or non-zero code → `notify({ title: "Couldn't open Zed", body: <stderr or error message, else "Is the zed command installed?">, level: "error" })`.
- [ ] **Step 2:** `main-usage.jq`: in `tabs-row` children, insert before `repo-link`: `{"id": "open-in-zed", "type": "block", "size": {"px": 72}, "window_drag": true, "content": {"mod": "open-in-zed", "props": {"bare": true}}}`; update the header comment.
- [ ] **Step 3:** README for the mod (what, worktree behaviour, remote panes, install/uninstall jq like repo-link's) and the root README rows.
- [ ] **Step 4:** Verify: `node --test open-in-zed/mod/` passes; `./open-in-zed/install.sh` ends with `herdr-app check` passing; `jq --arg version x -f main-usage.jq ~/.config/herdr-app/layouts/main.json | jq '.. | objects | select(.id=="tabs-row") | [.children[].id]'` → `["tabs","open-in-zed","repo-link"]`.
- [ ] **Step 5:** Live check in Herdr: apply the layout, click the button in a pane in this worktree's `open-in-zed/mod` folder → Zed opens the worktree root. Check whether the pane `cwd` follows Claude Code into a worktree mid-session; report the result.
- [ ] **Step 6:** Commit `feat: open-in-zed, a Zed button beside the tab bar`.
