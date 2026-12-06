/** Development-only deprecation notice, shown once per `key` (docs/contract.md, section 3). */
declare const process: { env?: { NODE_ENV?: string } } | undefined;

const seen = new Set<string>();

export function warnOnce(key: string, message: string): void {
  const prod = typeof process !== "undefined" && process.env?.NODE_ENV === "production";
  if (prod || seen.has(key)) return;
  seen.add(key);
  if (typeof console !== "undefined") console.warn(`[blackchalk] ${message}`);
}
