import p5 from "p5";
import { dufus, Bounds, Vector } from "@dravitzki/dufus-engine";
import { inspector } from "@dravitzki/dufus-engine/parts/inspector";
import { p5Part } from "@dravitzki/dufus-engine/parts/p5";
import { stateTweaker } from "../../lib/parts/state-tweaker/stateTweaker";
import vert from "./shader/shader.vert?raw";
import frag from "./shader/shader.frag?raw";

export default function infiniteGrid(parent: HTMLElement) {
  const engine = dufus()
    .event("setup")
    .event<"update", { deltaTime: number }>("update")
    .event("after-update")
    .state("infinite-grid:zoom", 1)
    .state("infinite-grid:base", 2)
    .state("infinite-grid:offset", { x: 0, y: 0 })
    .build();

  engine.part(
    p5Part(parent, { size: [500, 500], background: "#000", clearFrame: false }),
  );
  engine.part(inspector());
  engine.part(
    stateTweaker({
      title: "Infinite Grid",
      bindings: [
        {
          key: "infinite-grid:zoom",
          params: {
            min: 0.01,
          },
        },
        {
          key: "infinite-grid:offset",
        },
        {
          key: "infinite-grid:base",
          params: {
            min: 2,
            step: 1,
          },
        },
      ],
    }),
  );

  engine.system(
    "noise-renderer-setup",
    engine.trigger.on("setup"),
    (world, resources, state) => {
      const p = resources.get<p5>("p5");
      const canvasBounds = resources.get<Bounds>("canvas-bounds");

      p.noSmooth();

      const noiseShader = p.createShader(vert, frag);

      const noiseBuffer = p.createGraphics(
        canvasBounds.width,
        canvasBounds.height,
        p.WEBGL,
      );

      noiseBuffer.pixelDensity(1);

      resources.set("noise-shader", noiseShader);
      resources.set("noise-buffer", noiseBuffer);
    },
  );

  engine.system(
    "noise-renderer",
    engine.trigger.on("after-update"),
    (world, resources, state) => {
      const p = resources.get<p5>("p5");
      const canvasBounds = resources.get<Bounds>("canvas-bounds");
      const noiseBuffer = resources.get<p5.Graphics>("noise-buffer");
      const noiseShader = resources.get<p5.Shader>("noise-shader");

      const zoom = state["infinite-grid:zoom"].value;
      const offset = state["infinite-grid:offset"].value;
      const base = state["infinite-grid:base"].value;

      noiseBuffer.shader(noiseShader);
      noiseShader.setUniform("u_resolution", [
        canvasBounds.width,
        canvasBounds.height,
      ]);
      noiseShader.setUniform("u_zoom", zoom);
      noiseShader.setUniform("u_offset", [offset.x, offset.y]);
      noiseShader.setUniform("u_base", base);

      noiseBuffer.background(0, 0);
      noiseBuffer.noStroke();

      noiseBuffer.quad(
        -canvasBounds.width / 2,
        -canvasBounds.height / 2,
        canvasBounds.width + canvasBounds.width / 2,
        -canvasBounds.height / 2,
        canvasBounds.width + canvasBounds.width / 2,
        canvasBounds.height + canvasBounds.height / 2,
        -canvasBounds.width / 2,
        canvasBounds.height + canvasBounds.height / 2,
      );

      p.image(noiseBuffer, 0, 0, canvasBounds.width, canvasBounds.height);
    },
  );

  return engine;
}
