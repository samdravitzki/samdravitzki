import { MiniApp } from "../mini-app";
import drums from "./drums";

export const miniApp: MiniApp = {
  name: "drums",
  type: "experience",
  symbol: "🥁",
  appId: "drums",
  controls: [["hit drum", "any key"]],
  createdAt: 1740650605000,
  app: drums,
};
