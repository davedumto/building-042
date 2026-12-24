// The long random secret that identifies one person's answers: 32 random bytes,
// URL-safe. The browser makes one for autosave; edit links carry another. The
// server only ever stores a SHA-256 of either.

export function newKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function isKey(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{43}$/.test(value);
}
