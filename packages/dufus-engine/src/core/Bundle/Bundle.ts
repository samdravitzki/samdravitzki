import Component from "../Component/Component";

/**
 * Used to make the process of adding components and entities into the world easier allowing
 * you to bundle common components together and associate them with an entity. When a bundle
 * is used with the `bundle` factory the process becomes even easier
 *
 * Based on the same concept that exists in bevy https://bevy-cheatbook.github.io/programming/bundle.html
 */
type Bundle = {
  components: Component[];
  children?: Bundle[];
};

/**
 * A convinience factory used to make creating bundles easier
 *
 * Here 'bundle' is the verb, while the type 'Bundle' is the noun
 */
export function bundle(componentInfo: Component[]): Bundle {
  const components = componentInfo.map<Component>((info) => {
    return info;
  });

  const bun: Bundle = { components };

  return bun;
}

export default Bundle;
