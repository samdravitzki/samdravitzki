import System from "../System/System";
import { Trigger } from "../Trigger/Trigger";
import { TriggerBuilder } from "../Trigger/TriggerBuilder";

export type EngineContext<
  EventMap extends Record<PropertyKey, any> = {},
  StateMap extends Record<PropertyKey, any> = {},
> = {
  triggerBuilder: TriggerBuilder<EventMap, StateMap>;
  registerSystem: <Event extends keyof EventMap>(
    name: string,
    trigger: Trigger<EventMap, StateMap, Event>,
    system: System<EventMap, StateMap, Event>,
  ) => void;
};

export type Part<
  PartEventMap extends Record<PropertyKey, any> = {},
  EngineStateMap extends Record<PropertyKey, any> = {},
> = (context: EngineContext<PartEventMap, EngineStateMap>) => void;

