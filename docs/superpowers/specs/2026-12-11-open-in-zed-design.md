# open-in-zed: open the focused checkout in Zed

## Intent

A "Zed" button beside Herdr's tab bar, next to Files, Changes, PRs and
repo-link's GitHub/GitLab button. Clicking it opens the focused pane's checkout
in Zed. A pane in a git worktree opens that worktree, never the main checkout.

## Goals

- One click from the tab bar to the project in Zed.
- Worktree support: the folder opened is `git rev-parse --show-toplevel` of the
  pane's live folder, so a worktree opens itself. Outside git, the pane's
  folder as it is.
- Hover shows the path that will open.

## Non-goals

- Other editors, or a setting to choose one.
- Remote panes (a machine other than this computer): no button, since `zed`
  would run on the wrong computer. (Our call.)

## Approaches

1. **Own block beside the tab bar, like repo-link (picked).** A new mod in the
   `tabs-row` between `tabs` and `repo-link`. Leaves Herdr's cloned tab bar
   alone; the user asked for a small separate block.
2. A button inside `sheet-tabs-prs`. Couples it to the cloned tab bar, which
   would need editing again on each re-clone.
3. A button inside repo-link. Mixes two jobs in one mod, and repo-link hides
   itself when there's no remote.

## Design

- Mod `open-in-zed/mod`: `mod.json` (`place: none`), `main.js` (the view),
  `root.js` (pure logic, `node --test`), an icon (generic code brackets, our
  call), `install.sh`, README.
- Location: the focused pane's folder and machine, found the same way as
  repo-link's `location()`. Machine not null → no button.
- Root lookup: `git rev-parse --show-toplevel` via Herdr's `exec` in the pane's
  folder; non-zero exit or an error → the folder itself. Cached per folder,
  looked up again after a minute, like repo-link.
- Click: `exec("zed", [root])` (no shell). A failure (e.g. `zed` not on PATH)
  shows Herdr's toast or the error in the tooltip; never silent.
- Look: the same `bare` prop and sizes as repo-link, so it sits level with
  Files and Changes.
- Layout: `main-usage.jq` adds an `open-in-zed` block (`window_drag`, `bare`)
  in `tabs-row` before `repo-link`; root README lists the mod and its install.

## Left to the builder

- Block width in px, the icon's exact SVG, and how a launch failure is shown,
  within the rules above.
- Check for real whether a pane's `cwd` follows Claude Code into a worktree
  mid-session; if it doesn't, report before going further.
