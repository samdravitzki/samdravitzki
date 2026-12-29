import { tag, Vector, bundle, Position } from "@dravitzki/dufus-engine";
import { ShapeStyle, Circle } from "@dravitzki/dufus-engine/parts/p5";

export const sourceTag = tag("yarn-input:source");

export function sourcePrefab(pos: Vector) {
  const point = bundle([
    ShapeStyle({
      fill: "#fff",
    }),
    Circle({
      radius: 2,
    }),
    Position({
      position: Vector.create(0, 0),
    }),
    sourceTag(),
  ]);

  return point;
}
