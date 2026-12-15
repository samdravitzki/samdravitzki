import { MiniApp } from "../mini-app";
import shifter from "./shifter";

export const miniApp: MiniApp = {
  name: "shifter",
  type: "experience",
  symbol: "🕹️",
  appId: "shifter",
  tags: ["input"],
  controls: [["move", "wasd or arrow keys"]],
  createdAt: 1774341559000,
  app: shifter,
};
