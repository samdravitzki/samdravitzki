

type Engine = {
  run: () => void;
  stop: () => void;
}

export type MiniApp = (parent: HTMLElement) => Engine;

export type MiniAppInfo = {
  name: string;
  symbol: string;
  appId: string;
  type?: "experience" | "experiment/test/study";
  controls?: [string, string][];
  tags?: string[];
  app: MiniApp;
};

const miniApps: MiniAppInfo[] = [];


export default miniApps;
