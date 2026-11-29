export const GHOST_LINES = [
  'Hehe, I hid your pen under the kursi.',
  'Sst... the rice field is whispering your name.',
  'Aduh, I only borrowed a little time. Promise.',
  'The teh is cold, but I stay warm. Nanti, nanti.',
  'I follow the lantern light, sayang.',
  'Pelan-pelan, I am not scary. Mostly.',
  'The old banyan says: one small step first.',
  'Ayo, I will hold the candle while you start.',
  'Boo? ...Sorry, habit. Selamat pagi!',
  'I counted the fireflies. No rush, ya.',
  'Tok tok. Only the wind, kok. Or me.',
  'This task misses you. So do I, a little.',
] as const

/** FNV-1a 32-bit hash. Stable across runs, no randomness. */
function hash(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h
}

export function ghostLine(taskId: string): string {
  return GHOST_LINES[hash(taskId) % GHOST_LINES.length]
}
