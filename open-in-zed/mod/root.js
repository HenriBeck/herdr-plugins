// Pure logic for the open-in-zed mod: no imports, so `node --test` can load it.

const TIMEOUT_MS = 10000;

/** The top of the checkout the folder is in (a worktree's own top, not the
 *  main checkout's), or the folder itself outside git. `exec` is Herdr's
 *  (passed in for tests). Never rejects. */
export async function loadRoot(where, exec) {
  try {
    const out = await exec("git", ["rev-parse", "--show-toplevel"], { cwd: where.cwd, on: where.on ?? null, timeout: TIMEOUT_MS });
    const top = out.code === 0 ? out.stdout.trim() : "";
    return top || where.cwd;
  } catch {
    return where.cwd; // git isn't installed, or the folder is gone
  }
}

/** The path with the home folder shown as ~. */
export function tildePath(path, home) {
  if (path === home) return "~";
  return path.startsWith(`${home}/`) ? `~${path.slice(home.length)}` : path;
}
