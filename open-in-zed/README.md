# open-in-zed

A **Zed** button beside Herdr's tab bar, after Files, Changes and PRs. It opens
the focused pane's checkout in [Zed](https://zed.dev).

The folder is the top of the git checkout the pane is in
(`git rev-parse --show-toplevel`), so a pane in a git worktree opens that
worktree, not the main checkout. That includes Claude Code's worktrees
(`claude --worktree`, `.claude/worktrees/…`): Herdr follows the folder of the
program running in the pane, so the button switches to the worktree as soon
as Claude moves into it. Outside git, the pane's folder opens as it is. Hover
the button to see the path.

Panes on another machine get no button, since `zed` would run on this
computer. If `zed` can't start, Herdr shows an error notification.

It needs Zed's `zed` command on your `PATH` (Zed: **Install CLI**) and `git`.
Each folder's checkout is looked up again after a minute.

## Install

```sh
./open-in-zed/install.sh   # copies the mod into Herdr and runs herdr-app check
```

[main-usage.jq](../main-usage.jq) puts it between the tab bar and repo-link.
To add it to a layout of your own that already has repo-link's `tabs-row`:

```sh
layout=~/.config/herdr-app/layouts/main-usage.json
jq '(.. | objects | select(.id == "tabs-row") | .children) |= [ .[] | select(.id != "open-in-zed")
    | if .id == "tabs" then ((.content.props.flush_right = true),
        {"id":"open-in-zed","type":"block","size":{"px":60},"window_drag":true,"content":{"mod":"open-in-zed","props":{"bare":true}}})
      else . end ]' \
  "$layout" > /tmp/l.json && mv /tmp/l.json "$layout"
```

`bare` fits the tab bar of Herdr 0.1.21's `main`, as in repo-link. `flush_right`
(a [sheet-tabs-prs](../sheet-tabs-prs/) prop) drops the tab bar's right
padding, so the gap from PRs to Zed matches the gaps between Files, Changes and
PRs.

## Uninstall

```sh
layout=~/.config/herdr-app/layouts/main-usage.json
jq '(.. | objects | select(.id == "tabs-row") | .children) |= map(select(.id != "open-in-zed"))
    | (.. | objects | select(.id == "tabs") | .content) |= (del(.props.flush_right) | if .props == {} then del(.props) else . end)' \
  "$layout" > /tmp/l.json && mv /tmp/l.json "$layout"
rm -r ~/.config/herdr-app/mods/open-in-zed
```
