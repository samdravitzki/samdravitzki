import { MiniApp } from "../mini-app";
import pong from "./pong-game";

export const miniApp: MiniApp = {
  name: "pong",
  symbol: "🎾",
  appId: "pong",
  controls: [["move paddle", "mouse"]],
  createdAt: 1717911534000,
  app: pong,
};
