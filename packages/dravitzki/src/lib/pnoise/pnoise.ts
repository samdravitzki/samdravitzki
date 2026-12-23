import { Vector } from "@dravitzki/dufus-engine";
import { lerp } from "../lerp/lerp";

function randomGradient(uv: Vector) {
  const a = uv.dot(Vector.create(127.1, 311.7));
  const b = uv.dot(Vector.create(269.5, 183.3));

  const rng = Vector.create(
    Math.sin(a) * 43758.5453123,
    Math.sin(b) * 43758.5453123,
  ).fract();

  return rng.scale(2).minus(Vector.create(1, 1));
}

/**
 * 2D perlin noise implementation
 *
 * based on Gradient Noise by Inigo Quilez - iq/2013
 * https://www.shadertoy.com/view/XdXGW8
 */
export function pnoise(uv: Vector) {
  const i = uv.floor();
  const f = uv.fract();

  // cubic hermite lerp
  const u = f.times(f).times(Vector.create(3, 3).minus(f.scale(2)));

  const v0 = Vector.create(0, 0);
  const v1 = Vector.create(1, 0);
  const v2 = Vector.create(0, 1);
  const v3 = Vector.create(1, 1);

  const g0 = randomGradient(i.plus(v0)).dot(f.minus(v0));
  const g1 = randomGradient(i.plus(v1)).dot(f.minus(v1));
  const g2 = randomGradient(i.plus(v2)).dot(f.minus(v2));
  const g3 = randomGradient(i.plus(v3)).dot(f.minus(v3));

  const top = lerp(g0, g1, u.x);
  const bottom = lerp(g2, g3, u.x);
  const bilerp = lerp(top, bottom, u.y);

  return bilerp;
}
