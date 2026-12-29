import { tag, Vector, bundle, Position, Label } from "@dravitzki/dufus-engine";
import { ShapeStyle, Polygon } from "@dravitzki/dufus-engine/parts/p5";
import range from "../../../../lib/range/range";

export const edgeTag = tag("yarn-input:edge");

// Generate a series of verts between two points with sine transformation applied
export function sineVerts(
  verts: number,
  start: Vector,
  end: Vector,
  amplitude: number,
  frequency: number,
) {
  const vertices = range(verts + 1).map((index) => {
    const t = index / verts;

    const vert = Vector.lerp(start, end, t);

    if (index < verts + 1) {
      let normal = start
        .minus(end)
        .normal()
        .normalised()
        .scale(Math.sin(t * frequency) * amplitude);

      return vert.minus(normal);
    }

    return vert;
  });
  return vertices;
}

export const STRING_VERT_COUNT = 150;

export function yarnPrefab() {
  const line = bundle([
    ShapeStyle({
      strokeWeight: 1,
      stroke: "#fff",
    }),
    Polygon({
      vertices: sineVerts(
        STRING_VERT_COUNT,
        Vector.create(0),
        Vector.create(0),
        0,
        0,
      ),
      closed: false,
    }),
    Position({ position: Vector.create(0) }),
    Label({
      text: "edge",
    }),
    edgeTag(),
  ]);

  return line;
}
