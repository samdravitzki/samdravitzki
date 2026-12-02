import p5 from "p5";
import {
  dufus,
  Bounds,
  Position,
  Label,
  Vector,
  State,
  tag,
} from "@dravitzki/dufus-engine";
import { inspector } from "@dravitzki/dufus-engine/parts/inspector";
import {
  p5Part,
  ShapeStyle,
  Square,
} from "@dravitzki/dufus-engine/parts/p5";
import { batch } from "../lib/batch/batch";
import { grid } from "../lib/grid/grid";
import { Pane } from "tweakpane";



function* loop<T>(iterable: Iterable<T>) {
  const cache = [];

  for (const item of iterable) {
    cache.push(item);
    yield item;
  }

  while (true) {
    yield* cache;
  }
}

const DEFAULT_PERLIN_FREQUENCY = 0.1;
const DEFAULT_PERLIN_AMPLITUDE = 1;

export default function noise2(parent: HTMLElement) {
  const engine = dufus()
    .event("setup")
    .event<"update", { deltaTime: number }>("update")
    .event("after-update")
    .state("perlin:frequency", DEFAULT_PERLIN_FREQUENCY)
    .state("perlin:amplitude", DEFAULT_PERLIN_AMPLITUDE)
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

  const gridIterator = loop(batch(grid(countX, countY, "diagonal"), 100));

  engine.system(
    "render-noise",
    engine.trigger.on("update"),
    (world, resources, state) => {
      const p = resources.get<p5>("p5");
      const canvasBounds = resources.get<Bounds>("canvas-bounds");

      const frequency = state["perlin:frequency"].value;
      const amplitude = state["perlin:amplitude"].value;
      const sizeX = canvasBounds.width / countX;
      const sizeY = canvasBounds.height / countY;

      const nextItems = gridIterator.next().value;
      if (!nextItems) return;

      for (const [x, y] of nextItems) {
        const noiseSample = p.noise(x * frequency, y * frequency) * amplitude;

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

  engine.system(
    "setup-debug-gui",
    engine.trigger.on("setup"),
    (world, resources, state, emitter) => {
      const p = resources.get<p5>("p5");
      const canvasBounds = resources.get<Bounds>("canvas-bounds");

      const debugGui = p.createDiv();
      debugGui.position(0, canvasBounds.max.y + 24, "absolute");
      debugGui.style("width", canvasBounds.width + "px");

      const pane = new Pane({
        container: debugGui.elt,
        title: "Perlin Noise",
      });

      type BindableState = {
        [K in keyof typeof state]: (typeof state)[K] extends State<infer U>
        ? U
        : never;
      };

      const bindableState = Object.fromEntries(
        Object.entries(state).map(([key, state]) => [key, state.value]),
      ) as BindableState;

      const proxiedBindableState = new Proxy(bindableState, {
        set(
          target,
          prop: keyof BindableState,
          value: BindableState[typeof prop],
        ) {
          state[prop].setValue(value);
          target[prop] = value;
          return true;
        },
      });

      pane
        .addBinding(proxiedBindableState, "perlin:frequency", {
          min: 0.01,
          max: 1,
        })

      pane
        .addBinding(proxiedBindableState, "perlin:amplitude", {
          min: 1,
          max: 25,
          step: 1,
        })

      return () => pane.dispose();
    },
  );

  return engine;
}
