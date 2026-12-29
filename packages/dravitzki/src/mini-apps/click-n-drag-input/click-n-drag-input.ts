import {
  dufus,
  bundle,
  Position,
  Vector,
  tag,
  Bounds,
} from "@dravitzki/dufus-engine";
import { inspector } from "@dravitzki/dufus-engine/parts/inspector";
import {
  ClickEventPayload,
  p5Part,
  ShapeStyle,
  Typography,
} from "@dravitzki/dufus-engine/parts/p5";
import {
  animation,
  AnimationData,
} from "@dravitzki/dufus-engine/parts/animation";
import { yarnInputPart } from "./yarn-input/yarn-input";

const yarnInputStateTextTag = tag("yarn-input-state-display");

function yarnInputStateTextPrefab(pos: Vector) {
  return bundle([
    yarnInputStateTextTag(),
    Position({
      position: pos,
    }),
    Typography({
      text: "",
      align: "left",
      size: 16,
    }),
    ShapeStyle({
      fill: "#fff",
    }),
  ]);
}

type YarnInputPayload = {
  angle: number;
  distance: number;
};

export default function clickNDragInput(parent: HTMLElement) {
  const engine = dufus()
    .event("setup")
    .event<"update", { deltaTime: number }>("update")
    .event("after-update")
    .event<"click", ClickEventPayload>("click")
    .event<"animation:completed", AnimationData>("animation:completed")
    .event<"yarn-input:active", YarnInputPayload>("yarn-input:active")
    .event("yarn-input:init")
    .event<"yarn-input:released", YarnInputPayload>("yarn-input:released")
    .event("yarn-input:complete")
    .build();

  engine.part(p5Part(parent, { size: [500, 500], background: "#000" }));
  engine.part(inspector());
  engine.part(animation());
  engine.part(yarnInputPart());

  const angleTextTag = tag("angle-text");
  const distanceTextTag = tag("distance-text");

  engine.system(
    "display-gui-text",
    engine.trigger.on("yarn-input:init"),
    (world, resources) => {
      const canvasBounds = resources.get<Bounds>("canvas-bounds");

      const topLeft = canvasBounds.top.left.plus(Vector.create(10, 24));

      const angleText = yarnInputStateTextPrefab(topLeft);

      // NOTE: Rather than directly manipulating components on a bundle should have a method for this (same with adding children)
      angleText.components.push(angleTextTag());

      world.spit(angleText);

      const distanceText = yarnInputStateTextPrefab(
        topLeft.plus(Vector.create(0, 24)),
      );

      distanceText.components.push(distanceTextTag());

      world.spit(distanceText);
    },
  );

  engine.system(
    "update-gui-text",
    engine.trigger.on("yarn-input:active"),
    (world, resources, state, emitter, payload) => {
      for (const [text] of world.query([Typography, angleTextTag])) {
        text.componentData.text = `angle: ${Math.floor(payload.angle * (180 / Math.PI))}°`;
      }

      for (const [text] of world.query([Typography, distanceTextTag])) {
        text.componentData.text = `disance: ${Math.floor(payload.distance)}px`;
      }
    },
  );

  engine.system(
    "remove-gui-text",
    engine.trigger.on("yarn-input:complete"),
    (world) => {
      for (const [entityId] of world.query([
        "entity-id",
        yarnInputStateTextTag,
      ])) {
        world.removeEntity(entityId);
      }
    },
  );

  return engine;
}
