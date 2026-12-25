import { component } from "../core/Component/Component";
import { EntityId } from "../core/Entity/Entity";
import World from "../core/World/World";

export const ChildOf = component<{ parentId: string }>({ name: "child-of" });

export function* getAncestors(world: World, entityId: string) {
  let currentEntityId = entityId;

  while (true) {
    const entity = world.entity(currentEntityId);
    const parent = entity.getComponent(ChildOf);

    if (!parent) {
      break;
    }

    yield parent.componentData.parentId;
    currentEntityId = parent.componentData.parentId;
  }
}

/**
 * Find all children of an entity
 *
 * Much slower than getting ancestors because the ajacency list
 * has be built first. While getAncestors is much quicker because
 * each child component directly references its parent via the ChildOf
 * component.
 */
export function* getDecendants(world: World, entityId: string) {
  const parentToChildren = new Map<EntityId, EntityId[]>();

  // Itterate of every child building an ajacency map linking each
  // parent to its children
  for (const [childId, childOf] of world.query(["entity-id", ChildOf])) {
    const parentId = childOf.componentData.parentId;

    const children = parentToChildren.get(parentId) ?? [];

    parentToChildren.set(parentId, [...children, childId]);
  }

  // breath first search over the ajacency list to find decendents
  const queue = [entityId];
  const explored = [entityId];

  while (queue.length > 0) {
    const parentId = queue.shift()!; // Can assert because of while loop condition

    const children = parentToChildren.get(parentId) ?? [];

    for (const child of children) {
      if (!explored.includes(child)) {
        explored.push(child);
        queue.push(child);
        yield child;
      }
    }
  }
}
