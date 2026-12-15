import animationDemo from "../animation-demo/anim-demo";
import cursorActions from "../cursor-actions/cursor-actions";
import pong from "../pong/pong-game";
import projectTemplate from "../project-template/project-template";
import sdf from "../sdf/sdf";
import shifter from "../shifter/shifter";
import poissonDiscSamplingDemo from "../poisson-disk-sampling/poisson-disc-sampling";
import drumsGame from "../drums/drums";
import collisionDemo from "../collision-demo/collision-demo";
import collisionDemo2 from "../collision-demo-2/collision-demo-2";
import collisionDemo3 from "../collision-demo-3/collision-demo-3";
import coinGame from "../coin-game/coin-game";
import pathPhysicsDemo from "../path-physics/path-physics";
import snake from "../snake/snake-game";
import animationDemo3 from "../animation-demo-3/anim-demo-3";
import animationDemo2 from "../animation-demo-2/anim-demo-2";
import animationDemo4 from "../animation-demo-4/anim-demo-4";
import transformHeirachyDemo from "../transform-heirachy-demo/transform-heirachy-demo";
import noise1 from "../noise-1/noise-1";
import noise2 from "../noise-2/noise-2";
import noise3 from "../noise-3/noise-3";
import noise4 from "../noise-4/noise-4";
import noise5 from "../noise-5/noise-5";
import noise4Gpu from "../noise-4-gpu/noise-4-gpu";
import noise1Gpu from "../noise-1-gpu/noise-1-gpu";
import noise2Gpu from "../noise-2-gpu/noise-2-gpu";

type Engine = {
  run: () => void;
  stop: () => void;
}

export type MiniApp = (parent: HTMLElement) => Engine;

export type MiniAppInfo = {
  name: string;
  symbol: string;
  appId: string;
  type?: "experience" | "experiment/test/study";
  controls?: [string, string][];
  tags?: string[];
  app: MiniApp;
};

const miniApps: MiniAppInfo[] = [];

miniApps.push({
  name: "pong",
  symbol: "🎾",
  appId: "pong",
  controls: [["move paddle", "mouse"]],
  app: pong,
});

miniApps.push({
  name: "poisson-disc-sampling",
  symbol: "⋆.˚",
  appId: "poisson-disc-sampling",
  tags: ["algorithm"],
  app: poissonDiscSamplingDemo,
});

miniApps.push({
  name: "drums",
  type: "experience",
  symbol: "🥁",
  appId: "drums",
  controls: [["hit drum", "any key"]],
  app: drumsGame,
});

miniApps.push({
  name: "shifter",
  type: "experience",
  symbol: "🕹️",
  appId: "shifter",
  tags: ["input"],
  controls: [["move", "wasd or arrow keys"]],
  app: shifter,
});

// dufus-animations = demos of the dufus animations part
miniApps.push({
  name: "animation-demo",
  symbol: "⚡",
  appId: "animation-demo-sketch",
  tags: ["animation", "dufus-animations"],
  app: animationDemo,
});

miniApps.push({
  name: "animation-demo-2",
  symbol: "⚡₂",
  appId: "animation-demo-2",
  app: animationDemo2,
});

miniApps.push({
  name: "proc-shapes",
  symbol: "⚡₃",
  appId: "proc-shapes",
  app: animationDemo3,
});

miniApps.push({
  name: "proc-shapes-2",
  symbol: "⚡₄",
  appId: "proc-shapes-2",
  app: animationDemo4,
});

miniApps.push({
  name: "cursor-actions",
  symbol: "🖱️",
  appId: "cursor-actions",
  controls: [["interact", "click + drag"]],
  tags: ["input"],
  app: cursorActions,
});

miniApps.push({
  name: "sdf",
  symbol: "💧",
  appId: "sdf",
  controls: [["interact", "click + drag"]],
  tags: ["graphics"],
  app: sdf,
});

miniApps.push({
  name: "snake",
  symbol: "🐍",
  appId: "snake",
  controls: [["move", "wasd or arrow keys"]],
  app: snake,
});

// dufus-collisions = demos of dufus collisions part (the first attempt at creating physics simulations)
miniApps.push({
  name: "collision-demo",
  symbol: "💥",
  appId: "collision-demo",
  tags: ["physics", "dufus-collisions"],
  app: collisionDemo,
});

miniApps.push({
  name: "collision-demo-2",
  symbol: "💥₂",
  appId: "collision-demo-2",
  tags: ["physics", "dufus-collisions"],
  app: collisionDemo2,
});

miniApps.push({
  name: "collision-demo-3",
  symbol: "💥₃",
  appId: "collision-demo-3",
  tags: ["physics", "dufus-collisions"],
  app: collisionDemo3,
});

miniApps.push({
  name: "coin-game",
  symbol: "🪙",
  appId: "coin-game",
  // type: "experience",
  app: coinGame,
});

miniApps.push({
  name: "path-physics",
  symbol: "🧪",
  appId: "path-physics",
  app: pathPhysicsDemo,
  tags: ["not-working"],
});

miniApps.push({
  name: "transform-heirachy-demo",
  symbol: "⧉",
  appId: "transform-heirachy-demo",
  app: transformHeirachyDemo,
  tags: ["transforms", "heirachy"],
});


miniApps.push({
  name: "noise-1",
  symbol: "░ ₁",
  appId: "noise-1",
  app: noise1,
  tags: ["noise", "white-noise", "book-of-shaders"]
});

miniApps.push({
  name: "noise-1-gpu",
  symbol: "▓ ₁",
  appId: "noise-1-gpu",
  app: noise1Gpu,
  tags: ["noise", "white-noise", "gpu", "book-of-shaders"]
});


miniApps.push({
  name: "noise-2",
  symbol: "░ ₂",
  appId: "noise-2",
  app: noise2,
  tags: ["noise", "perlin-noise", "book-of-shaders"]
});

miniApps.push({
  name: "noise-2-gpu",
  symbol: "▓ ₂",
  appId: "noise-2-gpu",
  app: noise2Gpu,
  tags: ["noise", "perlin-noise", "gpu", "book-of-shaders"]
});


miniApps.push({
  name: "noise-3",
  symbol: "░ ₃",
  appId: "noise-3",
  app: noise3,
  tags: ["noise", "fractal-brownian-motion", "book-of-shaders"]
});

miniApps.push({
  name: "noise-4",
  symbol: "░ ₄",
  appId: "noise-4",
  app: noise4,
  tags: ["noise", "patterns", "book-of-shaders"]
});


miniApps.push({
  name: "noise-4-gpu",
  symbol: "▓ ₄",
  appId: "noise-4-gpu",
  app: noise4Gpu,
  tags: ["noise", "patterns", "gpu", "book-of-shaders"]
});

miniApps.push({
  name: "noise-5",
  symbol: "░ ₅",
  appId: "noise-5",
  app: noise5,
  tags: ["noise", "voronoi-noise", "book-of-shaders"]
})

miniApps.push({
  name: "project-template",
  symbol: "📦",
  appId: "project-template",
  controls: [["nothing", "nothing to see or do here"]],
  app: projectTemplate,
});

export default miniApps;
