import { bundle, Label, Position, tag, Vector } from "@dravitzki/dufus-engine";
import { ShapeStyle, Circle } from "@dravitzki/dufus-engine/parts/p5";

export const targetTag = tag("yarn-input:target");

export function targetPrefab(pos: Vector) {
  const target = bundle([
    ShapeStyle({
      stroke: "#fff",
      strokeWeight: 1,
    }),
    Circle({
      radius: 5,
    }),
    Position({
      position: Vector.create(pos),
    }),
    Label({
      text: "target",
    }),
    targetTag(),
  ]);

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
  ]);

  target.children = [point];

  return target;
}
