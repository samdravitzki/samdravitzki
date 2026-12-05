import p5 from 'p5';
import { Bounds, Part, State } from "@dravitzki/dufus-engine";
import { BindingParams, Pane, } from 'tweakpane';

type StateTweakerPart<StateMap extends Record<PropertyKey, any>> = Part<{
    setup: void
}, StateMap>;

type StateBinding<StateMap extends Record<PropertyKey, any>> = {
    key: keyof StateMap,
    params?: BindingParams
}

type StateTweakerPartOptions<StateMap extends Record<PropertyKey, any>> = {
    title?: string;
    bindings: StateBinding<StateMap>[]
}

export function stateTweaker<
    StateMap extends Record<PropertyKey, any>
>(options: StateTweakerPartOptions<StateMap>): StateTweakerPart<StateMap> {
    return ({ registerSystem, triggerBuilder }) => {
        registerSystem(
            "setup-tweaker-ui",
            triggerBuilder.on("setup"),
            (world, resources, state, emitter) => {
                const p = resources.get<p5>("p5");
                const canvasBounds = resources.get<Bounds>("canvas-bounds");

                const tweakPaneContainer = p.createDiv();
                tweakPaneContainer.position(0, canvasBounds.max.y + 24, "absolute");
                tweakPaneContainer.style("width", canvasBounds.width + "px");

                const pane = new Pane({
                    container: tweakPaneContainer.elt,
                    title: options.title,
                });

                type BindableState = {
                    [K in keyof typeof state]: (typeof state)[K] extends State<infer U>
                    ? U
                    : never;
                };

                const bindableState = Object.fromEntries(
                    Object.entries(state).map(([key, state]) => [key, state.value]),
                ) as BindableState;

                const proxiedBindableState = new Proxy(bindableState, {
                    set(
                        target,
                        prop: keyof BindableState,
                        value: BindableState[typeof prop],
                    ) {
                        state[prop].setValue(value as StateMap[typeof prop]);
                        target[prop] = value;
                        return true;
                    },
                });

                for (const binding of options.bindings) {
                    const bindingKey = binding.key;
                    pane.addBinding(proxiedBindableState, bindingKey, binding.params)
                }

                return () => pane.dispose();
            },
        );
    }
}
