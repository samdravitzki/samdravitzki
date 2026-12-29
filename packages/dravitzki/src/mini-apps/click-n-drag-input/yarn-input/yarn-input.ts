import { Part, Position, Vector } from "@dravitzki/dufus-engine";
import {
  animate,
  AnimationData,
} from "@dravitzki/dufus-engine/parts/animation";
import {
  ClickEventPayload,
  MousePosition,
  Polygon,
} from "@dravitzki/dufus-engine/parts/p5";
import { sourcePrefab, sourceTag } from "./prefab/source";
import { targetPrefab, targetTag } from "./prefab/target";
import {
  yarnPrefab,
  edgeTag,
  sineVerts,
  STRING_VERT_COUNT,
} from "./prefab/yarn";

export type YarnInputPayload = {
  angle: number;
  distance: number;
};

export type YarnInputPart = Part<{
  update: { deltaTime: number };
  click: ClickEventPayload;
  "animation:completed": AnimationData;
  "yarn-input:active": YarnInputPayload;
  "yarn-input:init": void;
  "yarn-input:released": YarnInputPayload;
  "yarn-input:complete": void;
}>;

/**
 * Yarn input. A radial input that retracts
 * like a tape measure when released
 *
 * Currently this part requires the 'click' & 'update' event to be provided by
 * the p5 part and the 'animation:completed' part to be provided by the animation
 * part.
 */
export function yarnInputPart(): YarnInputPart {
  return ({ registerSystem, triggerBuilder }) => {
    registerSystem(
      "target",
      triggerBuilder.on("click"),
      (world, resources, state, emitter, payload) => {
        const mousePos = Vector.create(payload.position);

        if (payload.type === "press") {
          // Really happy with this as convention for spawing prefabs
          // Where the function that creates the prefab is named as a
          // noun like 'xPrefab', and then you use the verb (currently
          // 'spit') to add it into the world
          world.spit(targetPrefab(mousePos));
          world.spit(sourcePrefab(mousePos));
          world.spit(yarnPrefab());

          emitter.emit({
            event: "yarn-input:init",
          });
        }

        if (payload.type === "release") {
          const target = world.query([Position, targetTag])[0];

          if (!target) {
            return;
          }

          const [targetPos] = target;

          const inputVector = mousePos.minus(targetPos.componentData.position);

          const distance = inputVector.length();
          const angle = inputVector.angle();

          emitter.emit({
            event: "yarn-input:released",
            payload: {
              distance,
              angle,
            },
          });

          world.spit(
            animate(Polygon, {
              from: {
                vertices: sineVerts(
                  STRING_VERT_COUNT,
                  mousePos,
                  targetPos.componentData.position,
                  0,
                  0,
                ),
                closed: false,
              },
              to: {
                vertices: sineVerts(
                  STRING_VERT_COUNT,
                  // Lerp is needed to prevent amp & freq from reducing. Because when start and end are the same amp & freq are 0
                  Vector.lerp(targetPos.componentData.position, mousePos, 0.1),
                  targetPos.componentData.position,
                  Math.min(distance * 0.03, 10),
                  100,
                ),
                closed: false,
              },
              persistent: false,
              duration: 150,
              easing: "easeInQuad",
              target: "yarn-input:edge",
              loop: false,
            }),
          );

          for (const [entityId] of world.query(["entity-id", sourceTag])) {
            world.removeEntity(entityId);
          }
        }
      },
    );

    registerSystem(
      "finished",
      triggerBuilder.on("animation:completed"),
      (world, resources, state, emitter, payload) => {
        if (payload.target === "yarn-input:edge") {
          for (const [entityId] of world.query(["entity-id", edgeTag])) {
            world.removeEntity(entityId);
          }

          for (const [entityId] of world.query(["entity-id", targetTag])) {
            world.removeEntity(entityId);
          }

          emitter.emit({
            event: "yarn-input:complete",
          });
        }
      },
    );

    registerSystem(
      "position-source-marker",
      triggerBuilder.on("update"),
      (world, resources) => {
        const mousePosition = resources.get<MousePosition>("mouse-position");

        for (const [sourcePos] of world.query([Position, sourceTag])) {
          sourcePos.componentData.position = Vector.create(mousePosition);
        }
      },
    );

    registerSystem(
      "input-measurements",
      triggerBuilder.on("update"),
      (world, resources, state, emitter) => {
        const source = world.query([Position, sourceTag])[0];
        const target = world.query([Position, targetTag])[0];

        if (!target || !source) {
          return;
        }

        const [targetPos] = target;
        const [sourcePos] = source;

        const inputVector = targetPos.componentData.position.minus(
          sourcePos.componentData.position,
        );

        const distance = inputVector.length();
        const angle = inputVector.angle();

        emitter.emit({
          event: "yarn-input:active",
          payload: {
            distance,
            angle,
          },
        });
      },
    );

    registerSystem(
      "position-edge",
      triggerBuilder.on("update"),
      (world, resources) => {
        const mousePosition = resources.get<MousePosition>("mouse-position");

        const source = world.query([Position, sourceTag])[0];
        const target = world.query([Position, targetTag])[0];

        if (!target || !source) {
          return;
        }

        const [targetPos] = target;

        for (const [edgeLine] of world.query([Polygon, edgeTag])) {
          edgeLine.componentData.vertices = sineVerts(
            STRING_VERT_COUNT,
            Vector.create(mousePosition),
            targetPos.componentData.position,
            0,
            0,
          );
        }
      },
    );
  };
}
