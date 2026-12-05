/**
 * Transform itterable into itterable that loops forever. When the supplied
 * itterable raches the final value it will start again from the initial value
 * @param iterable 
 */
export function* loop<T>(iterable: Iterable<T>) {
    const cache = [];

    for (const item of iterable) {
        cache.push(item);
        yield item;
    }

    while (true) {
        yield* cache;
    }
}