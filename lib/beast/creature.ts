import { type Body, type Coat, type Comb, Fur, toWorld } from "./fur";
import { between, clamp, lerp, type Point, Spring } from "./maths";

const INK = "#170b2e";
const TAU = Math.PI * 2;

type Look = {
  hairs: number;
  coat: Coat;
  /** Eyes in body units: x, y and radius. */
  eyes: [number, number, number][];
  mouth?: boolean;
  legs?: string;
};

/** Something furry with eyes. The star, its copy and its team are all these. */
class Creature implements Body {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  rx = 1;
  ry = 1;
  /** Height off the floor, and how fast it's changing. */
  hop = 0;
  hopSpeed = 0;
  open = new Spring(0, 190, 15);
  squash = new Spring(0, 170, 8);
  leaning = new Spring(0, 60, 7);
  gaze: Point = { x: 0, y: 0 };
  asleep = false;
  /** 0 is unimpressed, 1 is having its fur stroked. */
  bliss = 0;
  private blink = 0;
  private nextBlink = between(1, 4);
  readonly fur: Fur;

  constructor(readonly look: Look) {
    this.fur = new Fur(look.hairs, look.coat);
  }

  get lean() {
    return this.leaning.value * this.rx;
  }

  jump(speed: number) {
    if (this.hop <= 0) this.hopSpeed = speed;
  }

  /** Stands the creature at `x` on `floor`, `size` pixels in radius. */
  step(
    dt: number,
    at: { x: number; floor: number; size: number },
    time: number,
    lookAt: Point,
    comb?: Comb,
  ) {
    this.open.step(dt);
    this.squash.step(dt);
    this.leaning.step(dt);
    this.hopSpeed -= 2600 * dt;
    this.hop += this.hopSpeed * dt;
    if (this.hop <= 0) {
      if (this.hopSpeed < -260) this.squash.speed += 3.2;
      this.hop = 0;
      this.hopSpeed = 0;
    }
    const breath = Math.sin(time * (this.asleep ? 1.3 : 2.4)) * 0.018;
    const flat = clamp(this.squash.value, -0.4, 0.5) + breath;
    const { x, y } = this;
    this.rx = at.size * (1 + flat * 0.6);
    this.ry = at.size * 1.04 * (1 - flat);
    this.x = at.x;
    this.y = at.floor - this.legs - this.ry * 0.97 - this.hop;
    if (dt > 0 && x) {
      this.vx = clamp((this.x - x) / dt, -900, 900);
      this.vy = clamp((this.y - y) / dt, -900, 900);
    }
    const ease = 1 - Math.exp(-dt * 12);
    this.gaze.x = lerp(this.gaze.x, lookAt.x, ease);
    this.gaze.y = lerp(this.gaze.y, lookAt.y, ease);
    this.nextBlink -= dt;
    if (this.nextBlink < 0) {
      this.blink = 1;
      this.nextBlink = between(1.6, 5);
    }
    this.blink = Math.max(0, this.blink - dt * 6);
    this.fur.step(dt, this, time * 1.7, comb);
  }

  get legs() {
    return this.look.legs ? this.ry * 0.42 : this.ry * 0.06;
  }

  get mouth(): Point {
    return toWorld(this, 0, 0.24);
  }

  get crown(): Point {
    return toWorld(this, 0, -1);
  }

  contains({ x, y }: Point) {
    return Math.hypot((x - this.x) / this.rx, (y - this.y) / this.ry) < 1.12;
  }

  draw(ctx: CanvasRenderingContext2D) {
    this.drawShadow(ctx);
    if (this.look.legs) this.drawLegs(ctx, this.look.legs);
    ctx.fillStyle = this.look.coat.dark;
    ctx.beginPath();
    ctx.ellipse(this.x + this.lean / 2, this.y, this.rx, this.ry, 0, 0, TAU);
    ctx.fill();
    this.fur.draw(ctx, this);
    if (this.look.mouth) this.drawMouth(ctx);
    this.drawEyes(ctx);
  }

  private drawShadow(ctx: CanvasRenderingContext2D) {
    const floor = this.y + this.ry * 0.97 + this.legs + this.hop;
    const shrink = 1 / (1 + this.hop / this.ry);
    ctx.fillStyle = "rgb(12 4 48 / 0.32)";
    ctx.beginPath();
    ctx.ellipse(
      this.x,
      floor + this.ry * 0.05,
      this.rx * 1.12 * shrink,
      this.ry * 0.12 * shrink,
      0,
      0,
      TAU,
    );
    ctx.fill();
  }

  private drawLegs(ctx: CanvasRenderingContext2D, colour: string) {
    const top = this.y + this.ry * 0.7;
    const foot = this.y + this.ry * 0.97 + this.legs;
    ctx.strokeStyle = colour;
    ctx.fillStyle = colour;
    ctx.lineCap = "round";
    ctx.lineWidth = this.rx * 0.13;
    for (const side of [-1, 1]) {
      const hip = this.x + side * this.rx * 0.36;
      const ankle = this.x + side * this.rx * 0.42;
      ctx.beginPath();
      ctx.moveTo(hip, top);
      ctx.lineTo(ankle, foot - this.rx * 0.06);
      ctx.stroke();
      ctx.beginPath();
      for (const toe of [-0.16, 0.04, 0.24]) {
        ctx.moveTo(ankle, foot - this.rx * 0.07);
        ctx.lineTo(ankle + (toe + side * 0.05) * this.rx, foot);
      }
      ctx.stroke();
    }
  }

  private drawMouth(ctx: CanvasRenderingContext2D) {
    const { x, y } = toWorld(this, 0, 0.13);
    const open = clamp(this.open.value, 0, 1.15);
    const wide = this.rx * (0.5 + open * 0.1);
    const drop = this.ry * (0.07 + open * 0.68);
    const lift = this.ry * (0.1 * (1 - open));
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - wide, y - lift);
    ctx.quadraticCurveTo(x, y + lift * 1.6, x + wide, y - lift);
    ctx.bezierCurveTo(
      x + wide * 0.98,
      y + drop * 1.15,
      x - wide * 0.98,
      y + drop * 1.15,
      x - wide,
      y - lift,
    );
    ctx.fillStyle = "#3a0626";
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = "#ff5d8f";
    ctx.beginPath();
    ctx.ellipse(
      x + wide * 0.08,
      y + drop * 0.95,
      wide * 0.6,
      drop * 0.42,
      0,
      0,
      TAU,
    );
    ctx.fill();
    ctx.fillStyle = "#fffbe9";
    const teeth = [-0.72, -0.38, -0.02, 0.36, 0.7];
    teeth.forEach((at, i) => {
      const w = wide * [0.24, 0.3, 0.34, 0.28, 0.24][i];
      const h = this.ry * [0.13, 0.2, 0.15, 0.22, 0.12][i];
      const top = y - lift + lift * 2 * (1 - at * at) - this.ry * 0.06;
      ctx.beginPath();
      ctx.roundRect(x + at * wide - w / 2, top, w, h, w * 0.35);
      ctx.fill();
    });
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = this.rx * 0.03;
    ctx.beginPath();
    ctx.moveTo(x - wide * 1.04, y - lift * 1.1);
    ctx.quadraticCurveTo(x, y + lift * 1.6, x + wide * 1.04, y - lift * 1.1);
    ctx.stroke();
  }

  drawEyes(ctx: CanvasRenderingContext2D) {
    const closed = this.asleep
      ? 1
      : Math.max(this.bliss, Math.sin(this.blink * Math.PI));
    for (const [u, v, r] of this.look.eyes) {
      const { x, y } = toWorld(this, u, v);
      const radius = r * this.rx;
      ctx.fillStyle = "rgb(23 11 46 / 0.35)";
      ctx.beginPath();
      ctx.arc(x, y + radius * 0.1, radius * 1.1, 0, TAU);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, TAU);
      ctx.fillStyle = "#fff";
      ctx.fill();
      ctx.clip();
      const dx = this.gaze.x - x;
      const dy = this.gaze.y - y;
      const far = Math.hypot(dx, dy) || 1;
      const roll = Math.min(far / (radius * 4), 1) * radius * 0.48;
      const px = x + (dx / far) * roll;
      const py = y + (dy / far) * roll;
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(px, py, radius * 0.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(px - radius * 0.17, py - radius * 0.19, radius * 0.15, 0, TAU);
      ctx.fill();
      if (closed > 0.02) {
        // The lid is the same fur colour, closing from the top.
        ctx.fillStyle = this.look.coat.base;
        ctx.fillRect(
          x - radius,
          y - radius,
          radius * 2,
          radius * 2 * Math.min(1, closed),
        );
      }
      ctx.restore();
      if (closed > 0.9) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = radius * 0.14;
        ctx.beginPath();
        ctx.arc(x, y - radius * 0.25, radius * 0.72, 0.5, Math.PI - 0.5);
        ctx.stroke();
      }
    }
  }
}

export { Creature, INK };
