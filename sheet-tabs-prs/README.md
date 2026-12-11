# sheet-tabs-prs

Herdr's tab bar for its sheet layout (`sheet-tabs`, the tab bar of `main` since
Herdr 0.1.21) with a third side-panel button, **PRs**, after Files and Changes.
It opens the [pull-requests](../pull-requests/) panel, and like the other two
it toggles and is remembered per space. When the tab row gets narrow, the
button shrinks to its icon along with Files and Changes.

<img src="../docs/screenshots/sheet-tab-bar.png" width="320" alt="Right end of the tab bar: Files, Changes, PRs, and repo-link's GitLab button">

It's a copy of the mod Herdr ships (version 0.1.21), made with
`herdr-app do mod.clone`, so it doesn't receive Herdr's later changes to the
original. Herdr is licensed under the Apache License 2.0; a copy is in
[LICENSE](LICENSE). The copy keeps its own memory of which panel each space
had open, so after switching to it every space starts once with the side
panel closed.

A `flush_right: true` prop in the layout drops the tab bar's right padding,
for a block placed just right of it: [open-in-zed](../open-in-zed/) uses it so
its button sits as close to PRs as PRs to Changes.

For a layout cloned from `main` before Herdr 0.1.21, which uses the older
`tabs` mod, see [tabs-prs](../tabs-prs/).

## Install

Install [pull-requests](../pull-requests/) first (the button opens its block), then:

```sh
./sheet-tabs-prs/install.sh   # copies the mod into Herdr and runs herdr-app check

# Point your layout's tab bar at it (here main-usage, a clone of main: see ../claude-usage)
jq '(.. | objects | select(.id == "tabs") | .content.mod) = "sheet-tabs-prs"' \
  ~/.config/herdr-app/layouts/main-usage.json > /tmp/l.json && mv /tmp/l.json ~/.config/herdr-app/layouts/main-usage.json
```

## Uninstall

```sh
jq '(.. | objects | select(.id == "tabs") | .content.mod) = "sheet-tabs"' \
  ~/.config/herdr-app/layouts/main-usage.json > /tmp/l.json && mv /tmp/l.json ~/.config/herdr-app/layouts/main-usage.json
rm -r ~/.config/herdr-app/mods/sheet-tabs-prs
```
