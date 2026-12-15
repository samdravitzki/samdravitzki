import { MiniApp } from "../mini-app";
import snake from "./snake-game";

export const miniApp: MiniApp = {
  name: "snake",
  symbol: "🐍",
  appId: "snake",
  controls: [["move", "wasd or arrow keys"]],
  createdAt: 1717830468000,
  app: snake,
};
