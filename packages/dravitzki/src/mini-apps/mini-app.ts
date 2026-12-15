export type MiniApp = {
  name: string;
  symbol: string;
  appId: string;
  type?: "experience" | "experiment/test/study";
  controls?: [string, string][];
  tags?: string[];
  createdAt: number;
  app: (parent: HTMLElement) => {
    run: () => void;
    stop: () => void;
  };
};
