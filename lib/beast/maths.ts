type Point = { x: number; y: number };

const clamp = (n: number, low: number, high: number) =>
  Math.min(high, Math.max(low, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const between = (a: number, b: number) => a + Math.random() * (b - a);
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** A number on a spring: give it a target and it wobbles its way there. */
class Spring {
  speed = 0;
  target: number;

  constructor(
    public value: number,
    private stiffness = 120,
    private damping = 9,
  ) {
    this.target = value;
  }

  step(dt: number) {
    this.speed +=
      ((this.target - this.value) * this.stiffness -
        this.speed * this.damping) *
      dt;
    this.value += this.speed * dt;
  }
}

export { between, clamp, distance, lerp, type Point, Spring };
