import snake from "./snake-game";

export const miniApp = {
  name: "snake",
  symbol: "🐍",
  appId: "snake",
  controls: [["move", "wasd or arrow keys"]],
  app: snake,
}