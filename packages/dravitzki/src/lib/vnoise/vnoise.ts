import { Vector } from "@dravitzki/dufus-engine";
import { lerp } from "../lerp/lerp";

function random(x: Vector) {
  const a = x.dot(Vector.create(12.9898, 78.233));
  const y = (Math.sin(a) * 50932.0219023) % 1;
  return y;
}

/**
 * Value noise implementation
 *
 * based on https://thebookofshaders.com/11/
 */
export function vnoise(uv: Vector) {
  const i = uv.floor();
  const f = uv.fract();

  const v0 = random(i);
  const v1 = random(i.plus(Vector.create(1, 0)));
  const v2 = random(i.plus(Vector.create(0, 1)));
  const v3 = random(i.plus(Vector.create(1, 1)));

  const top = lerp(v0, v1, f.x);
  const bottom = lerp(v2, v3, f.x);
  const bilerp = lerp(top, bottom, f.y);

  return bilerp;
}
