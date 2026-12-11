// Run: node --test open-in-zed/mod/
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadRoot, tildePath } from "./root.js";

// A fake of Herdr's exec that records its calls and answers with `answer`.
function fakeExec(answer) {
  const calls = [];
  const exec = async (command, args, options) => {
    calls.push([command, args, options]);
    if (answer instanceof Error) throw answer;
    return answer;
  };
  return { exec, calls };
}

test("loadRoot: a folder inside a worktree opens the worktree's top", async () => {
  const { exec, calls } = fakeExec({ code: 0, stdout: "/w/wt\n", stderr: "" });
  assert.equal(await loadRoot({ cwd: "/w/wt/src", on: null }, exec), "/w/wt");
  assert.deepEqual(calls, [["git", ["rev-parse", "--show-toplevel"], { cwd: "/w/wt/src", on: null, timeout: 10000 }]]);
});

test("loadRoot: a folder outside git opens as it is", async () => {
  const { exec } = fakeExec({ code: 128, stdout: "", stderr: "fatal: not a git repository" });
  assert.equal(await loadRoot({ cwd: "/tmp/x", on: null }, exec), "/tmp/x");
});

test("loadRoot: git missing or the folder gone falls back to the folder", async () => {
  const { exec } = fakeExec(new Error("spawn git ENOENT"));
  assert.equal(await loadRoot({ cwd: "/tmp/x", on: null }, exec), "/tmp/x");
});

test("loadRoot: an empty answer falls back to the folder", async () => {
  const { exec } = fakeExec({ code: 0, stdout: "\n", stderr: "" });
  assert.equal(await loadRoot({ cwd: "/tmp/x", on: null }, exec), "/tmp/x");
});

test("tildePath: home shown as ~, other paths untouched", () => {
  assert.equal(tildePath("/Users/a/p", "/Users/a"), "~/p");
  assert.equal(tildePath("/Users/a", "/Users/a"), "~");
  assert.equal(tildePath("/Users/ab/p", "/Users/a"), "/Users/ab/p");
});
