import cursorActions from "./cursor-actions";

export const miniApp = {
  name: "cursor-actions",
  symbol: "🖱️",
  appId: "cursor-actions",
  controls: [["interact", "click + drag"]],
  tags: ["input"],
  app: cursorActions,
}