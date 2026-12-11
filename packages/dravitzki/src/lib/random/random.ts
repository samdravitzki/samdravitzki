
// uint32_t next(void) {
//   uint32_t z = (x += 0x6D2B79F5UL);
//   z = (z ^ (z >> 15)) * (z | 1UL);
//   z ^= z + (z ^ (z >> 7)) * (z | 61UL);
//   return z ^ (z >> 14);
// }

/**
 * JS implementation of mulberry32
 * 
 * Not cryptographically secure
 * 
 * Based on https://github.com/bryc/code/blob/master/jshash/PRNGs.md#mulberry32
 * Original C implementation: https://gist.github.com/tommyettinger/46a874533244883189143505d203312c
 */
function mulberry32(seed?: number) {
    let state = seed ?? 0;

    return () => {
        state |= 0;
        state = state + 0x6D2B79F5 | 0;
        let t = Math.imul(state ^ state >>> 15, 1 | state);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
}


/**
 * Generate a random number between 0 and 1
 * 
 * 
 * @param args seed value. The result will always be the same for the same seed value.
 */
export function random(seed?: number): number {
    const rng = mulberry32(seed ?? Date.now());
    return rng();
}