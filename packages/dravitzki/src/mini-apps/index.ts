import { MiniApp } from "./mini-app";

// Glob imports are a vite specific feature (https://vite.dev/guide/features#glob-import)
const modules = import.meta.glob("./*/index.ts");

export const miniApps: MiniApp[] = await Promise.all(
  Object.keys(modules).map(async (path) => {
    const module = (await modules[path]()) as { miniApp: MiniApp };
    return module.miniApp;
  }),
);
