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

  // engine.system(
  //   "animated-zoom",
  //   engine.trigger.on("update"),
  //   (world, resources, state, emitter, payload) => {
  //     const base = state["infinite-grid:base"].value;
  //     const zoom = state["infinite-grid:zoom"].value;
  //     const zoomSpeed = 0.0004;
  //     state["infinite-grid:zoom"].setValue(
  //       zoom + (zoom / base) * payload.deltaTime * zoomSpeed,
  //     );
  //   },
  // );

  engine.system(
    "noise-renderer",
    engine.trigger.on("after-update"),
    (world, resources, state, emitter, payload) => {
      const p = resources.get<p5>("p5");
      const canvasBounds = resources.get<Bounds>("canvas-bounds");
      const noiseBuffer = resources.get<p5.Graphics>("noise-buffer");
      const noiseShader = resources.get<p5.Shader>("noise-shader");

      const zoom = state["infinite-grid:zoom"].value;
      const offset = state["infinite-grid:offset"].value;
      const base = state["infinite-grid:base"].value;

      const powZoom = Math.pow(zoom, base);

      noiseBuffer.shader(noiseShader);
      noiseShader.setUniform("u_resolution", [
        noiseBuffer.width,
        noiseBuffer.height,
      ]);
      noiseShader.setUniform("u_zoom", powZoom);
      noiseShader.setUniform("u_offset", [offset.x, offset.y]);
      noiseShader.setUniform("u_base", base);

      noiseBuffer.background(0, 0);
      noiseBuffer.noStroke();

      noiseBuffer.quad(
        -noiseBuffer.width / 2,
        -noiseBuffer.height / 2,
        noiseBuffer.width + noiseBuffer.width / 2,
        -noiseBuffer.height / 2,
        noiseBuffer.width + noiseBuffer.width / 2,
        noiseBuffer.height + noiseBuffer.height / 2,
        -noiseBuffer.width / 2,
        noiseBuffer.height + noiseBuffer.height / 2,
      );

      p.image(noiseBuffer, 0, 0, canvasBounds.width, canvasBounds.height);
    },
  );

  return engine;
}
