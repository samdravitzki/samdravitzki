import { MiniApp } from "../mini-app";
import clickNDragInput from "./click-n-drag-input";

export const miniApp: MiniApp = {
  name: "click-n-drag-input",
  symbol: "〰️",
  appId: "click-n-drag-input",
  app: clickNDragInput,
  createdAt: 1798168215765,
  controls: [["mouse", "click + drag"]],
  tags: ["input"],
};
