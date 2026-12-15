import p5 from "p5";
import {
  dufus,
  tag,
  Bounds,
  Vector,
  Position,
  createBundle,
} from "@dravitzki/dufus-engine";
import {
  animation,
  Animation,
  animate,
} from "@dravitzki/dufus-engine/parts/animation";
import { inspector } from "@dravitzki/dufus-engine/parts/inspector";
import {
  p5Part,
  Line,
  ShapeStyle,
  Circle,
} from "@dravitzki/dufus-engine/parts/p5";

const palette = {
  100: "#0A090A",
  200: "#302329",
  300: "#5B383C",
  400: "#8B5848",
  500: "#C19452",
  600: "#D59C66",
  700: "#E6A67D",
  800: "#F2B299",
  900: "#FAC4B8",
};

export default function animationDemo(parent: HTMLElement) {
  const engine = dufus()
    .event("setup")
    .event<"update", { deltaTime: number }>("update")
    .event("after-update")
    .build();

  engine.part(p5Part(parent, { size: [700, 400], background: palette[200] }));
  engine.part(animation());
  engine.part(inspector());

  const trigger = engine.trigger;

  engine.system("setup-animations", trigger.on("setup"), (world, resources) => {
    const canvasBounds = resources.get<Bounds>("canvas-bounds");

    const basicLoopAnimation = animate(Position, {
      name: "basic-loop",
      from: {
        position: Vector.create(-300, -100).plus(canvasBounds.center.center),
      },
      to: {
        position: Vector.create(300, -100).plus(canvasBounds.center.center),
      },
      target: `animation-target-1`,
      duration: 2000,
      loop: true,
    });

    const notLoopingAnimation = animate(Position, {
      name: "not-looping",
      from: {
        position: Vector.create(-300, 0).plus(canvasBounds.center.center),
      },
      to: {
        position: Vector.create(300, 0).plus(canvasBounds.center.center),
      },
      target: `animation-target-2`,
      duration: 2000,
      loop: false,
      easing: "easeOutBounce",
      persistent: true,
    });

    world.addBundle(basicLoopAnimation);
    world.addBundle(notLoopingAnimation);
  });

  engine.system("setup-animation-path-lines", trigger.on("setup"), (world) => {
    for (const [animation] of world.query([Animation])) {
      const animationData = animation.componentData.keyframes[0];
      if (
        typeof animationData.from === "object" &&
        animationData.from !== null &&
        "position" in animationData.from &&
        animationData.from.position instanceof Vector &&
        typeof animationData.to === "object" &&
        animationData.to !== null &&
        "position" in animationData.to &&
        animationData.to.position instanceof Vector
      ) {
        world.addBundle(
          createBundle([
            Position({
              position: new Vector(0, 0),
            }),
            Line({
              start: animationData.from.position,
              end: animationData.to.position,
            }),
            ShapeStyle({
              stroke: palette[300],
              strokeWeight: 2,
            }),
          ]),
        );
      }
    }
  });

  engine.system(
    "setup-animation-target",
    trigger.on("setup"),
    (world, resources) => {
      const canvasBounds = resources.get<Bounds>("canvas-bounds");

      world.query([Animation]).forEach(([animation], i) => {
        const animationData = animation.componentData.keyframes[0];
        if (
          typeof animationData.from === "object" &&
          animationData.from !== null &&
          "position" in animationData.from &&
          animationData.from.position instanceof Vector &&
          typeof animationData.to === "object" &&
          animationData.to !== null &&
          "position" in animationData.to &&
          animationData.to.position instanceof Vector
        ) {
          world.addBundle(
            createBundle([
              tag(`animation-target-${i + 1}`)(),
              Position({
                position: animationData.from.position.plus(
                  canvasBounds.center.center,
                ),
              }),
              Circle({
                radius: 10,
              }),
              ShapeStyle({
                fill: palette[600],
                strokeWeight: 2,
              }),
            ]),
          );
        }
      });
    },
  );

  engine.system("animator-ui", trigger.on("setup"), (world, resources) => {
    const p = resources.get<p5>("p5");
    const canvasBounds = resources.get<Bounds>("canvas-bounds");

    const uiContainer = p.createDiv();
    uiContainer.position(0, canvasBounds.max.y, "absolute");
    uiContainer.style("display", "flex");
    uiContainer.style("gap", "10px");
    uiContainer.style("padding", "10px");

    const playButton = p.createButton("play");

    playButton.mousePressed(() => {
      world.query([Animation]).forEach(([animation]) => {
        animation.componentData.startTime = Date.now();
      });
    });

    playButton.parent(uiContainer);
  });

  return engine;
}
