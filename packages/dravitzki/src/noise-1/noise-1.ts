import {
  dufus,
  World,
  ResourcePool,
  Bounds,
  createBundle,
  Position,
  Label,
  Vector,
} from "@dravitzki/dufus-engine";
import { inspector } from "@dravitzki/dufus-engine/parts/inspector";
import {
  p5Part,
  ShapeStyle,
  Square,
  Typography,
} from "@dravitzki/dufus-engine/parts/p5";


function* grid(sizeX: number, sizeY: number): Generator<[number, number]> {
  for (let i = -sizeX / 2; i < sizeX / 2; i++) {
    for (let j = -sizeY / 2; j < sizeY / 2; j++) {
      yield [i, j];
    }
  }
}

/**
 * Convert iterable into batches of a specified size
 * @param iterable 
 * @param batchSize 
 */
function* batch<T>(iterable: Iterable<T>, batchSize: number) {
  let batch: T[] = [];

  for (const item of iterable) {
    batch.push(item);
    if (batch.length === batchSize) {
      yield batch;
      batch = [];
    }
  }

  if (batch.length > 0) {
    yield batch;

  }
}

export default function noise1(parent?: HTMLElement) {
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

  const gridIterator = batch(grid(countX, countY), gridSize);

  engine.system(
    "render-noise",
    engine.trigger.on("update"),
    (world, resources) => {
      const canvasBounds = resources.get<Bounds>("canvas-bounds");

      const frequency = 0.1;
      const amplitude = 1;
      const sizeX = canvasBounds.width / countX;
      const sizeY = canvasBounds.height / countY;

      const nextItems = gridIterator.next().value;
      if (!nextItems) return;

      for (const [x, y] of nextItems) {
        world.spit(
          Position({
            position: Vector.create(
              x * sizeX + sizeX / 2 + canvasBounds.width / 2,
              y * sizeY + sizeY / 2 + canvasBounds.height / 2,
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
            fill: [Math.random() * 36 + 100, Math.random() * 50 + 50, Math.random() * 50 + 10]
          })
        )
      }

    },
  );

  return engine;
}
