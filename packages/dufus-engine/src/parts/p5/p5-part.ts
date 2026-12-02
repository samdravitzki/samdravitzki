import { Part } from "../../core/Part/Part";
import primitiveRendererSystem from "./primitive-renderer/primitive-renderer";
import createP5System, { CreateP5SystemOptions, P5Events } from "./p5-system";

type P5PartOptions = CreateP5SystemOptions

function p5Part(
  parent: HTMLElement,
  options: P5PartOptions = {},
) {
  const part: Part<P5Events> = ({ registerSystem, triggerBuilder }) => {
    registerSystem(
      "p5",
      triggerBuilder.on("init"),
      createP5System(parent, options),
    );
    registerSystem(
      "primitive-renderer",
      triggerBuilder.on("after-update"),
      primitiveRendererSystem,
    );
  };

  return part;
}

export default p5Part;
