import { miniApps } from "../../mini-apps";
import Page from "./Page";

function createMiniAppButton(name: string, symbol: string) {
  return `<button id="${name}-button" style="width: 72px;">${symbol}</button>`;
}

const homePage: Page = (container: HTMLElement, { navigate }) => {
  container.innerHTML = `
      <h1>dravitzki.com</h1>
      <p role="doc-subtitle">
        <i>Built by <b>Sam Dravitzki</b> <span class="emoji"></span></i>
      </p>
      <div
        style="display: flex; gap: 4px; flex-wrap: wrap; justify-content: center;"
      >
        ${miniApps
          .filter((appInfo) => appInfo.type === "experience")
          .map((appInfo) => createMiniAppButton(appInfo.name, appInfo.symbol))
          .join("")}
      </div>
      <h4>Experiments, Tests and Studies</h4>
      <div
        style="display: flex; flex-wrap: wrap; gap: 4px; justify-content: center;max-width: 720px;"
      >
        ${miniApps
          .toSorted((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
          .toReversed()
          .filter(
            (appInfo) =>
              appInfo.type === "experiment/test/study" || !appInfo.type,
          )
          .map((appInfo) => createMiniAppButton(appInfo.name, appInfo.symbol))
          .join("")}
      </div>
`;

  miniApps.forEach((miniApp) => {
    document
      .getElementById(`${miniApp.name}-button`)
      ?.addEventListener("click", () => {
        navigate(`/${miniApp.appId}`);
      });
  });
};

export default homePage;
