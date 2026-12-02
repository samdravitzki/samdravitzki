
type GridItterationPattern = "top-to-bottom" | "random" | "zig-zag" | "diagonal";

/**
 * Returns an iterator for grid coordinates for a grid of the supplied size
 * @param sizeX The width of the grid
 * @param sizeY The height of the grid
 */
export function* grid(sizeX: number, sizeY: number, pattern: GridItterationPattern = "top-to-bottom"): Generator<[number, number]> {

    if (pattern === "top-to-bottom") {
        for (let j = 0; j < sizeY; j++) {
            for (let i = 0; i < sizeX; i++) {
                yield [i, j];
            }
        }
    }

    if (pattern === "random") {
        const coordinates: [number, number][] = [];
        for (let j = 0; j < sizeY; j++) {
            for (let i = 0; i < sizeX; i++) {
                coordinates.push([i, j]);
            }
        }

        while (coordinates.length > 0) {
            const index = Math.floor(Math.random() * coordinates.length);
            const randomCoord = coordinates.splice(index, 1)[0];
            yield randomCoord;
        }
    }

    if (pattern === "zig-zag") {
        for (let j = 0; j < sizeY; j++) {
            if (j % 2 === 0) {
                for (let i = 0; i < sizeX; i++) {
                    yield [i, j];
                }
            } else {
                for (let i = sizeX - 1; i >= 0; i--) {
                    yield [i, j];
                }
            }
        }
    }

    if (pattern == "diagonal") {
        for (let diagonal = 0; diagonal < sizeX + sizeY - 1; diagonal++) {
            const startRow = Math.max(0, diagonal - (sizeX - 1));
            const endRow = Math.min(diagonal, sizeY - 1);
            for (let row = startRow; row <= endRow; row++) {
                yield [diagonal - row, row];
            }
        }
    }

}