export function maskSeed(seed: string): string {
  if (seed.length <= 8) {
    return "*".repeat(seed.length);
  }
  const start = seed.slice(0, 4);
  const end = seed.slice(-4);
  const masked = "*".repeat(seed.length - 8);
  return `${start}${masked}${end}`;
}
