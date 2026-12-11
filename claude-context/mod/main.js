// claude-context: shows the Claude Code session in the focused pane: model and
// effort, how full its context window is, and its estimated cost. Reads the
// file the herdr-claude-context Claude Code plugin writes per Herdr terminal.
// By default it's one line for the right end of a bottom bar; with the layout
// prop `card` it's a sidebar card like claude-usage's, a percentage on the rail.
import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { readTextFile, home, theme, window, focused, agents, layout, props } from "herdr";
import { parseContext, formatTokens, formatCost, formatModel, formatTip } from "./context.js";

// The file is tiny and only read for the focused terminal, so a short poll is cheap.
const POLL_MS = 1000;

function find(node, id) {
  if (node?.id === id) return node;
  for (const child of node?.children ?? []) {
    const found = find(child, id);
    if (found) return found;
  }
  return null;
}

// Same rule as workspace-chrome and claude-usage: the rail goes by the sidebar's width.
const narrow = () => (find(layout(), "sidebar")?.size?.px ?? Infinity) < 160;

// The focused terminal on this computer, or null. Remote ids ("machine/t3")
// have their file on that machine, which this mod doesn't read.
function focusedTerminal() {
  const id = focused()?.terminal;
  return id && !id.includes("/") ? id : null;
}

export default class ClaudeContext extends View {
  init(_props, cx) {
    this.texts = {}; // terminal id → file text (null: no file)
    this.load(cx);
    cx.timer.every(POLL_MS, (cx) => {
      if (window()?.visible !== false) this.load(cx);
    });
  }

  load(cx) {
    const id = focusedTerminal();
    if (!id) return;
    cx.spawn(async (cx) => {
      const text = await readTextFile(`${home()}/.cache/herdr-claude-context/${id}.json`).catch(() => null);
      if (this.texts[id] !== text) {
        this.texts[id] = text;
        cx.notify();
      }
    });
  }

  color(level, t) {
    return { ok: t.accent, low: t.blocked, critical: t.ansi1 }[level];
  }

  // The focused session's figures, or {state: "none"}. Only a live agent: a
  // file left behind by a Claude Code that has since exited shows nothing.
  current() {
    const id = focusedTerminal();
    return id && agents().some((a) => a.address === id) ? parseContext(this.texts[id]) : { state: "none" };
  }

  // Herdr re-renders on focus changes, so switching panes switches the figures.
  render() {
    const t = theme();
    const c = this.current();
    if (props()?.card === true) return narrow() ? this.rail(c, t) : this.card(c, t);
    return this.bar(c, t);
  }

  // One line, right-aligned: model, effort, a short bar, percent, tokens, cost.
  bar(c, t) {
    const root = h_flex().id("claude-context").size_full().px(14).gap(14).items_center().justify_end()
      .bg(t.chrome).border_t(1).border_color(t.border).text_size(11.8).text_color(t.muted);
    if (c.state !== "ok") return root;

    const fill = this.color(c.level, t);
    return root.tooltip(formatTip(c))
      .when(Boolean(c.model), (el) => el.child(h_flex().min_w(0).gap(6).items_center()
        .child(div().min_w(0).truncate().child(formatModel(c.model)))
        .when(Boolean(c.effort), (el) => el.child(div().flex_none().text_color(t.dim).child(c.effort)))))
      .child(h_flex().flex_none().gap(6).items_center()
        .child(div().w(48).h(5).rounded(3).bg(t.hover)
          .child(div().h_full().rounded(3).w(`${c.percent}%`).bg(fill)))
        .child(div().text_color(c.level === "ok" ? t.muted : fill).child(`${c.percent}%`))
        .child(div().text_color(t.dim).child(`${formatTokens(c.tokens)} / ${formatTokens(c.window)}`)))
      .when(c.costUsd !== null, (el) => el.child(div().flex_none().text_color(t.dim).child(formatCost(c.costUsd))));
  }

  // Shaped like a claude-usage row: model and "% used", the bar, then tokens
  // and cost. The empty state keeps one line so the card never looks broken.
  card(c, t) {
    const root = v_flex().id("claude-context").size_full().justify_center().px(16).py(10).text_size(12)
      .bg(t.chrome).border_t(1).border_color(t.border);
    if (c.state !== "ok") return root.child(div().text_color(t.dim).child("No Claude Code in this pane"));

    const fill = this.color(c.level, t);
    return root.tooltip(formatTip(c)).child(v_flex().gap(4)
      .child(h_flex().justify_between().items_center().gap(8)
        .child(h_flex().min_w(0).gap(6).items_center()
          .child(div().min_w(0).truncate().text_color(t.foreground).child(formatModel(c.model) || "Claude Code"))
          .when(Boolean(c.effort), (el) => el.child(div().flex_none().text_color(t.dim).child(c.effort))))
        .child(div().flex_none().text_color(c.level === "ok" ? t.muted : fill).child(`${c.percent}% used`)))
      .child(div().w_full().h(6).rounded(3).bg(t.hover)
        .child(div().h_full().rounded(3).w(`${c.percent}%`).bg(fill)))
      .child(h_flex().justify_between().gap(8).text_size(11).text_color(t.dim)
        .child(div().truncate().child(`${formatTokens(c.tokens)} / ${formatTokens(c.window)} tokens`))
        .when(c.costUsd !== null, (el) => el.child(div().flex_none().child(formatCost(c.costUsd))))));
  }

  // The collapsed sidebar: the context percentage, with everything else on hover.
  rail(c, t) {
    const root = v_flex().id("claude-context-rail").size_full().items_center().justify_center().text_size(11)
      .bg(t.chrome).border_t(1).border_color(t.border);
    if (c.state !== "ok") return root.tooltip("No Claude Code in this pane").child(div().text_color(t.dim).child("—"));
    return root.tooltip(formatTip(c)).child(div().text_color(this.color(c.level, t)).child(`${c.percent}%`));
  }
}
