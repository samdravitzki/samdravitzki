import {
  dufus,
  bundle,
  Position,
  Label,
  Vector,
  tag,
} from "@dravitzki/dufus-engine";
import { inspector } from "@dravitzki/dufus-engine/parts/inspector";
import {
  Circle,
  ClickEventPayload,
  MousePosition,
  p5Part,
  ShapeStyle,
  Polygon,
} from "@dravitzki/dufus-engine/parts/p5";
import {
  animate,
  animation,
  AnimationData,
} from "@dravitzki/dufus-engine/parts/animation";
import range from "../../lib/range/range";

const targetTag = tag("target");
const sourceTag = tag("source");
const edgeTag = tag("edge");

function sourcePrefab(pos: Vector) {
  const point = bundle([
    ShapeStyle({
      fill: "#fff",
    }),
    Circle({
      radius: 2,
    }),
    Position({
      position: Vector.create(0, 0),
    }),
    sourceTag(),
  ]);

  return point;
}

// Generate a series of verts between two points with sine transformation applied
function sineVerts(
  verts: number,
  start: Vector,
  end: Vector,
  amplitude: number,
  frequency: number,
) {
  const vertices = range(verts + 1).map((index) => {
    const t = index / verts;

    const vert = Vector.lerp(start, end, t);

    if (index < verts + 1) {
      let normal = start
        .minus(end)
        .normal()
        .normalised()
        .scale(Math.sin(t * frequency) * amplitude);

      return vert.minus(normal);
    }

    return vert;
  });
  return vertices;
}

const STRING_VERT_COUNT = 150;

function yarnPrefab() {
  const line = bundle([
    ShapeStyle({
      strokeWeight: 1,
      stroke: "#fff",
    }),
    Polygon({
      vertices: sineVerts(
        STRING_VERT_COUNT,
        Vector.create(0),
        Vector.create(0),
        0,
        0,
      ),
      closed: false,
    }),
    Position({ position: Vector.create(0) }),
    Label({
      text: "edge",
    }),
    edgeTag(),
  ]);

  return line;
}

function targetPrefab(pos: Vector) {
  const target = bundle([
    ShapeStyle({
      stroke: "#fff",
      strokeWeight: 1,
    }),
    Circle({
      radius: 5,
    }),
    Position({
      position: Vector.create(pos),
    }),
    Label({
      text: "target",
    }),
    targetTag(),
  ]);

  const point = bundle([
    ShapeStyle({
      fill: "#fff",
    }),
    Circle({
      radius: 2,
    }),
    Position({
      position: Vector.create(0, 0),
    }),
  ]);

  target.children = [point];

  return target;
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

  engine.system(
    "target",
    engine.trigger.on("click"),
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
            target: "edge",
            loop: false,
          }),
        );

        for (const [entityId] of world.query(["entity-id", sourceTag])) {
          world.removeEntity(entityId);
        }
      }
    },
  );

  engine.system(
    "finished",
    engine.trigger.on("animation:completed"),
    (world, resources, state, emitter, payload) => {
      if (payload.target === "edge") {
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

  engine.system(
    "position-source-marker",
    engine.trigger.on("update"),
    (world, resources) => {
      const mousePosition = resources.get<MousePosition>("mouse-position");

      for (const [sourcePos] of world.query([Position, sourceTag])) {
        sourcePos.componentData.position = Vector.create(mousePosition);
      }
    },
  );

  engine.system(
    "input-measurements",
    engine.trigger.on("update"),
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

  engine.system(
    "position-edge",
    engine.trigger.on("update"),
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

  return engine;
}
