export type BeforeQuitHook = () => void | Promise<unknown>;

const hooks = new Set<BeforeQuitHook>();

/** Register work that must finish before the desktop application exits. */
export function beforeQuit(hook: BeforeQuitHook): () => void {
  hooks.add(hook);
  return () => hooks.delete(hook);
}

/**
 * Flush registered reader work plus app-level persistence in parallel.
 * The bounded wait matches the desktop tray's quit handshake: the app must not
 * be held open indefinitely by a stalled network request.
 */
export async function flushBeforeQuit(
  additionalHooks: readonly BeforeQuitHook[] = [],
  timeoutMs = 2_000,
): Promise<void> {
  const work = [...hooks, ...additionalHooks];
  if (work.length === 0) return;

  let timeout: ReturnType<typeof setTimeout> | null = null;
  const pending = Promise.allSettled(
    work.map((hook) => Promise.resolve().then(() => hook())),
  ).then(() => undefined);
  const budget = new Promise<void>((resolve) => {
    timeout = setTimeout(resolve, Math.max(0, timeoutMs));
  });

  try {
    await Promise.race([pending, budget]);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}
