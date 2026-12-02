import p5 from "p5";
import {
  dufus,
  Bounds,
  Position,
  Label,
  Vector,
} from "@dravitzki/dufus-engine";
import { inspector } from "@dravitzki/dufus-engine/parts/inspector";
import {
  p5Part,
  ShapeStyle,
  Square,
} from "@dravitzki/dufus-engine/parts/p5";
import { batch } from "../lib/batch/batch";
import { grid } from "../lib/grid/grid";


export default function noise2(parent?: HTMLElement) {
  const engine = dufus()
    .event("setup")
    .event<"update", { deltaTime: number }>("update")
    .event("after-update")
    .build();

  engine.part(p5Part([500, 500], parent, "#000"));
  engine.part(inspector());

  const gridSize = 50;
  const countX = gridSize;
  const countY = gridSize;

  const gridIterator = batch(grid(countX, countY), 50);

  engine.system(
    "render-noise",
    engine.trigger.on("update"),
    (world, resources) => {
      const p = resources.get<p5>("p5");
      const canvasBounds = resources.get<Bounds>("canvas-bounds");

      const frequency = 0.1;
      const amplitude = 1;
      const sizeX = canvasBounds.width / countX;
      const sizeY = canvasBounds.height / countY;

      const nextItems = gridIterator.next().value;
      if (!nextItems) return;

      for (const [x, y] of nextItems) {
        const noise = p.noise(x * frequency, y * frequency) * amplitude;

        world.spit(
          Position({
            position: Vector.create(
              x * sizeX + (sizeX / 2),
              y * sizeY + (sizeY / 2),
            )
          }),
          Square({
            width: sizeX,
            height: sizeY
          }),
          Label({
            text: "sample"
          }),
          ShapeStyle({
            fill: [noise * 36 + 100, noise * 50 + 50, noise * 50 + 10]
          })
        )
      }

    },
  );

  return engine;
}
