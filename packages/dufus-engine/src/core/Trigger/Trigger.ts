/**
 * Converts
 * type StateMap = {
 *   status: "idle" | "running";
 *   count: number;
 *   mode: "auto" | "manual";
 * };
 *
 * to
 *
 * {
 *  state: "status";
 *  value: "idle" | "running";
 * } | {
 *  state: "count";
 *  value: number;
 * } | ...
 *
 *
 */
type StateValuePairs<StateMap extends Record<PropertyKey, any>> = {
  [StateKey in keyof StateMap]: {
    state: StateKey;
    value: StateMap[StateKey];
  };
}[keyof StateMap];

export type TriggerCondition<StateMap extends Record<PropertyKey, any>> =
  | (StateValuePairs<StateMap> & {
    type: "on";
    transition: "enter" | "exit";
  })
  | (StateValuePairs<StateMap> & {
    type: "when";
  });

export type Trigger<
  EventMap extends Record<PropertyKey, any>,
  StateMap extends Record<PropertyKey, any>,
  Event extends keyof EventMap,
> = {
  event: Event;
} & {
  condition?: TriggerCondition<StateMap>;
};
