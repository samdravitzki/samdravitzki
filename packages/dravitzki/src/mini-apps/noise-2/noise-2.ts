import p5 from "p5";
import {
  dufus,
  Bounds,
  Position,
  Label,
  Vector,
  tag,
} from "@dravitzki/dufus-engine";
import { inspector } from "@dravitzki/dufus-engine/parts/inspector";
import { p5Part, ShapeStyle, Square } from "@dravitzki/dufus-engine/parts/p5";
import { batch } from "../../lib/batch/batch";
import { grid } from "../../lib/grid/grid";
import { loop } from "../../lib/loop/loop";
import { stateTweaker } from "../../lib/parts/state-tweaker/stateTweaker";
import { pnoise } from "../../lib/pnoise/pnoise";

const DEFAULT_PERLIN_FREQUENCY = 10;
const DEFAULT_PERLIN_AMPLITUDE = 1;

export default function noise2(parent: HTMLElement) {
  const engine = dufus()
    .event("setup")
    .event<"update", { deltaTime: number }>("update")
    .event("after-update")
    .state("perlin:frequency", DEFAULT_PERLIN_FREQUENCY)
    .state("perlin:amplitude", DEFAULT_PERLIN_AMPLITUDE)
    .state("perlin:x-offset", 0)
    .state("perlin:y-offset", 0)
    .build();

  engine.part(
    p5Part(parent, { size: [500, 500], background: "#000", clearFrame: false }),
  );
  engine.part(inspector());
  engine.part(
    stateTweaker({
      title: "Perlin Noise",
      bindings: [
        {
          key: "perlin:frequency",
          params: {
            min: 0.01,
            max: 30,
          },
        },
        {
          key: "perlin:amplitude",
          params: {
            min: 1,
            max: 25,
          },
        },
        {
          key: "perlin:x-offset",
        },
        {
          key: "perlin:y-offset",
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
      const p = resources.get<p5>("p5");
      const canvasBounds = resources.get<Bounds>("canvas-bounds");

      const frequency = state["perlin:frequency"].value;
      const amplitude = state["perlin:amplitude"].value;
      const xOffset = state["perlin:x-offset"].value;
      const yOffset = state["perlin:y-offset"].value;
      const sizeX = canvasBounds.width / countX;
      const sizeY = canvasBounds.height / countY;

      const nextItems = gridIterator.next().value;
      if (!nextItems) return;

      for (const [x, y] of nextItems) {
        const uv = Vector.create(x / countX, y / countY);

        const offset = Vector.create(xOffset, yOffset);

        let noiseSample = pnoise(uv.scale(frequency).plus(offset));
        if (noiseSample <= -1) {
          console.log(noiseSample);
        }

        // switch from -1 to 1 -> 0 to 1
        noiseSample = (noiseSample + 1) * 0.5;
        // if (noiseSample <= 0.01) {
        //   console.log(noiseSample);
        // }

        // apply amplitude
        noiseSample *= amplitude;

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
            fill: [
              noiseSample * 36 + 100,
              noiseSample * 50 + 50,
              noiseSample * 50 + 10,
            ],
          }),
          SingleFrameLifeTime(),
        );
      }
    },
  );

  return engine;
}
