import p5 from 'p5';
import {
  dufus,
  Bounds,
  Position,
  Label,
  tag,
  Vector,
} from "@dravitzki/dufus-engine";
import { inspector } from "@dravitzki/dufus-engine/parts/inspector";
import {
  p5Part,
  ShapeStyle,
  Square,
} from "@dravitzki/dufus-engine/parts/p5";
import { stateTweaker } from "../lib/parts/state-tweaker/stateTweaker";
import { loop } from "../lib/loop/loop";
import { batch } from "../lib/batch/batch";
import { grid } from "../lib/grid/grid";

export default function noise5(parent: HTMLElement) {
  const engine = dufus()
    .event("setup")
    .event<"update", { deltaTime: number }>("update")
    .event("after-update")
    .state('tiling:tile-count', 3) // Number of tiles on an axis
    .build();

  engine.part(p5Part(parent, { size: [500, 500], background: "#000", clearFrame: false }));
  engine.part(inspector());
  engine.part(stateTweaker({
    title: 'Tiling',
    bindings: [{
      key: 'tiling:tile-count', params: {
        min: 0,
        step: 1,
      }
    }]
  }));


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

  const gridIterator = loop(batch(grid(countX, countY), 100));

  engine.system(
    "render-noise",
    engine.trigger.on("update"),
    (world, resources, state) => {
      const p = resources.get<p5>("p5");
      const canvasBounds = resources.get<Bounds>("canvas-bounds");

      const tileCount = state['tiling:tile-count'].value;
      const sizeX = canvasBounds.width / countX;
      const sizeY = canvasBounds.height / countY;

      const nextItems = gridIterator.next().value;
      if (!nextItems) return;

      for (const [x, y] of nextItems) {
        const u = x / countX;
        const v = y / countY;

        const tileU = (u * tileCount) % 1;
        const tileV = (v * tileCount) % 1;
        const tileUV = Vector.create(tileU, tileV);

        const tileX = Math.floor(u * tileCount)
        const tileY = Math.floor(v * tileCount)

        const tilePoint = Vector.create(0.9, 0.5)


        let minDist = 1;

        for (let i = -1; i <= 1; i++) {
          for (let j = -1; j <= 1; j++) {
            const offsetTile = tileUV.plus(Vector.create(i, j));
            const dist = tilePoint.minus(offsetTile).length();

            if (dist < minDist) {
              minDist = dist;
            }
          }
        }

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
            fill: [277, 0, minDist * 100]
          }),
          SingleFrameLifeTime()
        )
      }
    },
  );


  return engine;
}
