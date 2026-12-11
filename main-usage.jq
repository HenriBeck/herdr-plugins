# Builds the main-usage layout from Herdr's own main layout (0.1.21 and later):
# the usage and context cards above the sidebar footer, a PRs button in the tab
# bar and a PRs panel beside Files and Changes, and open-in-zed and repo-link
# beside the tab bar.
# Every node and option of main is kept, so re-running this after a Herdr update
# brings Herdr's changes to main into main-usage. See README.md, step 3.
# Fail instead of quietly leaving a block out if Herdr renames a node this hooks onto.
def need($id): if [.. | objects | select(.id == $id)] | length == 1 then .
  else error("main.json has no single node \"\($id)\": update main-usage.jq for this Herdr version") end;

need("sidebar") | need("sidebar-footer") | need("work") | need("tabs") | need("panel-body")
| .cloned_from = {"name": "main", "version": $version}
| (.. | objects | select(.id == "sidebar") | .children) |= [ .[] | if .id == "sidebar-footer"
    then ({"id": "claude-usage", "type": "block", "size": {"px": 132}, "content": {"mod": "claude-usage"}},
          {"id": "claude-context", "type": "block", "size": {"px": 72}, "content": {"mod": "claude-context", "props": {"card": true}}},
          .)
    else . end ]
| (.. | objects | select(.id == "panel-body") | .children) |= (map(select(.id != "pull-requests"))
    + [{"id": "pull-requests", "type": "block", "content": {"mod": "pull-requests", "props": {"bare": true}}}])
| (.. | objects | select(.id == "work") | .children) |= [ .[] | if .id == "tabs"
    then {"id": "tabs-row", "type": "row", "size": .size, "children": [
      (.size = {"weight": 1} | .content.mod = "sheet-tabs-prs" | .content.props.flush_right = true),
      {"id": "open-in-zed", "type": "block", "size": {"px": 60}, "window_drag": true,
       "content": {"mod": "open-in-zed", "props": {"bare": true}}},
      {"id": "repo-link", "type": "block", "size": {"px": 92}, "window_drag": true,
       "content": {"mod": "repo-link", "props": {"bare": true}}}]}
    else . end ]
