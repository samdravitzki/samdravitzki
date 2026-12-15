import pong from "./pong-game";

export const miniApp = {
  name: "pong",
  symbol: "🎾",
  appId: "pong",
  controls: [["move paddle", "mouse"]],
  app: pong,
};