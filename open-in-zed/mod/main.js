// open-in-zed: a "Zed" button beside Herdr's tab bar that opens the focused
// pane's checkout in Zed: the top of its git worktree (see root.js), or the
// folder itself outside git. Panes on another machine get no button.
import { View, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { spaces, panes, focused, window, theme, exec, checking, props, home, notify } from "herdr";
import { loadRoot, tildePath } from "./root.js";

const POLL_MS = 1000;
// A folder's checkout rarely changes: its answer is asked again after this long.
const STALE_MS = 60000;
// Kept folder → root answers; the oldest go first past this.
const MAX_FOLDERS = 200;

// The focused pane's folder and machine: the same way Herdr's changes mod finds them.
function location() {
  const space = spaces().find((s) => s.active), f = focused();
  const pane = f?.pane ? panes().find((p) => p.pane === f.pane) : null;
  const on = f?.pane === null ? (f.terminal?.includes("/") ? f.terminal.split("/")[0] : null) : space?.machine ?? null;
  return { cwd: pane?.cwd || f?.cwd || space?.folder || null, on };
}

// Only this computer's folders: `zed` would open nothing useful elsewhere.
const local = (where) => Boolean(where.cwd) && where.on === null;

export default class OpenInZed extends View {
  init(_props, cx) {
    this.roots = new Map(); // folder → { root, at }
    this.loading = new Set(); // folders being looked up
    if (checking()) return; // `herdr-app check` runs init for real: no git calls there.
    this.tick(cx);
    cx.timer.every(POLL_MS, (cx) => {
      if (window()?.visible !== false) this.tick(cx);
    });
  }

  tick(cx) {
    const where = location();
    if (!local(where)) return;
    const known = this.roots.get(where.cwd);
    if (this.loading.has(where.cwd) || (known && Date.now() - known.at < STALE_MS)) return;
    this.loading.add(where.cwd);
    cx.spawn(async (cx) => {
      const root = await loadRoot(where, exec);
      this.roots.delete(where.cwd);
      this.roots.set(where.cwd, { root, at: Date.now() });
      if (this.roots.size > MAX_FOLDERS) this.roots.delete(this.roots.keys().next().value);
      this.loading.delete(where.cwd);
      if (known?.root !== root) cx.notify();
    });
  }

  open(root, cx) {
    cx.spawn(async () => {
      let problem = null;
      try {
        const out = await exec("zed", [root]);
        if (out.code !== 0) problem = out.stderr.trim() || `zed exited with code ${out.code}`;
      } catch (err) {
        problem = `${err instanceof Error ? err.message : String(err)}. Is the zed command installed?`;
      }
      if (problem) notify({ title: "Couldn't open Zed", body: problem, level: "error" });
    });
  }

  // Herdr re-renders on focus changes, so switching panes switches the folder.
  render() {
    const t = theme();
    // `bare` (a layout prop), as in repo-link: for the sheet tab bar of Herdr
    // 0.1.21's main, no background or line of its own, and the button sits in
    // the row's bottom 35 px, level with Files and Changes, in their size.
    const bare = props()?.bare === true;
    const container = bare
      ? h_flex().size_full().items_end().justify_end()
      : h_flex().size_full().pr(4).items_center().justify_end().bg(t.chrome).border_b(1).border_color(t.border);
    const where = location();
    const root = local(where) ? this.roots.get(where.cwd)?.root : null;
    if (!root) return container;
    const button = h_flex().id("open-in-zed").flex_none().items_center().cursor_pointer()
      .text_color(t.muted).hover((s) => s.bg(t.hover).text_color(t.foreground));
    const sized = bare
      ? button.h(28).px(9).gap(6).rounded(7).text_size(12.5)
      : button.h(26).px(8).gap(5).rounded(6).text_size(12);
    const link = sized
      .tooltip(`Open ${tildePath(root, home())} in Zed`)
      // The tab bar's block drags the window: a press here is a click.
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
      .on_click((_e, cx) => this.open(root, cx))
      .child(svg("mods/open-in-zed/code.svg").size(14))
      .child("Zed");
    return container.child(bare ? h_flex().h(35).flex_none().items_center().child(link) : link);
  }
}
