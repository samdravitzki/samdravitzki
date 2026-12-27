export type VectorShape = {
  x: number;
  y: number;
};

/**
 * Describes a point in two-dimentional space
 */
export default class Vector {
  readonly x: number;
  readonly y: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  static create(vectorShape: VectorShape): Vector;
  static create(x: number, y: number): Vector;
  static create(x: number): Vector;
  static create(xOrVectorShape: number | VectorShape, y?: number) {
    if (typeof xOrVectorShape === "object") {
      const vectorShape = xOrVectorShape;
      return new Vector(vectorShape.x, vectorShape.y);
    }

    const x = xOrVectorShape;

    if (y === undefined) {
      return new Vector(x, x);
    }

    return new Vector(x, y);
  }

  equals(other: Vector): boolean {
    return this.x === other.x && this.y === other.y;
  }

  plus(other: Vector): Vector {
    return new Vector(this.x + other.x, this.y + other.y);
  }

  minus(other: Vector): Vector {
    return new Vector(this.x - other.x, this.y - other.y);
  }

  scale(scalar: number): Vector {
    return new Vector(this.x * scalar, this.y * scalar);
  }

  times(other: Vector): Vector {
    return new Vector(this.x * other.x, this.y * other.y);
  }

  floor(): Vector {
    return new Vector(Math.floor(this.x), Math.floor(this.y));
  }

  fract(): Vector {
    return this.minus(this.floor());
  }

  /**
   * Return the distance between two points
   * @param other
   * @returns a scalar value
   */
  distance(other: Vector): number {
    const distanceX = this.x - other.x;
    const distanceY = this.y - other.y;

    // Just a little bit of the Pythagorean theorem
    return Math.sqrt(Math.pow(distanceX, 2) + Math.pow(distanceY, 2));
  }

  length(): number {
    return Math.sqrt(Math.pow(this.x, 2) + Math.pow(this.y, 2));
  }

  normal(): Vector {
    return Vector.create(-this.y, this.x);
  }

  normalised(): Vector {
    if (this.x === 0 && this.y === 0) {
      return Vector.create(0);
    }

    return new Vector(this.x / this.length(), this.y / this.length());
  }

  /**
   * Return the dot product of this vector and the supplied vector
   * @param other
   * @returns the dot product
   */
  dot(other: Vector): number {
    return this.x * other.x + this.y * other.y;
  }

  /**
   * Return a new vector of this vector reflected around
   * a supplied normal vector
   *
   * From https://math.stackexchange.com/questions/13261/how-to-get-a-reflection-vector
   * I do not understand how this maths works
   *
   * This looks worth reading to learn more https://chicio.medium.com/how-to-calculate-the-reflection-vector-7f8cab12dc42
   */
  reflect(normal: Vector): Vector {
    return this.minus(normal.scale(this.dot(normal) * 2));
  }

  /**
   * Calculate the angle of a vector with respect to the x axis
   *
   * The angle is returned in radians
   * @returns angle [0, 2ℼ]
   */
  angle(): number {
    return (Math.atan2(this.y, this.x) + 2 * Math.PI) % (2 * Math.PI);
  }

  /**
   * Return a new vector that is a linear interpolation between two vectors
   * @param start The starting vector
   * @param end The ending vector
   * @param t The interpolation factor (0 to 1)
   * @returns The interpolated vector
   */
  static lerp(start: Vector, end: Vector, t: number): Vector {
    return start.plus(end.minus(start).scale(t));
  }

  toString() {
    return `(${this.x}, ${this.y})`;
  }
}
