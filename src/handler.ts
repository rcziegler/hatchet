/** RCZDevelopments 2026 */

const DEBUG = true;

const movementKeys = new Set(["w", "a", "s", "d"]);

export const activeKeys = new Set<string>();

const debug = (): void => {
  if (!DEBUG) {
    return;
  }

  console.log(activeKeys)
  return;
}

globalThis.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (!movementKeys.has(key)) {
    return;
  }

  event.preventDefault();
  activeKeys.add(key);
  debug();
});

globalThis.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  if (!movementKeys.has(key)) {
    return;
  }

  event.preventDefault();
  activeKeys.delete(key);
  debug()
});

globalThis.addEventListener("blur", () => {
  activeKeys.clear();
});