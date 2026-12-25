import { NOTES, TEAM } from "@/constants/foods";
import type { FoodId } from "@/types";
import { Creature, INK } from "./creature";
import type { Coat, Comb } from "./fur";
import { between, clamp, distance, lerp, type Point, Spring } from "./maths";

const TAU = Math.PI * 2;
const ORANGE: Coat = { dark: "#a8200f", base: "#ff6a13", light: "#ffc04d" };
const GREEN: Coat = { dark: "#0b4a33", base: "#19c37d", light: "#b6f59a" };
const HAIRS = { star: 5200, head: 1700, twin: 1500, small: 330 };

const FLY = 0.42;
const CHEW = 1.15;

/** Where the creature lives, in stage pixels. */
type Den = { left: number; top: number; width: number; height: number };

type Beat =
  | { type: "swallowed"; id: FoodId }
  | { type: "caught"; times: number }
  | { type: "unblocked"; times: number }
  | { type: "blocked"; name: string };

type Meal = { id: FoodId; from: Point; age: number };
type Paper = Point & { vx: number; vy: number; turn: number; spin: number };
type Crumb = Point & { vx: number; vy: number; life: number; colour: string };
type Mate = {
  name: string;
  body: Creature;
  /** Seconds until the next crate, or -1 once it has landed. */
  wait: number;
  /** How far above its head the crate still is; null when there isn't one. */
  crate: number | null;
};

type Paint = (ctx: CanvasRenderingContext2D, id: FoodId) => void;

const small = (colour: string, hairs = HAIRS.small) =>
  new Creature({
    hairs,
    coat: { dark: INK, base: colour, light: "#fffbe9" },
    eyes: [
      [-0.32, -0.2, 0.3],
      [0.34, -0.26, 0.36],
    ],
  });

/** Everything on the stage except the words. Knows nothing about React. */
class World {
  readonly star = new Creature({
    hairs: HAIRS.star,
    coat: ORANGE,
    eyes: [
      [-0.3, -0.36, 0.2],
      [0.25, -0.41, 0.27],
    ],
    mouth: true,
    legs: "#ff5d8f",
  });
  /** Everything it has swallowed so far. */
  readonly eaten = new Set<FoodId>();
  chapter: FoodId | null = null;
  pointer: Point = { x: 0, y: 0 };
  /** Food being dangled in front of it. */
  bait: Point | null = null;
  /** No hopping or shaking, for people who'd rather not. */
  calm = false;
  dark = 0;
  lampOn = true;
  caught = 0;
  unblocked = 0;

  private den: Den = { left: 0, top: 0, width: 800, height: 600 };
  private size = { width: 1200, height: 800 };
  private hand: Comb = { x: 0, y: 0, vx: 0, vy: 0, reach: 1 };
  private lastPointer: Point = { x: 0, y: 0 };
  private idle = 0;
  private time = 0;
  private queue: Meal[] = [];
  private meal: Meal | null = null;
  private growth = new Spring(0.6, 60, 7);
  private neck = new Spring(0, 90, 7);
  private stalk = new Spring(0, 90, 7);
  private hat = { height: 0, speed: 0, turn: 0 };
  private papers: Paper[] = [];
  /** Old CVs fade once it has moved on to something else. */
  private paperInk = 1;
  private crumbs: Crumb[] = [];
  private head: Creature | null = null;
  private twin: Creature | null = null;
  private twinAt = new Spring(-0.4, 40, 9);
  private twinRest = 0;
  private twinGone = false;
  private team: Mate[] = [];
  private crowd: Creature[] = [];
  private crowdSize = new Spring(0, 90, 8);
  private shade: HTMLCanvasElement | null = null;

  constructor(
    private paint: Paint,
    private tell: (beat: Beat) => void,
  ) {}

  resize(width: number, height: number, den: Den) {
    this.size = { width, height };
    this.den = den;
    if (!this.star.x) this.pointer = { x: den.left, y: height * 0.6 };
  }

  get busy() {
    return this.meal !== null || this.queue.length > 0;
  }

  get floor() {
    return this.den.top + this.den.height * 0.93;
  }

  private get full() {
    const { width, height } = this.den;
    return Math.min(width * 0.33, height * 0.28);
  }

  private get radius() {
    return this.full * this.growth.value;
  }

  /** Where a speech bubble should point. */
  get speaker(): Point {
    const { star } = this;
    return { x: star.x + star.rx * 0.78, y: star.y - star.ry * 0.74 };
  }

  get twinSpeaker(): Point | null {
    if (!this.twin || this.twinGone) return null;
    return { x: this.twin.x, y: this.twin.y - this.twin.ry * 1.25 };
  }

  /** Would food dropped here end up in its mouth? */
  canReach(point: Point) {
    return distance(point, this.star.mouth) < this.star.rx * 1.35;
  }

  feed(id: FoodId, from: Point) {
    this.star.asleep = false;
    this.queue.push({ id, from, age: 0 });
  }

  /** Goes back to something already eaten. */
  revisit(id: FoodId) {
    this.chapter = id;
    this.lampOn = true;
    if (id === "copy") this.releaseTwin();
    else this.dismissTwin();
    if (id === "cv") this.printCv(2);
  }

  /** The button in the panel, for whichever food was eaten last. */
  act() {
    switch (this.chapter) {
      case "cv":
        this.printCv(3);
        break;
      case "lamp":
        this.lampOn = !this.lampOn;
        break;
      case "degree":
        if (this.hat.height <= 0) this.hat.speed = 1150;
        break;
      case "copy":
        if (!this.twin || this.twinGone) this.releaseTwin();
        else this.catchTwin();
        break;
      case "cake": {
        const stuck = this.team.find(({ crate }) => crate === 0);
        if (stuck) this.unblock(stuck);
        break;
      }
    }
  }

  /** A click or tap on the stage. */
  poke(point: Point) {
    if (this.twin && !this.twinGone && this.twin.contains(point)) {
      this.catchTwin();
      return;
    }
    const team = this.chapter === "cake" ? this.team : [];
    const mate = team.find(
      ({ body }) =>
        distance(point, { x: body.x, y: body.y - body.ry }) < body.rx * 2,
    );
    if (mate?.crate === 0) {
      this.unblock(mate);
      return;
    }
    const friend = mate?.body ?? this.crowd.find((c) => c.contains(point));
    if (friend) {
      friend.jump(620);
      return;
    }
    if (!this.star.contains(point)) return;
    this.star.squash.speed += 4;
    this.star.open.speed += 5;
    if (!this.calm) this.star.jump(520);
    if (this.chapter === "cv") this.printCv(1);
  }

  private printCv(count: number) {
    const { mouth, rx } = this.star;
    for (let i = 0; i < count; i++)
      this.papers.push({
        x: mouth.x,
        y: mouth.y,
        vx: between(-1, 1) * rx * 5,
        vy: -between(3, 5.5) * rx,
        turn: between(-0.4, 0.4),
        spin: between(-5, 5),
      });
    this.papers = this.papers.slice(-16);
    this.star.open.speed += 14;
    this.star.squash.speed -= 3;
  }

  private releaseTwin() {
    this.twin = new Creature({
      hairs: HAIRS.twin,
      coat: GREEN,
      eyes: this.star.look.eyes,
      mouth: true,
      legs: "#9b7bff",
    });
    this.twinGone = false;
    this.caught = 0;
    this.twinAt = new Spring(-0.4, 40, 9);
    this.twinAt.target = 0.13;
  }

  /** The copy slopes off once the subject changes. */
  private dismissTwin() {
    this.twinAt.target = -1;
  }

  private catchTwin() {
    if (!this.twin || this.busy) return;
    this.caught++;
    this.twin.squash.speed += 6;
    this.scatter(this.twin, "#19c37d", 14);
    this.tell({ type: "caught", times: this.caught });
    if (this.caught >= 3) {
      this.twinGone = true;
      this.star.open.speed += 16;
      this.star.squash.speed += 5;
    } else this.dodge();
  }

  private dodge() {
    this.twinAt.target = this.twinAt.target < 0.5 ? 0.87 : 0.13;
    this.twinRest = 2.6;
    if (!this.calm) this.twin?.jump(900);
  }

  private unblock(mate: Mate) {
    mate.crate = null;
    mate.wait = between(5, 9);
    this.unblocked++;
    this.scatter(mate.body, "#d99a4e", 12);
    mate.body.jump(760);
    this.tell({ type: "unblocked", times: this.unblocked });
  }

  private scatter({ x, y }: Point, colour: string, count: number) {
    for (let i = 0; i < count; i++)
      this.crumbs.push({
        x,
        y,
        vx: between(-320, 320),
        vy: between(-520, -80),
        life: 1,
        colour,
      });
  }

  private swallow(id: FoodId) {
    const { star } = this;
    const first = !this.eaten.has(id);
    this.eaten.add(id);
    this.chapter = id;
    this.lampOn = true;
    star.squash.speed += 6;
    if (!this.calm) star.jump(780);
    if (first) this.growth.target = 0.6 + this.eaten.size * 0.067;
    if (id === "cv") this.printCv(5);
    if (id === "lamp") this.stalk.target = 1;
    if (id === "copy") this.releaseTwin();
    else this.dismissTwin();
    if (id === "chat")
      this.crowd = Array.from({ length: 13 }, (_, i) =>
        small(["#ff5d8f", "#19c37d", "#ffd21f", "#9b7bff"][i % 4], 150),
      );
    if (id === "degree") {
      this.head = new Creature({
        hairs: HAIRS.head,
        coat: ORANGE,
        eyes: [
          [-0.34, 0, 0.3],
          [0.32, -0.06, 0.24],
        ],
      });
      this.neck.target = 1;
    }
    if (id === "cake")
      this.team = TEAM.map(({ name, colour }, i) => ({
        name,
        body: small(colour),
        wait: 1.2 + i * 1.9,
        crate: null,
      }));
    this.tell({ type: "swallowed", id });
  }

  update(dt: number) {
    this.time += dt;
    const { star, pointer } = this;
    this.stepHand(dt);
    this.stepMeal(dt);
    this.growth.step(dt);
    this.neck.step(dt);
    this.stalk.step(dt);

    const near = this.bait
      ? clamp(1.5 - distance(this.bait, star.mouth) / (star.rx * 2.4), 0.12, 1)
      : 0;
    if (!this.meal) star.open.target = near;
    const target = this.meal && this.meal.age < FLY ? this.flight() : pointer;
    star.leaning.target = star.asleep
      ? 0
      : clamp((target.x - star.x) / (star.rx * 6), -0.3, 0.3) *
        (this.bait ? 1.5 : 1);
    // Left alone, it looks around by itself.
    const bored = this.idle > 4 && !this.bait && !this.meal;
    const look = bored
      ? {
          x: star.x + Math.sin(this.time * 0.6) * star.rx * 4,
          y: star.y + Math.sin(this.time * 0.37) * star.ry,
        }
      : target;
    const centre = this.den.left + this.den.width * 0.52;
    star.step(
      dt,
      { x: centre, floor: this.floor, size: this.radius },
      this.time,
      look,
      this.hand,
    );

    const stroking =
      star.contains(this.hand) &&
      Math.hypot(this.hand.vx, this.hand.vy) > 60 &&
      !this.meal;
    star.bliss = clamp(star.bliss + (stroking ? dt * 1.1 : -dt * 0.9), 0, 1);

    this.stepHead(dt, look);
    this.stepTwin(dt);
    this.stepTeam(dt);
    this.stepCrowd(dt);
    this.stepBits(dt);
    const wantDark = this.chapter === "lamp" && this.lampOn ? 1 : 0;
    this.dark = lerp(this.dark, wantDark, 1 - Math.exp(-dt * 5));
  }

  private stepHand(dt: number) {
    const { pointer, lastPointer, hand } = this;
    const moved = distance(pointer, lastPointer) > 0.5;
    this.idle = moved || this.bait ? 0 : this.idle + dt;
    const ease = 1 - Math.exp(-dt * 25);
    const speed = (now: number, then: number) =>
      dt > 0 ? clamp((now - then) / dt, -2200, 2200) : 0;
    hand.vx = lerp(hand.vx, speed(pointer.x, lastPointer.x), ease);
    hand.vy = lerp(hand.vy, speed(pointer.y, lastPointer.y), ease);
    hand.x = pointer.x;
    hand.y = pointer.y;
    hand.reach = Math.max(40, this.star.rx * 0.5);
    this.lastPointer = { ...pointer };
  }

  private flight(): Point {
    if (!this.meal) return this.pointer;
    const t = clamp(this.meal.age / FLY, 0, 1);
    const { mouth, ry } = this.star;
    return {
      x: lerp(this.meal.from.x, mouth.x, t),
      y: lerp(this.meal.from.y, mouth.y, t) - Math.sin(t * Math.PI) * ry * 0.5,
    };
  }

  private stepMeal(dt: number) {
    if (!this.meal) this.meal = this.queue.shift() ?? null;
    const { meal, star } = this;
    if (!meal) return;
    const before = meal.age;
    meal.age += dt;
    if (meal.age < FLY) {
      star.open.target = 1;
      return;
    }
    const chewing = (meal.age - FLY) / CHEW;
    if (chewing >= 1) {
      this.meal = null;
      star.open.target = 0;
      this.swallow(meal.id);
      return;
    }
    const bite = Math.sin(chewing * TAU * 4);
    star.open.target = bite > 0 ? 0.42 : 0;
    const crunch = (age: number) => Math.floor(((age - FLY) / CHEW) * 4);
    if (crunch(before) !== crunch(meal.age)) {
      this.scatter(star.mouth, "#fffbe9", 9);
      star.squash.speed += 1.6;
    }
  }

  private stepHead(dt: number, look: Point) {
    const { head, star, hat } = this;
    if (!head) return;
    const out = Math.max(0.02, this.neck.value);
    const size = star.rx * 0.56 * out;
    const x = star.x - star.rx * (0.5 + 0.5 * out) + star.lean * 0.6;
    const floor = star.y - star.ry * (0.02 + 0.6 * out) + size;
    // One head minds the visitor. The other has reading to do.
    const book = { x: x - size * 3, y: floor + size * 3 };
    head.asleep = star.asleep;
    head.step(
      dt,
      { x, floor, size },
      this.time + 1.4,
      Math.sin(this.time * 0.8) > 0.75 ? look : book,
      this.hand,
    );
    hat.speed -= 2300 * dt;
    hat.height += hat.speed * dt;
    if (hat.height <= 0) {
      hat.height = 0;
      hat.speed = 0;
      hat.turn = 0;
    } else hat.turn += dt * 7;
  }

  private stepTwin(dt: number) {
    const { twin, star, den } = this;
    if (!twin) return;
    this.twinAt.step(dt);
    if (this.twinAt.value < -0.7) {
      this.twin = null;
      return;
    }
    this.twinRest -= dt;
    const size = this.twinGone
      ? twin.rx * (1 - Math.min(1, dt * 7))
      : this.full * 0.4;
    if (this.twinGone && size < 3) {
      this.twin = null;
      return;
    }
    const x = this.twinGone
      ? lerp(twin.x, star.mouth.x, Math.min(1, dt * 9))
      : den.left + den.width * this.twinAt.value;
    // It copies whatever the original does, slightly badly.
    twin.open.target = Math.max(0, star.open.value * 0.9);
    twin.leaning.target = -star.leaning.value;
    twin.asleep = star.asleep;
    const look = { x: 2 * twin.x - star.gaze.x, y: star.gaze.y };
    twin.step(
      dt,
      { x, floor: this.floor + den.height * 0.03, size },
      this.time - 0.3,
      look,
      this.hand,
    );
    if (this.twinGone) twin.y = lerp(twin.y, star.mouth.y, 0.5);
    const close = distance(this.pointer, twin) < twin.rx * 1.25;
    const coming = Math.hypot(this.hand.vx, this.hand.vy) > 500;
    if (
      close &&
      coming &&
      this.twinRest < 0 &&
      !this.twinGone &&
      this.chapter === "copy"
    )
      this.dodge();
  }

  private stepTeam(dt: number) {
    const { team, den, star } = this;
    const active = this.chapter === "cake";
    const size = Math.min(this.full * 0.19, den.width * 0.065);
    team.forEach((mate, i) => {
      const { body } = mate;
      const place = [0.07, 0.24, 0.8, 0.95][i] ?? 0.5;
      const pace = mate.crate === null && !this.calm && !star.asleep ? 1 : 0;
      const x =
        den.left +
        den.width * place +
        Math.sin(this.time * 0.9 + i * 2) * size * 0.5 * pace;
      body.asleep = star.asleep;
      body.step(
        dt,
        { x, floor: this.floor + den.height * 0.005, size },
        this.time + i,
        mate.crate === null ? { x: star.x, y: star.y } : this.pointer,
        this.hand,
      );
      if (pace && Math.random() < dt * 0.35) body.jump(between(260, 520));
      if (!active) {
        mate.crate = null;
        return;
      }
      if (mate.crate === null) {
        mate.wait -= dt;
        if (mate.wait < 0) mate.crate = den.height * 0.8;
      } else if (mate.crate > 0) {
        mate.crate = Math.max(0, mate.crate - den.height * 1.5 * dt);
        if (mate.crate === 0) {
          body.squash.speed += 7;
          this.tell({ type: "blocked", name: mate.name });
        }
      }
    });
  }

  private stepCrowd(dt: number) {
    const { crowd, size } = this;
    this.crowdSize.target = this.chapter === "chat" ? 1 : 0;
    this.crowdSize.step(dt);
    if (this.crowdSize.value < 0.02) return;
    const each = Math.min(this.full * 0.13, size.width * 0.03);
    crowd.forEach((body, i) => {
      const x = (size.width * (i + 0.5)) / crowd.length;
      const back = i % 2 ? 0.02 : 0.06;
      body.asleep = this.star.asleep;
      body.step(
        dt,
        {
          x,
          floor: this.floor + this.den.height * back,
          size: each * Math.max(0.01, this.crowdSize.value),
        },
        this.time + i * 0.7,
        this.pointer,
      );
      if (!this.calm && !body.asleep && Math.random() < dt * 0.4)
        body.jump(between(240, 460));
    });
  }

  private stepBits(dt: number) {
    const { floor } = this;
    this.crumbs = this.crumbs.filter((bit) => {
      bit.vy += 1500 * dt;
      bit.x += bit.vx * dt;
      bit.y = Math.min(floor + 14, bit.y + bit.vy * dt);
      bit.life -= dt * 1.1;
      return bit.life > 0;
    });
    this.paperInk = clamp(
      this.paperInk + (this.chapter === "cv" ? dt * 4 : -dt * 1.5),
      0,
      1,
    );
    if (this.paperInk === 0) this.papers = [];
    this.papers.forEach((paper, i) => {
      const rest = floor + 6 + (i % 5) * 7;
      if (paper.y >= rest && paper.vy >= 0) {
        paper.y = rest;
        return;
      }
      // Paper flutters: it slows as it falls and drifts from side to side.
      paper.vy = Math.min(paper.vy + 900 * dt, 190);
      paper.vx *= 1 - 1.4 * dt;
      paper.x += (paper.vx + Math.sin(this.time * 4 + i) * 40) * dt;
      paper.y += paper.vy * dt;
      paper.turn += paper.spin * dt;
      paper.spin *= 1 - 0.8 * dt;
    });
  }

  draw(ctx: CanvasRenderingContext2D, scale: number) {
    const { width, height } = this.size;
    const { star, floor } = this;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const line = floor - this.den.height * 0.06;
    ctx.fillStyle = "#1b1fb8";
    ctx.fillRect(0, line, width, height - line);
    if (this.dark > 0.02) this.drawNotes(ctx);
    if (this.crowdSize.value > 0.02)
      for (const body of this.crowd) if (body.x) body.draw(ctx);
    if (this.head) this.drawHead(ctx, this.head);
    star.draw(ctx);
    if (this.eaten.has("cv")) this.drawTie(ctx);
    if (this.eaten.has("copy")) this.drawMonocle(ctx);
    if (this.stalk.value > 0.02) this.drawLamp(ctx);
    if (this.twin?.x) this.twin.draw(ctx);
    if (this.chapter === "cake")
      for (const mate of this.team) this.drawMate(ctx, mate);
    for (const paper of this.papers) this.drawPaper(ctx, paper);
    for (const { x, y, life, colour } of this.crumbs) {
      ctx.fillStyle = colour;
      ctx.fillRect(x, y, 4 + life * 6, 4 + life * 6);
    }
    if (this.meal && this.meal.age < FLY) {
      const { x, y } = this.flight();
      const box = lerp(84, star.rx * 0.5, this.meal.age / FLY);
      ctx.save();
      ctx.translate(x - box / 2, y - box / 2);
      ctx.scale(box / 100, box / 100);
      this.paint(ctx, this.meal.id);
      ctx.restore();
    }
    if (this.dark > 0.02) this.drawDark(ctx, scale);
  }

  private drawTie(ctx: CanvasRenderingContext2D) {
    const { star } = this;
    const top = star.y + star.ry * (0.42 + clamp(star.open.value, 0, 1) * 0.46);
    const w = star.rx * 0.13;
    const swing = star.x + star.leaning.speed * -6 - star.vx * 0.02;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(star.x - w, top);
    ctx.lineTo(star.x + w, top);
    ctx.lineTo(star.x + w * 0.55, top + w * 1.3);
    ctx.lineTo(swing + w * 1.25, top + w * 4.6);
    ctx.lineTo(swing, top + w * 5.9);
    ctx.lineTo(swing - w * 1.25, top + w * 4.6);
    ctx.lineTo(star.x - w * 0.55, top + w * 1.3);
    ctx.fill();
  }

  private drawMonocle(ctx: CanvasRenderingContext2D) {
    const { star } = this;
    const [u, v, r] = star.look.eyes[1];
    const x = star.x + u * star.rx + (star.lean * (1 - v)) / 2;
    const y = star.y + v * star.ry;
    const radius = r * star.rx * 1.16;
    ctx.strokeStyle = "#ffd21f";
    ctx.lineWidth = star.rx * 0.055;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.moveTo(x + radius * 0.7, y + radius * 0.7);
    ctx.lineTo(x + radius * 1.65, y + radius * 1.65);
    ctx.stroke();
  }

  private get bulb(): Point {
    const { star } = this;
    const out = this.stalk.value;
    const sway = Math.sin(this.time * 1.5) * 0.05 - star.vx * 0.0006;
    return {
      x:
        star.crown.x + star.rx * (0.5 + sway - star.leaning.speed * 0.05) * out,
      y: star.crown.y - star.ry * 0.36 * out,
    };
  }

  private drawLamp(ctx: CanvasRenderingContext2D) {
    const { star, bulb } = this;
    const { x, y } = star.crown;
    ctx.strokeStyle = "#a8200f";
    ctx.lineWidth = star.rx * 0.05;
    ctx.beginPath();
    ctx.moveTo(x, y + star.ry * 0.06);
    ctx.quadraticCurveTo(x, bulb.y - star.ry * 0.25, bulb.x, bulb.y);
    ctx.stroke();
    ctx.fillStyle = "#ffd21f";
    ctx.beginPath();
    ctx.arc(bulb.x, bulb.y, star.rx * 0.13, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#fffbe9";
    ctx.beginPath();
    ctx.arc(bulb.x, bulb.y, star.rx * 0.07, 0, TAU);
    ctx.fill();
  }

  private drawHead(ctx: CanvasRenderingContext2D, head: Creature) {
    if (!head.x) return;
    const { hat } = this;
    head.draw(ctx);
    const w = head.rx * 1.25;
    ctx.save();
    ctx.translate(head.crown.x, head.crown.y - hat.height);
    ctx.rotate(-0.14 + hat.turn);
    ctx.fillStyle = "#3d2a7a";
    ctx.fillRect(-w * 0.5, -w * 0.08, w, w * 0.34);
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(0, -w * 0.42);
    ctx.lineTo(w, -w * 0.08);
    ctx.lineTo(0, w * 0.24);
    ctx.lineTo(-w, -w * 0.08);
    ctx.fill();
    ctx.strokeStyle = "#ffd21f";
    ctx.lineWidth = w * 0.06;
    ctx.beginPath();
    ctx.moveTo(0, -w * 0.08);
    ctx.lineTo(-w * 0.8, -w * 0.02);
    ctx.lineTo(-w * 0.82, w * 0.42);
    ctx.stroke();
    ctx.restore();
  }

  private drawMate(ctx: CanvasRenderingContext2D, { name, body, crate }: Mate) {
    if (!body.x) return;
    body.draw(ctx);
    const text = Math.max(13, body.rx * 0.42);
    ctx.font = `800 ${text}px ${this.font}`;
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";
    ctx.fillText(name, body.x, body.y + body.hop + body.ry * 1.2 + text);
    if (crate === null) return;
    const w = body.rx * 1.9;
    const x = body.x - w / 2;
    const y = body.y - body.ry * 0.75 - w - crate;
    ctx.fillStyle = "#d99a4e";
    ctx.fillRect(x, y, w, w);
    ctx.strokeStyle = "#7a4a1a";
    ctx.lineWidth = w * 0.09;
    ctx.strokeRect(x + w * 0.045, y + w * 0.045, w * 0.91, w * 0.91);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.1, y + w * 0.1);
    ctx.lineTo(x + w * 0.9, y + w * 0.9);
    ctx.moveTo(x + w * 0.9, y + w * 0.1);
    ctx.lineTo(x + w * 0.1, y + w * 0.9);
    ctx.stroke();
  }

  private drawPaper(ctx: CanvasRenderingContext2D, { x, y, turn }: Paper) {
    const box = this.full * 0.34;
    ctx.save();
    ctx.globalAlpha = this.paperInk;
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.scale(box / 100, box / 100);
    ctx.translate(-50, -50);
    this.paint(ctx, "cv");
    ctx.restore();
  }

  /** The page's own font, once it has loaded. */
  font = "sans-serif";

  private drawNotes(ctx: CanvasRenderingContext2D) {
    const { den } = this;
    const text = clamp(den.width * 0.03, 13, 24);
    const spots = [
      [0.12, 0.12],
      [0.9, 0.48],
      [0.42, 0.04],
      [0.04, 0.44],
      [0.78, 0.13],
      [0.94, 0.74],
    ];
    ctx.font = `800 ${text}px ${this.font}`;
    ctx.textAlign = "center";
    NOTES.forEach((note, i) => {
      const [u, v] = spots[i];
      const hidden = note.startsWith("Can't");
      const w = ctx.measureText(note).width + text * 1.6;
      const x = clamp(
        den.left + den.width * u,
        den.left + w / 2,
        this.size.width - w / 2 - 8,
      );
      ctx.save();
      ctx.globalAlpha = this.dark;
      ctx.translate(x, den.top + den.height * v + text);
      ctx.rotate([-0.07, 0.05, 0.03, 0.06, -0.04, -0.08][i]);
      ctx.fillStyle = hidden ? INK : "#ffd21f";
      ctx.fillRect(-w / 2, -text * 1.5, w, text * 2.8);
      ctx.fillStyle = hidden ? "#fff" : INK;
      ctx.fillText(note, 0, text * 0.25);
      ctx.restore();
    });
  }

  /** Night, with a hole in it wherever the lamp is pointing. */
  private drawDark(ctx: CanvasRenderingContext2D, scale: number) {
    const { width, height } = this.size;
    this.shade ??= document.createElement("canvas");
    const { shade, star, bulb, pointer } = this;
    // Half size is plenty for soft light.
    const fine = scale / 2;
    const w = Math.ceil(width * fine);
    const h = Math.ceil(height * fine);
    if (shade.width !== w || shade.height !== h) {
      shade.width = w;
      shade.height = h;
    }
    const night = shade.getContext("2d");
    if (!night) return;
    night.setTransform(fine, 0, 0, fine, 0, 0);
    night.globalCompositeOperation = "source-over";
    night.clearRect(0, 0, width, height);
    night.fillStyle = `rgb(9 4 38 / ${0.95 * this.dark})`;
    night.fillRect(0, 0, width, height);
    night.globalCompositeOperation = "destination-out";
    const pool = star.rx * 0.8;
    const angle = Math.atan2(pointer.y - bulb.y, pointer.x - bulb.x);
    const across = { x: Math.sin(angle) * pool, y: -Math.cos(angle) * pool };
    night.fillStyle = "rgb(0 0 0 / 0.45)";
    night.beginPath();
    night.moveTo(bulb.x, bulb.y);
    night.lineTo(pointer.x + across.x, pointer.y + across.y);
    night.lineTo(pointer.x - across.x, pointer.y - across.y);
    night.fill();
    const glow = (at: Point, radius: number, strength: number) => {
      const light = night.createRadialGradient(
        at.x,
        at.y,
        radius * 0.55,
        at.x,
        at.y,
        radius,
      );
      light.addColorStop(0, `rgb(0 0 0 / ${strength})`);
      light.addColorStop(1, "rgb(0 0 0 / 0)");
      night.fillStyle = light;
      night.beginPath();
      night.arc(at.x, at.y, radius, 0, TAU);
      night.fill();
    };
    glow(pointer, pool * 1.25, 1);
    glow(bulb, star.rx * 0.5, 0.9);
    ctx.drawImage(shade, 0, 0, width, height);
    // Eyes still show in the dark, obviously.
    ctx.globalAlpha = this.dark;
    star.drawEyes(ctx);
    this.head?.drawEyes(ctx);
    ctx.globalAlpha = 1;
  }
}

export { type Beat, type Den, World };
