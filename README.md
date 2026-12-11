# herdr-plugins

Mods for the [Herdr](https://herdr.dev) desktop app that keep an eye on your
Claude Code sessions: how much of your usage limits is left, and what the
session in front of you is running on.

<p align="center">
  <img src="docs/screenshots/sidebar-cards.png" width="303" alt="Sidebar cards: current session 8% used, resets 11:50; current week 6% used, resets Dec 17, 20:00; then Opus 5.5, high, 23% used, 232k / 1M tokens, $8.43">
</p>
<p align="center">
  <img src="docs/screenshots/sheet-tab-bar.png" width="320" alt="Right end of the tab bar: Files, Changes, PRs and GitLab buttons">
</p>

## Plugins

| Plugin | Where | What it shows |
|---|---|---|
| [claude-usage](claude-usage/) | Left sidebar | How much of your Claude Code 5-hour and weekly limits is used, and when each resets |
| [claude-context](claude-context/) | Left sidebar | The focused session's model, effort, context window fill and estimated cost |
| [pull-requests](pull-requests/) | Side panel, right | The GitHub PRs or GitLab MRs of the focused pane's branch, with pipeline, approvals and state |
| [sheet-tabs-prs](sheet-tabs-prs/) | Tab bar, right | Herdr's own tab bar with a "PRs" button next to Files and Changes that opens pull-requests |
| [open-in-zed](open-in-zed/) | Tab bar, right | A Zed button that opens the focused pane's checkout in Zed; in a git worktree, the worktree itself |
| [repo-link](repo-link/) | Tab bar, far right | A GitHub or GitLab button that opens the focused pane's repository in the browser |

Herdr 0.1.21 redesigned its `main` layout: a new tab bar, and no bottom bar.
Two plugins are for layouts cloned from `main` before that, and the layout
below doesn't use them: [tabs-prs](tabs-prs/), the PRs button for the old tab
bar, and [workspace-status-lite](workspace-status-lite/), the old bottom bar
without the "⌘⇧P commands" hint. claude-context also still fits a bottom bar.

claude-usage and claude-context each come in two parts: a Claude Code plugin
that saves the figures under `~/.cache` after every turn, and a Herdr mod that
reads them. Your Claude Code status line isn't touched.

## Install everything

You need the Herdr desktop app, Claude Code and `jq`; for pull-requests also
`gh` and/or `glab`, logged in. Each plugin's README
covers installing it on its own.

**1. The Claude Code plugins.** From a clone of this repo:

```sh
claude plugin marketplace add "$PWD"
claude plugin install herdr-claude-usage@herdr-plugins
claude plugin install herdr-claude-context@herdr-plugins
claude plugin install herdr-claude-prs@herdr-plugins
```

or at the prompt of a Claude Code session, straight from GitHub:

```
/plugin install herdr-claude-usage --marketplace HenriBeck/herdr-plugins
/plugin install herdr-claude-context --marketplace HenriBeck/herdr-plugins
/plugin install herdr-claude-prs --marketplace HenriBeck/herdr-plugins
```

Sessions that were already open pick them up after a restart or
`/reload-plugins`.

**2. The Herdr mods.** Each script copies its mod into
`~/.config/herdr-app/mods` and runs `herdr-app check` on it:

```sh
./claude-usage/install.sh
./claude-context/install.sh
./pull-requests/install.sh
./sheet-tabs-prs/install.sh
./open-in-zed/install.sh
./repo-link/install.sh
```

**3. A layout that shows them.** [main-usage.jq](main-usage.jq) builds a
`main-usage` layout from Herdr's own `main`: the usage and context cards above
the sidebar footer, the PRs button and panel, and open-in-zed and repo-link
beside the tab bar.
Everything else stays as in `main`.

```sh
jq --arg version "$(herdr-app --version | cut -d' ' -f2)" -f main-usage.jq \
  ~/.config/herdr-app/layouts/main.json > /tmp/main-usage.json \
  && mv /tmp/main-usage.json ~/.config/herdr-app/layouts/main-usage.json
herdr-app do layout.switch '{"name":"main-usage"}'
```

`main-usage` is your own layout, so Herdr doesn't update it when it changes
`main`. To pick up those changes, run the same command again: it rebuilds
`main-usage` from the new `main`. Your sizes are kept; the side panel may
start closed. `ctrl-shift-l` switches layouts. If Herdr shows `main` again after a
restart or an update, switch back with it.

## Development

Edit a mod in its `mod/` folder, then re-run its `install.sh`: Herdr
hot-reloads files saved inside its mods folder, but not edits made through a
symlink. Claude Code plugin edits are picked up by `/reload-plugins`.

```sh
claude plugin test claude-usage/claude-code-mod
claude plugin test claude-context/claude-code-mod
claude plugin test pull-requests/claude-code-mod
node --test claude-usage/mod/ claude-context/mod/ pull-requests/mod/ repo-link/mod/ open-in-zed/mod/
```

Screenshots come from `herdr-app shot`, cropped to the mod.
