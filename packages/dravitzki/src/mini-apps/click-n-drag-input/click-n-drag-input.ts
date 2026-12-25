import {
  dufus,
  bundle,
  Position,
  Label,
  Vector,
  ChildOf,
  tag,
} from "@dravitzki/dufus-engine";
import { inspector } from "@dravitzki/dufus-engine/parts/inspector";
import {
  Circle,
  ClickEventPayload,
  MousePosition,
  p5Part,
  ShapeStyle,
  Line,
} from "@dravitzki/dufus-engine/parts/p5";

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

function edgePrefab() {
  const line = bundle([
    ShapeStyle({
      strokeWeight: 1,
      stroke: "#fff",
    }),
    Line({
      start: Vector.create(0),
      end: Vector.create(0),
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

export default function clickNDragInput(parent: HTMLElement) {
  const engine = dufus()
    .event("setup")
    .event<"update", { deltaTime: number }>("update")
    .event("after-update")
    .event<"click", ClickEventPayload>("click")
    .build();

  engine.part(p5Part(parent, { size: [500, 500], background: "#000" }));
  engine.part(inspector());

  engine.system(
    "target",
    engine.trigger.on("click"),
    (world, resources, state, emitter, payload) => {
      if (payload.type === "press") {
        // Really happy with this as convention for spawing prefabs
        // Where the function that creates the prefab is named as a
        // noun like 'xPrefab', and then you use the verb (currently
        // 'spit') to add it into the world
        world.spit(targetPrefab(Vector.create(payload.position)));
        world.spit(sourcePrefab(Vector.create(payload.position)));
        world.spit(edgePrefab());
      }

      if (payload.type === "release") {
        for (const [entityId] of world.query(["entity-id", targetTag])) {
          world.removeEntity(entityId);
        }

        for (const [entityId] of world.query(["entity-id", sourceTag])) {
          world.removeEntity(entityId);
        }

        for (const [entityId] of world.query(["entity-id", edgeTag])) {
          world.removeEntity(entityId);
        }
      }
    },
  );

  engine.system("cursor", engine.trigger.on("update"), (world, resources) => {
    const mousePosition = resources.get<MousePosition>("mouse-position");

    for (const [sourcePos] of world.query([Position, sourceTag])) {
      sourcePos.componentData.position = Vector.create(mousePosition);
    }

    const target = world.query([Position, targetTag])[0];

    if (!target) {
      return;
    }

    const [targetPos] = target;

    for (const [edgeLine] of world.query([Line, edgeTag])) {
      edgeLine.componentData.start = Vector.create(mousePosition);
      edgeLine.componentData.end = Vector.create(
        targetPos.componentData.position,
      );
    }
  });

  return engine;
}
