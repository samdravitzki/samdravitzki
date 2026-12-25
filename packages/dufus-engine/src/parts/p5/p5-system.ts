import p5 from "p5";
import World from "../../core/World/World";
import Bounds from "../../core/Bounds/Bounds";
import Vector from "../../core/Vector/Vector";
import { ResourcePool } from "../../core/Engine/ResourcePool";
import { EventEmitter } from "../../core/System/System";

export type MousePosition = {
  x: number;
  y: number;
};

export type KeypressEvent = {
  key: string;
  keyCode: string;
};

export type ClickEventPayload = {
  type: "press" | "release";
  position: MousePosition; // position within the canvas
  clientPosition: MousePosition; // position within the viewport
  button: number; // 0 = left click, 1 = middle click, 2 = right click
};

export type P5Events = {
  update: { deltaTime: number };
  "after-update": void;
  "fixed-update": { deltaTime: number };
  init: void;
  setup: void;
  keyPressed: KeypressEvent;
  keyReleased: KeypressEvent;
  "click:press": ClickEventPayload;
  "click:release": ClickEventPayload;
  click: ClickEventPayload;
};

function toP5Color(p: p5, color: string | number[]) {
  if (typeof color === "string") {
    return p.color(color);
  }
  return p.color(color);
}

export type CreateP5SystemOptions = {
  size?: [number, number];
  background?: [number, number, number] | string;
  hideCursor?: boolean;
  clearFrame?: boolean;
};

const createp5SystemOptionDefaults: Required<CreateP5SystemOptions> = {
  size: [500, 500],
  background: [240, 90, 60],
  hideCursor: false,
  clearFrame: true,
};

// Based on https://github.com/processing/p5.js/blob/05375dd40876692195b4dbf3fe2f6eea6508b733/src/events/pointer.js#L868
function getMousePositionInCanvas(
  canvas: HTMLCanvasElement,
  clientPosition: MousePosition,
): MousePosition {
  const sx = canvas.scrollWidth / canvas.width;
  const sy = canvas.scrollHeight / canvas.height;

  const canvasRect = canvas.getBoundingClientRect();

  const x = (clientPosition.x - canvasRect.left) / sx;
  const y = (clientPosition.y - canvasRect.top) / sy;

  return { x, y };
}

const defaultMousePosition = { x: 0, y: 0 };

function createP5System(
  parent: HTMLElement,
  options: CreateP5SystemOptions = {},
) {
  const { size, background, hideCursor, clearFrame } = {
    ...createp5SystemOptionDefaults,
    ...options,
  };

  return function p5System(
    world: World,
    resources: ResourcePool,
    state: unknown,
    eventEmitter: EventEmitter<P5Events>,
  ) {
    const canvasBounds = Bounds.create(
      Vector.create(0, 0),
      Vector.create(...size),
    );

    let renderer: p5.Renderer | null = null;

    const p5Instance = new p5((sketch) => {
      const p = sketch;
      p.setup = () => {
        resources.set("p5", p);
        renderer = p.createCanvas(canvasBounds.width, canvasBounds.height);
        p.colorMode(p.HSB, 360, 100, 100, 100);
        p.noStroke();
        p.pixelDensity(1);
        p.rectMode(p.CENTER);
        if (hideCursor) {
          p.noCursor();
        }
        p.background(toP5Color(p, background));
        resources.set("canvas-bounds", canvasBounds);
        eventEmitter.emit({ event: "setup" });
      };

      const fixedDeltaTime = (1 / 100) * 1000; // Run fixed update at 100Hz, convert to milliseconds

      p.draw = () => {
        if (clearFrame) {
          p.background(toP5Color(p, background));
        }
        resources.set("p5", p);
        resources.set("mouse-position", {
          x: p.mouseX,
          y: p.mouseY,
        } satisfies MousePosition);
        eventEmitter.emit({
          event: "update",
          payload: { deltaTime: p.deltaTime },
        });

        // https://www.gafferongames.com/post/fix_your_timestep
        let frameTime = p.deltaTime;
        while (frameTime > 0) {
          const deltaTime = Math.min(frameTime, fixedDeltaTime);
          eventEmitter.emit({
            event: "fixed-update",
            payload: { deltaTime: deltaTime },
          });
          frameTime -= deltaTime;
        }

        eventEmitter.emit({ event: "after-update" });
      };

      p.keyPressed = (event) => {
        if (!event) return;

        const payload: KeypressEvent = {
          key: event.key,
          keyCode: event.code,
        };

        eventEmitter.emit({ event: "keyPressed", payload });
      };

      p.keyReleased = (event) => {
        if (!event) return;

        const payload: KeypressEvent = {
          key: event.key,
          keyCode: event.code,
        };

        eventEmitter.emit({ event: "keyReleased", payload });
      };

      p.mousePressed = (event) => {
        if (!event) return;

        const clientPos = { x: event.x, y: event.y };

        const canvas = renderer?.elt;
        const pos = canvas
          ? getMousePositionInCanvas(canvas, clientPos)
          : defaultMousePosition;

        const payload: ClickEventPayload = {
          type: "press",
          clientPosition: clientPos,
          position: pos,
          button: event.button,
        };

        eventEmitter.emit({ event: "click", payload });
        eventEmitter.emit({ event: "click:press", payload });
      };

      p.mouseReleased = (event) => {
        if (!event) return;

        const clientPos = { x: event.x, y: event.y };
        const canvas = renderer?.elt;
        const pos = canvas
          ? getMousePositionInCanvas(canvas, clientPos)
          : defaultMousePosition;

        const payload: ClickEventPayload = {
          type: "release",
          clientPosition: clientPos,
          position: pos,
          button: event.button,
        };

        eventEmitter.emit({ event: "click", payload });
        eventEmitter.emit({
          event: "click:release",
          payload,
        });
      };
    }, parent);

    return () => {
      p5Instance.remove();
    };
  };
}

export default createP5System;
