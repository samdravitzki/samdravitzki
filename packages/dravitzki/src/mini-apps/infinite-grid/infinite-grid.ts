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
    .state("infinite-grid:zoom", 0.1)
    .state("infinite-grid:base", 10)
    .state("infinite-grid:offset", { x: 0.5, y: 0.5 })
    .state("infinite-grid:auto-zoom", false)
    .build();

  engine.part(
    p5Part(parent, { size: [500, 400], background: "#000", clearFrame: false }),
  );
  engine.part(inspector());
  engine.part(
    stateTweaker({
      title: "Infinite Grid",
      bindings: [
        {
          key: "infinite-grid:zoom",
          params: {
            step: 0.01,
          },
        },
        {
          key: "infinite-grid:auto-zoom",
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

      const graphicsBuffer = p.createGraphics(
        canvasBounds.width,
        canvasBounds.height,
        p.WEBGL,
      );

      graphicsBuffer.pixelDensity(1);

      resources.set("noise-shader", noiseShader);
      resources.set("graphics-buffer", graphicsBuffer);
    },
  );

  engine.system(
    "animated-zoom",
    engine.trigger.on("update"),
    (world, resources, state, emitter, payload) => {
      if (!state["infinite-grid:auto-zoom"].value) {
        return;
      }

      const base = state["infinite-grid:base"].value;
      const zoom = state["infinite-grid:zoom"].value;
      const zoomSpeed = 0.00005;

      const zoomIncrement = base * payload.deltaTime * zoomSpeed;

      state["infinite-grid:zoom"].setValue(
        (zoom + zoomIncrement) % 10, // mod needed because when zoom gets too big it breaks
      );
    },
  );

  engine.system(
    "noise-renderer",
    engine.trigger.on("after-update"),
    (world, resources, state, emitter, payload) => {
      const p = resources.get<p5>("p5");
      const canvasBounds = resources.get<Bounds>("canvas-bounds");
      const graphicsBuffer = resources.get<p5.Graphics>("graphics-buffer");
      const noiseShader = resources.get<p5.Shader>("noise-shader");

      const zoom = state["infinite-grid:zoom"].value;
      const offset = state["infinite-grid:offset"].value;
      const base = state["infinite-grid:base"].value;

      const powZoom = Math.pow(base, zoom);

      graphicsBuffer.shader(noiseShader);
      noiseShader.setUniform("u_resolution", [
        graphicsBuffer.width,
        graphicsBuffer.height,
      ]);
      noiseShader.setUniform("u_zoom", powZoom);
      noiseShader.setUniform("u_offset", [offset.x, offset.y]);
      noiseShader.setUniform("u_base", base);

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

      p.image(graphicsBuffer, 0, 0, canvasBounds.width, canvasBounds.height);
    },
  );

  return engine;
}
