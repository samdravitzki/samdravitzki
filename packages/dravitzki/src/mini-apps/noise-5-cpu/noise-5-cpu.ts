import p5 from "p5";
import {
  dufus,
  Bounds,
  Position,
  Label,
  tag,
  Vector,
} from "@dravitzki/dufus-engine";
import { inspector } from "@dravitzki/dufus-engine/parts/inspector";
import { p5Part, ShapeStyle, Square } from "@dravitzki/dufus-engine/parts/p5";
import { stateTweaker } from "../../lib/parts/state-tweaker/stateTweaker";
import { loop } from "../../lib/loop/loop";
import { batch } from "../../lib/batch/batch";
import { grid } from "../../lib/grid/grid";
import { random } from "../../lib/random/random";

/**
 * Generate a random vector
 *
 * @param seed A vector. Where the same input vector will result in the same random output vector
 * @returns random vector with x and y between 0 and 1
 */
function randomVector(
  seed: Vector = Vector.create(Date.now(), Date.now() / 2),
) {
  const hashA = 79 * seed.x + 31 * seed.y;
  const hashB = 97 * seed.x + 17 * seed.y;
  return Vector.create(random(hashA), random(hashB));
}

function worley(
  u: number,
  v: number,
  options: {
    tileCount?: number;
  },
): number {
  const tileCount = options.tileCount ?? 3;
  const tileUV = Vector.create(u * tileCount, v * tileCount).fract();

  const tileX = Math.floor(u * tileCount);
  const tileY = Math.floor(v * tileCount);
  const tile = Vector.create(tileX, tileY);

  let result = 1;

  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      const neighbour = Vector.create(i, j);
      const point = randomVector(neighbour.plus(tile));

      const dist = neighbour.plus(point).minus(tileUV).length();

      if (dist < result) {
        result = dist;
      }
    }
  }

  return result;
}

export default function noise5Cpu(parent: HTMLElement) {
  const engine = dufus()
    .event("setup")
    .event<"update", { deltaTime: number }>("update")
    .event("after-update")
    .state("worley:tile-count", 3) // Number of tiles on an axis
    .build();

  engine.part(
    p5Part(parent, { size: [500, 500], background: "#000", clearFrame: false }),
  );
  engine.part(inspector());
  engine.part(
    stateTweaker({
      title: "Worley noise",
      bindings: [
        {
          key: "worley:tile-count",
          params: {
            min: 0,
            step: 1,
          },
        },
      ],
    }),
  );

  const SingleFrameLifeTime = tag("single-frame-lifetime");
  engine.system(
    "clear-expired-entities",
    engine.trigger.on("update"),
    (world) => {
      for (const [entityId] of world.query([
        "entity-id",
        SingleFrameLifeTime,
      ])) {
        world.removeEntity(entityId);
      }
    },
  );

  const gridSize = 100;
  const countX = gridSize;
  const countY = gridSize;

  const gridIterator = loop(batch(grid(countX, countY), 100));

  engine.system(
    "render-noise",
    engine.trigger.on("update"),
    (world, resources, state) => {
      const canvasBounds = resources.get<Bounds>("canvas-bounds");

      const tileCount = state["worley:tile-count"].value;
      const sizeX = canvasBounds.width / countX;
      const sizeY = canvasBounds.height / countY;

      const nextItems = gridIterator.next().value;
      if (!nextItems) return;

      for (const [x, y] of nextItems) {
        const u = x / countX;
        const v = y / countY;
        let minDist = worley(u, v, { tileCount });

        world.spit(
          Position({
            position: Vector.create(
              x * sizeX + sizeX / 2,
              y * sizeY + sizeY / 2,
            ),
          }),
          Square({
            width: sizeX,
            height: sizeY,
          }),
          Label({
            text: "sample",
          }),
          ShapeStyle({
            fill: [277, 0, minDist * 100],
          }),
          SingleFrameLifeTime(),
        );
      }
    },
  );

  return engine;
}
