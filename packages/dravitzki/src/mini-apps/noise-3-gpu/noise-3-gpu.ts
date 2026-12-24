import p5 from "p5";
import { dufus, Bounds } from "@dravitzki/dufus-engine";
import { inspector } from "@dravitzki/dufus-engine/parts/inspector";
import { p5Part } from "@dravitzki/dufus-engine/parts/p5";
import { stateTweaker } from "../../lib/parts/state-tweaker/stateTweaker";
import vert from "./shader/shader.vert?raw";
import frag from "./shader/shader.frag?raw";

export default function noise3Gpu(parent: HTMLElement) {
  const engine = dufus()
    .event("setup")
    .event<"update", { deltaTime: number }>("update")
    .event("after-update")
    .state("fbm:resolution", 100)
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
      title: "Fractal Brownian Motion",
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
        {
          key: "fbm:resolution",
          params: {
            min: 1,
            max: 500,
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

      p.noSmooth();

      const noiseShader = p.createShader(vert, frag);

      const resolution = state["fbm:resolution"].value;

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

      const resolution = state["fbm:resolution"].value;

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
    engine.trigger.on("after-update"),
    (world, resources, state) => {
      const p = resources.get<p5>("p5");
      const canvasBounds = resources.get<Bounds>("canvas-bounds");

      const octaves = state["fbm:octaves"].value;
      const lacunarity = state["fbm:lacunarity"].value;
      const gain = state["fbm:gain"].value;
      const baseAmp = state["fbm:base-amplitude"].value;
      const baseFreq = state["fbm:base-frequency"].value;

      const graphicsBuffer = resources.get<p5.Graphics>("graphics-buffer");
      const noiseShader = resources.get<p5.Shader>("noise-shader");

      const resolution = [graphicsBuffer.width, graphicsBuffer.height];

      graphicsBuffer.shader(noiseShader);

      noiseShader.setUniform("u_resolution", resolution);
      noiseShader.setUniform("u_octaves", octaves);
      noiseShader.setUniform("u_lacunarity", lacunarity);
      noiseShader.setUniform("u_gain", gain);
      noiseShader.setUniform("u_base_amplitude", baseAmp);
      noiseShader.setUniform("u_base_frequency", baseFreq);
      noiseShader.setUniform("u_offset", [0, 0]);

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
