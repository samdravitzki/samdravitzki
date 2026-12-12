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
import { stateTweaker } from "../lib/parts/state-tweaker/stateTweaker";
import vert from "./shader/shader.vert?raw";
import frag from "./shader/shader.frag?raw";

export default function noise4Gpu(parent: HTMLElement) {
  const engine = dufus()
    .event("setup")
    .event<"update", { deltaTime: number }>("update")
    .event("after-update")
    .state("tiling:tile-count", 3)
    .state("tiling:resolution", 100)
    .build();

  engine.part(p5Part(parent, { size: [500, 500], background: "#000", clearFrame: false }));
  engine.part(inspector());
  engine.part(stateTweaker({
    title: 'Tiling',
    bindings: [{
      key: 'tiling:tile-count',
      params: {
        min: 1,
        step: 1,
      }
    }, {
      key: 'tiling:resolution',
      params: {
        min: 1,
        max: 500,
        step: 1,
      }
    }]
  }));

  const baseResolution = Vector.create(100, 100);

  engine.system(
    'noise-renderer-setup',
    engine.trigger.on('setup'),
    (world, resources, state) => {
      const p = resources.get<p5>("p5");

      p.noSmooth()

      const noiseShader = p.createShader(vert, frag);

      const resolution = state['tiling:resolution'].value;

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

      const resolution = state['tiling:resolution'].value;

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
      const tileCount = state['tiling:tile-count'].value;
      const resolution = state['tiling:resolution'].value;

      const noiseBuffer = resources.get<p5.Graphics>("noise-buffer");
      const noiseShader = resources.get<p5.Shader>("noise-shader");

      noiseBuffer.shader(noiseShader);
      noiseShader.setUniform("u_resolution", [resolution, resolution]);
      noiseShader.setUniform("u_tile_count", tileCount);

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

  const gridSize = 100;
  const countX = gridSize;
  const countY = gridSize;




  return engine;
}
