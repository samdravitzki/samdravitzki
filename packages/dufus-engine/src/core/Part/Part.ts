import System from "../System/System";
import { Trigger } from "../Trigger/Trigger";
import { TriggerBuilder } from "../Trigger/TriggerBuilder";

export type EngineContext<
  EventMap extends Record<string, unknown> = {},
  StateMap extends Record<string, unknown> = {},
> = {
  triggerBuilder: TriggerBuilder<EventMap, StateMap>;
  registerSystem: <Event extends keyof EventMap>(
    name: string,
    trigger: Trigger<EventMap, StateMap, Event>,
    system: System<EventMap, StateMap, Event>,
  ) => void;
};

export type PartFactory<
  EngineEventMap extends Record<string, unknown>,
  EngineStateMap extends Record<string, unknown>,
  Options extends Record<string, unknown>,
  PartEventMap extends Partial<EngineEventMap>,
  PartStateMap extends Partial<EngineStateMap>,
> = (options: Options) => Part<PartEventMap, PartStateMap>

export type Part<
  PartEventMap extends Record<string, unknown> = {},
  EngineStateMap extends Record<string, unknown> = {},
> = (context: EngineContext<PartEventMap, EngineStateMap>) => void;

// export type PartInstaller<
//   Envgine 
//   Options extends Record<string, unknown>,
//   PartEventMap extends Partial<EngineEventMap>,
//   PartStateMap extends Partial<EngineStateMap>,
//   > = 

// TODO: Minimise the amount of default = {} type exists. 
// As it makes it harder to debug the types. Only the toplevel
// interface should have it if needed
