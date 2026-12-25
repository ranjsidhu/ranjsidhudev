import { clamp, lerp, type Point } from "./maths";

/** Where a body is, how big it is, and how it's moving. */
type Body = Point & {
  rx: number;
  ry: number;
  lean: number;
  vx: number;
  vy: number;
};

/** A hand moving through the fur. */
type Comb = Point & { vx: number; vy: number; reach: number };

type Coat = { dark: string; base: string; light: string };

const BANDS = 26;
const SHADES = 4;

const channels = (hex: string) =>
  [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

const mix = (a: string, b: string, t: number) => {
  const to = channels(b);
  return `rgb(${channels(a)
    .map((c, i) => Math.round(lerp(c, to[i] ?? c, t)))
    .join(" ")})`;
};

/** Half the width of the body at height `v`, from -1 at the top to 1. */
const widthAt = (v: number) =>
  Math.sqrt(Math.max(0, 1 - v * v)) * (1 + 0.16 * v);

const toWorld = (body: Body, u: number, v: number): Point => ({
  x: body.x + u * body.rx + (body.lean * (1 - v)) / 2,
  y: body.y + v * body.ry,
});

/** A coat of hair. Every hair is a root on the body and a tip on a spring. */
class Fur {
  private u: Float32Array;
  private v: Float32Array;
  private length: Float32Array;
  private tipX: Float32Array;
  private tipY: Float32Array;
  private speedX: Float32Array;
  private speedY: Float32Array;
  private starts: number[] = [];
  private colours: string[] = [];
  /** Draw every nth hair, for slower machines. */
  thin = 1;

  constructor(
    readonly count: number,
    coat: Coat,
  ) {
    const hairs = Array.from({ length: count }, () => {
      const v = clamp(Math.random() * 2.04 - 1.02, -1, 1);
      // More hair towards the edges, where the outline needs it.
      const across = Math.random() * 2 - 1;
      const side = Math.sign(across) * Math.abs(across) ** 0.8;
      const band = Math.min(BANDS - 1, Math.floor(((v + 1) / 2) * BANDS));
      const shade = Math.floor(Math.random() * SHADES);
      return { u: side * widthAt(v), v, band, shade };
    });
    // Lowest first, so the hair above hangs over the hair below.
    hairs.sort((a, b) => b.band - a.band || a.shade - b.shade);
    this.u = Float32Array.from(hairs, (h) => h.u);
    this.v = Float32Array.from(hairs, (h) => h.v);
    this.length = Float32Array.from(hairs, () => 0.2 + Math.random() * 0.2);
    this.tipX = new Float32Array(count);
    this.tipY = new Float32Array(count);
    this.speedX = new Float32Array(count);
    this.speedY = new Float32Array(count);
    let last = -1;
    hairs.forEach(({ band, shade }, i) => {
      const key = band * SHADES + shade;
      if (key === last) return;
      last = key;
      this.starts.push(i);
      const height = 1 - band / BANDS;
      const tone = clamp(
        height * 0.62 + (shade / (SHADES - 1)) * 0.5 - 0.06,
        0,
        1,
      );
      this.colours.push(
        tone < 0.5
          ? mix(coat.dark, coat.base, tone * 2)
          : mix(coat.base, coat.light, tone * 2 - 1),
      );
    });
  }

  step(dt: number, body: Body, wind: number, comb?: Comb) {
    const { u, v, tipX, tipY, speedX, speedY, length } = this;
    const size = (body.rx + body.ry) / 2;
    const reach = comb?.reach ?? 0;
    for (let i = 0; i < this.count; i++) {
      const long = length[i] * size;
      const outX = u[i] * 0.85 + Math.sin(wind + v[i] * 5 + u[i] * 3) * 0.07;
      const outY = v[i] * 0.55 + 0.42;
      const pull = 90;
      let ax = (outX * long - tipX[i]) * pull - body.vx * 5;
      let ay = (outY * long - tipY[i]) * pull - body.vy * 5;
      if (comb) {
        const dx = body.x + u[i] * body.rx - comb.x;
        const dy = body.y + v[i] * body.ry - comb.y;
        const near = 1 - (dx * dx + dy * dy) / (reach * reach);
        if (near > 0) {
          ax += comb.vx * near * 26;
          ay += comb.vy * near * 26;
        }
      }
      speedX[i] = (speedX[i] + ax * dt) * (1 - 7 * dt);
      speedY[i] = (speedY[i] + ay * dt) * (1 - 7 * dt);
      tipX[i] += speedX[i] * dt;
      tipY[i] += speedY[i] * dt;
      const stretched = Math.hypot(tipX[i], tipY[i]);
      if (stretched > long * 1.25) {
        tipX[i] *= (long * 1.25) / stretched;
        tipY[i] *= (long * 1.25) / stretched;
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D, body: Body) {
    const { u, v, tipX, tipY } = this;
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(
      1.1,
      Math.sqrt((body.rx * body.ry) / this.count) * 1.15 * Math.sqrt(this.thin),
    );
    for (let s = 0; s < this.starts.length; s++) {
      const end = this.starts[s + 1] ?? this.count;
      ctx.strokeStyle = this.colours[s];
      ctx.beginPath();
      for (let i = this.starts[s]; i < end; i += this.thin) {
        const x = body.x + u[i] * body.rx + (body.lean * (1 - v[i])) / 2;
        const y = body.y + v[i] * body.ry;
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(
          x + tipX[i] * 0.62,
          y + tipY[i] * 0.34,
          x + tipX[i],
          y + tipY[i],
        );
      }
      ctx.stroke();
    }
  }
}

export { type Body, type Coat, type Comb, Fur, toWorld, widthAt };
