import { MiniApp } from "../mini-app";
import noise2Gpu from "./noise-2-gpu";

export const miniApp: MiniApp = {
  name: "noise-2-gpu",
  symbol: "▓ ₂",
  appId: "noise-2-gpu",
  app: noise2Gpu,
  createdAt: 1797266202000,
  tags: ["noise", "perlin-noise", "gpu", "book-of-shaders"],
};
