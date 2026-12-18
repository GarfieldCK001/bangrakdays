export function assetUrl(path) {
  return globalThis.BANG_RAK_ASSETS?.[path] ?? './assets/' + path;
}
