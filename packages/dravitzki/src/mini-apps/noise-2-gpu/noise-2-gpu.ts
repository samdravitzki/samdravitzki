import p5 from "p5";
import {
  dufus,
  Bounds,
} from "@dravitzki/dufus-engine";
import { inspector } from "@dravitzki/dufus-engine/parts/inspector";
import {
  p5Part,
} from "@dravitzki/dufus-engine/parts/p5";
import { stateTweaker } from "../../lib/parts/state-tweaker/stateTweaker";
import vert from "./shader/shader.vert?raw";
import frag from "./shader/shader.frag?raw";

const DEFAULT_PERLIN_FREQUENCY = 10;
const DEFAULT_PERLIN_AMPLITUDE = 1;

export default function noise2Gpu(parent: HTMLElement) {
  const engine = dufus()
    .event("setup")
    .event<"update", { deltaTime: number }>("update")
    .event("after-update")
    .state("perlin:resolution", 100)
    .state("perlin:frequency", DEFAULT_PERLIN_FREQUENCY)
    .state("perlin:amplitude", DEFAULT_PERLIN_AMPLITUDE)
    .state("perlin:x-offset", 0)
    .state("perlin:y-offset", 0)
    .build();

  engine.part(p5Part(parent, { size: [500, 500], background: "#000", clearFrame: false }));
  engine.part(inspector());
  engine.part(stateTweaker({
    title: 'Perlin Noise',
    bindings: [{
      key: 'perlin:frequency',
      params: {
        min: 0.01,
        max: 30,
      }
    }, {
      key: 'perlin:amplitude',
      params: {
        min: 1,
        max: 25,
      }
    },
    {
      key: 'perlin:x-offset'
    }, {
      key: 'perlin:y-offset'
    }, {
      key: 'perlin:resolution',
      params: {
        min: 1,
        max: 500,
        step: 1,
      }
    }]
  }));

  engine.system(
    'noise-renderer-setup',
    engine.trigger.on('setup'),
    (world, resources, state) => {
      const p = resources.get<p5>("p5");

      p.noSmooth()

      const noiseShader = p.createShader(vert, frag);

      const resolution = state['perlin:resolution'].value;

      const noiseBuffer = p.createGraphics(
        resolution,
        resolution,
        p.WEBGL,
      );

      noiseBuffer.pixelDensity(1);

      resources.set("noise-shader", noiseShader);
      resources.set("noise-buffer", noiseBuffer);
    }
  );

  engine.system(
    'update-res',
    engine.trigger.on('update'),
    (world, resources, state) => {
      const noiseBuffer = resources.get<p5.Graphics>("noise-buffer");

      const resolution = state['perlin:resolution'].value;

      if (resolution !== noiseBuffer.width || resolution !== noiseBuffer.height) {
        noiseBuffer.resizeCanvas(resolution, resolution);
      }
    }
  )


  engine.system(
    "noise-renderer",
    engine.trigger.on("after-update"),
    (world, resources, state) => {
      const p = resources.get<p5>("p5");
      const canvasBounds = resources.get<Bounds>("canvas-bounds");
      const resolution = state['perlin:resolution'].value;
      const frequency = state["perlin:frequency"].value;
      const amplitude = state["perlin:amplitude"].value;
      const xOffset = state["perlin:x-offset"].value;
      const yOffset = state["perlin:y-offset"].value;

      const noiseBuffer = resources.get<p5.Graphics>("noise-buffer");
      const noiseShader = resources.get<p5.Shader>("noise-shader");

      noiseBuffer.shader(noiseShader);

      noiseShader.setUniform("u_resolution", [resolution, resolution]);
      noiseShader.setUniform("u_frequency", frequency);
      noiseShader.setUniform("u_amplitude", amplitude);
      noiseShader.setUniform("u_offset", [xOffset, yOffset]);

      noiseBuffer.background(0, 0);
      noiseBuffer.noStroke();

      noiseBuffer.quad(
        -resolution / 2,
        -resolution / 2,
        resolution + resolution / 2,
        -resolution / 2,
        resolution + resolution / 2,
        resolution + resolution / 2,
        -resolution / 2,
        resolution + resolution / 2,
      );


      p.image(
        noiseBuffer,
        0,
        0,
        canvasBounds.width,
        canvasBounds.height
      )
    }
  )

  return engine;
}
