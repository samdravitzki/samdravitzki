

/**
 * Convert iterable into batches of a specified size
 * @param iterable 
 * @param batchSize 
 */
export function* batch<T>(iterable: Iterable<T>, batchSize: number) {
    let batch: T[] = [];

    for (const item of iterable) {
        batch.push(item);
        if (batch.length === batchSize) {
            yield batch;
            batch = [];
        }
    }

    if (batch.length > 0) {
        yield batch;

    }
}