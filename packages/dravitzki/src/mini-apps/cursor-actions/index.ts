import { MiniApp } from "../mini-app";
import cursorActions from "./cursor-actions";

export const miniApp: MiniApp = {
  name: "cursor-actions",
  symbol: "🖱️",
  appId: "cursor-actions",
  controls: [["interact", "click + drag"]],
  tags: ["input"],
  createdAt: 1780181332000,
  app: cursorActions,
};
