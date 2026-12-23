/**
 * Linear interpolation
 *
 * Calculate the number that is a given percentage
 * between two other numbers.
 *
 * Example:
 * - when from = 10, to = 20, and t = 0.5
 * - results in 15
 *
 * @param from start point
 * @param to end point
 * @param t the percentage between numbers (value between 0 and 1)
 * @returns
 */
export function lerp(from: number, to: number, t: number) {
  return from + (to - from) * t;
}
