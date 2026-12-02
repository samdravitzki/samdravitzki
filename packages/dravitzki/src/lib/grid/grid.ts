
/**
 * Returns an iterator for grid coordinates for a grid of the supplied size
 * @param sizeX The width of the grid
 * @param sizeY The height of the grid
 */
export function* grid(sizeX: number, sizeY: number): Generator<[number, number]> {
    for (let j = 0; j < sizeY; j++) {
        for (let i = 0; i < sizeX; i++) {
            yield [i, j];
        }
    }
}