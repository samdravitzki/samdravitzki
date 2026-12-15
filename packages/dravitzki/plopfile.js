export default function (plop) {
  plop.setHelper("split", (text, separator) => {
    if (typeof text !== "string" || text.length === 0) {
      return [];
    }

    const delimeter = separator || ",";
    return text.split(delimeter).map((s) => s.trim());
  });

  plop.setHelper("timestamp", () => Date.now());

  plop.setGenerator("mini-app", {
    description: "Create a new dufus engine mini-app with basic skeleton",
    prompts: [
      {
        type: "input",
        name: "name",
        message: "What is the name of this mini-app?",
      },
      {
        type: "input",
        name: "description",
        message: "Describe its purpose...",
      },
      {
        type: "input",
        name: "symbol",
        message: "And set a cool symbol for the mini-app...",
      },
      {
        type: "input",
        name: "bgColor",
        message: "The canvas needs a background color (hex)",
      },
      {
        type: "input",
        name: "tags",
        message: "Any tags? (comma separated)",
      },
      {
        type: "confirm",
        name: "confirm",
        message: "Lock it in?",
      },
    ],
    actions: [
      {
        type: "add",
        templateFile: "templates/mini-app-template/mini-app-template.hbs",
        path: "src/mini-apps/{{ kebabCase name }}/{{ kebabCase name }}.ts",
      },
      {
        type: "add",
        templateFile: "templates/mini-app-template/README.hbs",
        path: "src/mini-apps/{{ kebabCase name }}/README.md",
      },
      {
        type: "add",
        templateFile: "templates/mini-app-template/index.hbs",
        path: "src/mini-apps/{{ kebabCase name }}/index.ts",
      },
    ],
  });
}
