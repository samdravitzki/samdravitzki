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
import range from '../lib/range/range';
import { Frequency } from 'tone';

export default function noise3(parent: HTMLElement) {
  const engine = dufus()
    .event("setup")
    .event<"update", { deltaTime: number }>("update")
    .event("after-update")
    .state('fbm:lacunarity', 2.0)
    .state('fbm:gain', 0.5)
    .state('fbm:octaves', 5)
    .build();

  engine.part(p5Part(parent, { size: [500, 500], background: "#000", clearFrame: false }));
  engine.part(inspector());
  engine.part(stateTweaker({
    title: 'Fractal brownian motion',
    bindings: [{
      key: 'fbm:lacunarity', params: {
        min: 0,
      }
    }, {
      key: 'fbm:gain', params: {
        min: 0
      }
    }, {
      key: 'fbm:octaves', params: {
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

  const gridIterator = loop(batch(grid(countX, countY, "diagonal"), 100));

  engine.system(
    "render-noise",
    engine.trigger.on("update"),
    (world, resources, state) => {
      const p = resources.get<p5>("p5");
      const canvasBounds = resources.get<Bounds>("canvas-bounds");

      const octaves = state['fbm:octaves'].value; // number of layers
      const lacunarity = state['fbm:lacunarity'].value;  // how much the freq changes between steps
      const gain = state['fbm:gain'].value; // how much the amplitude changes between steps
      const sizeX = canvasBounds.width / countX;
      const sizeY = canvasBounds.height / countY;

      const nextItems = gridIterator.next().value;
      if (!nextItems) return;


      for (const [x, y] of nextItems) {
        // const noiseSample = range(octaves).map((index) => {
        //   const frequency = index * lacunarity;
        //   const amplitude = index * gain;
        //   return [frequency, amplitude]
        // }).reduce((acc, [freq, amp]) => {
        //   return acc + p.noise(x * freq, y * freq) * amp;
        // }, 0);


        let noiseSample = 0;
        let frequency = 0.01;
        let amplitude = 0.5;

        for (let i = 0; i < octaves; i++) {
          noiseSample += p.noise(x * frequency, y * frequency) * amplitude;
          frequency *= lacunarity;
          amplitude *= gain;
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
            fill: [noiseSample * 36 + 100, noiseSample * 50 + 50, noiseSample * 50 + 10]
          }),
          SingleFrameLifeTime()
        )
      }
    },
  );


  return engine;
}
