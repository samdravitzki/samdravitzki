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
import { pnoise } from "../../lib/pnoise/pnoise";

/**
 * Two dimentional fractal brownian motion
 * @param x
 * @param y
 */
function fbm2D(
  uv: Vector,
  options: {
    octaves?: number; // number of layers
    lacunarity?: number; // how much the freq changes between steps (where 2 is default as doubling the frequency will increment 1 octave)
    gain?: number; // how much the amplitude changes between steps
    baseFrequency?: number; // frequency of the first octave
    baseAmplitude?: number; // amplitude of the first octave
  },
) {
  const octaves = options.octaves ?? 5;
  const lacunarity = options.lacunarity ?? 2;
  const gain = options.gain ?? 0.5;
  const baseFrequency = options.baseFrequency ?? 0.01;
  const baseAmplitude = options.baseAmplitude ?? 0.5;

  let result = 0;
  let frequency = baseFrequency;
  let amplitude = baseAmplitude;

  for (let i = 0; i < octaves; i++) {
    result += pnoise(uv.scale(frequency)) * amplitude;
    frequency *= lacunarity;
    amplitude *= gain;
  }

  return result;
}

export default function noise3(parent: HTMLElement) {
  const engine = dufus()
    .event("setup")
    .event<"update", { deltaTime: number }>("update")
    .event("after-update")
    .state("fbm:lacunarity", 2)
    .state("fbm:gain", 0.7)
    .state("fbm:octaves", 5)
    .state("fbm:base-frequency", 3)
    .state("fbm:base-amplitude", 0.3)
    .build();

  engine.part(
    p5Part(parent, { size: [500, 500], background: "#000", clearFrame: false }),
  );
  engine.part(inspector());
  engine.part(
    stateTweaker({
      title: "Fractal brownian motion",
      bindings: [
        {
          key: "fbm:lacunarity",
          params: {
            min: 0,
          },
        },
        {
          key: "fbm:gain",
          params: {
            min: 0,
          },
        },
        {
          key: "fbm:octaves",
          params: {
            step: 1,
          },
        },
        {
          key: "fbm:base-frequency",
          params: {
            min: 0,
          },
        },
        {
          key: "fbm:base-amplitude",
          params: {
            min: 0,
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
      const p = resources.get<p5>("p5");
      const canvasBounds = resources.get<Bounds>("canvas-bounds");

      const octaves = state["fbm:octaves"].value;
      const lacunarity = state["fbm:lacunarity"].value;
      const gain = state["fbm:gain"].value;
      const baseAmp = state["fbm:base-amplitude"].value;
      const baseFreq = state["fbm:base-frequency"].value;
      const sizeX = canvasBounds.width / countX;
      const sizeY = canvasBounds.height / countY;

      const nextItems = gridIterator.next().value;
      if (!nextItems) return;

      for (const [x, y] of nextItems) {
        const uv = Vector.create(x / countX, y / countY);
        let noiseSample = fbm2D(uv, {
          octaves,
          lacunarity,
          gain,
          baseAmplitude: baseAmp,
          baseFrequency: baseFreq,
        });

        noiseSample = (noiseSample + 1) * 0.5;
        // noiseSample *= amplitude;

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
              noiseSample * 360 + 100,
              noiseSample * 50 + 50,
              noiseSample * 100,
            ],
          }),
          SingleFrameLifeTime(),
        );
      }
    },
  );

  return engine;
}
