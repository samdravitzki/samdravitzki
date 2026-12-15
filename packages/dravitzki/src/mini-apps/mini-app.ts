// import * as miniApps from '.'

const app = await import('./animation-demo')

export default app.miniApp;

const miniApps = import.meta.glob('./*/index.ts');

console.log(miniApps);


// export type MiniApp = {
//   name: string;
//   symbol: string;
//   appId: string;
//   type?: "experience" | "experiment/test/study";
//   controls?: [string, string][];
//   tags?: string[];
//   app: (parent: HTMLElement) => {
//     run: () => void;
//     stop: () => void;
//   };
// };