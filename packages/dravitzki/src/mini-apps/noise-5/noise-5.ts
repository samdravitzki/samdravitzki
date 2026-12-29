import p5 from "p5";
import { dufus, Bounds, Vector } from "@dravitzki/dufus-engine";
import { inspector } from "@dravitzki/dufus-engine/parts/inspector";
import { p5Part } from "@dravitzki/dufus-engine/parts/p5";
import { stateTweaker } from "../../lib/parts/state-tweaker/stateTweaker";
import vert from "./shader/shader.vert?raw";
import frag from "./shader/shader.frag?raw";
import {
  yarnInputPart,
  YarnInputPayload,
} from "../click-n-drag-input/yarn-input/yarn-input";
import { animation } from "@dravitzki/dufus-engine/parts/animation";

export default function noise5(parent: HTMLElement) {
  const engine = dufus()
    .event("setup")
    .event<"update", { deltaTime: number }>("update")
    .event("after-update")
    .event<"yarn-input:active", YarnInputPayload>("yarn-input:active")
    .event<"yarn-input:released", YarnInputPayload>("yarn-input:released")
    .event("yarn-input:complete")
    .state("worley:tile-count", 3)
    .state("worley:resolution", 100)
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
            min: 1,
            step: 1,
          },
        },
        {
          key: "worley:resolution",
          params: {
            min: 1,
            max: 500,
            step: 1,
          },
        },
      ],
    }),
  );

  engine.part(animation());
  engine.part(yarnInputPart());

  engine.system(
    "yarn-input",
    engine.trigger.on("yarn-input:active"),
    (world, resources, state, emitter, payload) => {
      // console.log(payload.distance);
      const dist = Math.floor(payload.distance * 0.1);
      // also: would be cool to experiment with angle relative to starting angle rather than the x-axis.
      //       as this would allow two sliders to be manipulated idependently with one input

      // might be worth making this incrementing behaviour (where on release
      // the base is added) just straight part of the input for distance and angle.
      state["worley:tile-count"].setValue(Math.max(3, dist + 3));
    },
  );

  engine.system(
    "update-base",
    engine.trigger.on("yarn-input:complete"),
    (world, resources, state, emitter, payload) => {
      // idea: would be cool to experiment with angle relative to starting angle rather than the x-axis.
      //       as this would allow two sliders to be manipulated idependently with one input

      // other notes from interacting:
      // - instead of reseting on release completion, animate it back in sync with the release of the yarn
      // - yarn should only work within bounds of the canvas. if not it conflicts with everyting else in the page
      state["worley:tile-count"].setValue(3);
    },
  );
  engine.system(
    "noise-renderer-setup",
    engine.trigger.on("setup"),
    (world, resources, state) => {
      const p = resources.get<p5>("p5");

      p.noSmooth();

      const noiseShader = p.createShader(vert, frag);

      const resolution = state["worley:resolution"].value;

      const graphicsBuffer = p.createGraphics(resolution, resolution, p.WEBGL);

      graphicsBuffer.pixelDensity(1);

      resources.set("noise-shader", noiseShader);
      resources.set("graphics-buffer", graphicsBuffer);
    },
  );

  engine.system(
    "update-res",
    engine.trigger.on("update"),
    (world, resources, state) => {
      const graphicsBuffer = resources.get<p5.Graphics>("graphics-buffer");

      const resolution = state["worley:resolution"].value;

      if (
        resolution !== graphicsBuffer.width ||
        resolution !== graphicsBuffer.height
      ) {
        graphicsBuffer.resizeCanvas(resolution, resolution);
      }
    },
  );

  engine.system(
    "noise-renderer",
    engine.trigger.on("update"),
    (world, resources, state) => {
      const p = resources.get<p5>("p5");
      const tileCount = state["worley:tile-count"].value;

      const graphicsBuffer = resources.get<p5.Graphics>("graphics-buffer");

      const noiseShader = resources.get<p5.Shader>("noise-shader");
      graphicsBuffer.shader(noiseShader);

      noiseShader.setUniform("u_resolution", [
        graphicsBuffer.width,
        graphicsBuffer.height,
      ]);
      noiseShader.setUniform("u_tile_count", tileCount);

      graphicsBuffer.background(0, 0);
      graphicsBuffer.noStroke();

      graphicsBuffer.quad(
        -graphicsBuffer.width / 2,
        -graphicsBuffer.height / 2,
        graphicsBuffer.width + graphicsBuffer.width / 2,
        -graphicsBuffer.height / 2,
        graphicsBuffer.width + graphicsBuffer.width / 2,
        graphicsBuffer.height + graphicsBuffer.height / 2,
        -graphicsBuffer.width / 2,
        graphicsBuffer.height + graphicsBuffer.height / 2,
      );

      const canvasBounds = resources.get<Bounds>("canvas-bounds");
      p.image(graphicsBuffer, 0, 0, canvasBounds.width, canvasBounds.height);
    },
  );

  return engine;
}
