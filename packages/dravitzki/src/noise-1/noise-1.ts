import {
  dufus,
  World,
  ResourcePool,
  Bounds,
  createBundle,
  Position,
  Label,
  Vector,
} from "@dravitzki/dufus-engine";
import { inspector } from "@dravitzki/dufus-engine/parts/inspector";
import {
  p5Part,
  ShapeStyle,
  Square,
  Typography,
} from "@dravitzki/dufus-engine/parts/p5";

export default function noise1(parent?: HTMLElement) {
  const engine = dufus()
    .event("setup")
    .event("update")
    .event("after-update")
    .build();

  engine.part(p5Part([500, 500], parent, "#000"));
  // engine.part(inspector());

  engine.system(
    "render-noise",
    engine.trigger.on("setup"),
    (world, resources) => {
      const canvasBounds = resources.get<Bounds>("canvas-bounds");

      const frequency = 0.1;
      const amplitude = 1;

      const countX = 100;
      const countY = 100;

      const sizeX = canvasBounds.width / countX;
      const sizeY = canvasBounds.height / countY;

      for (let i = -countX / 2; i <= countX / 2; i++) {
        for (let j = -countY / 2; j <= countY / 2; j++) {
          world.spit(
            Position({
              position: Vector.create(
                i * sizeX + sizeX /2 + canvasBounds.width / 2,
                j * sizeY + sizeY / 2 + canvasBounds.height /2,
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
              fill: [Math.random() * 360, Math.random() * 50 + 50, Math.random() * 50]
            })
          )
        }
      }

    },
  );

  return engine;
}
