import { MiniApp } from "../mini-app";
import noise1Gpu from "./noise-1-gpu";

export const miniApp: MiniApp = {
  name: "noise-1-gpu",
  symbol: "▓ ₁",
  appId: "noise-1-gpu",
  app: noise1Gpu,
  createdAt: 1797176361000,
  tags: ["noise", "white-noise", "gpu", "book-of-shaders"],
};
