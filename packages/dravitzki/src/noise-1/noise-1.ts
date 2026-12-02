import {
  dufus,
  World,
  ResourcePool,
  Bounds,
  createBundle,
  Position,
  Label,
  Vector,
  tag,
} from "@dravitzki/dufus-engine";
import { inspector } from "@dravitzki/dufus-engine/parts/inspector";
import {
  p5Part,
  ShapeStyle,
  Square,
  Typography,
} from "@dravitzki/dufus-engine/parts/p5";
import { batch } from "../lib/batch/batch";
import { grid } from "../lib/grid/grid";




export default function noise1(parent: HTMLElement) {
  const engine = dufus()
    .event("setup")
    .event<"update", { deltaTime: number }>("update")
    .event("after-update")
    .build();

  engine.part(p5Part(parent, { size: [500, 500], background: "#000", clearFrame: false }));
  engine.part(inspector());

  const SingleFrameLifeTime = tag('single-frame-lifetime');
  engine.system(
    'clear-expired-entities',
    engine.trigger.on("update"),
    (world) => {

      for (const [entityId] of world.query(['entity-id', SingleFrameLifeTime])) {
        world.removeEntity(entityId);
      }
    },
  );


  const gridSize = 100;
  const countX = gridSize;
  const countY = gridSize;

  const gridIterator = batch(grid(countX, countY), gridSize);

  engine.system(
    "render-noise",
    engine.trigger.on("update"),
    (world, resources) => {
      const canvasBounds = resources.get<Bounds>("canvas-bounds");

      const sizeX = canvasBounds.width / countX;
      const sizeY = canvasBounds.height / countY;

      const nextItems = gridIterator.next().value;
      if (!nextItems) return;

      for (const [x, y] of nextItems) {
        const noiseSample = Math.random();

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
            fill: [noiseSample * 36 + 100, noiseSample * 50 + 50, noiseSample * 50 + 10]
          }),
          SingleFrameLifeTime()
        )
      }

    },
  );

  return engine;
}
