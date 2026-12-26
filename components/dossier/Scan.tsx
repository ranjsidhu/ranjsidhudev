"use client";

import { useEffect, useRef } from "react";
import { makeShapes, POINTS } from "@/lib/dossier/shapes";

const VERTEX = `
attribute vec4 a;
attribute vec4 b;
attribute float seed;
uniform float mixed, time, glitch, zoom, dots;
uniform vec2 aspect, aim, place;
varying float shade;
varying float target;

float rand(float n) { return fract(sin(n * 91.345) * 47453.545); }
vec3 swing(vec3 p, float t) {
  return vec3(p.x * cos(t) - p.z * sin(t), p.y, p.x * sin(t) + p.z * cos(t));
}
void main() {
  vec3 from = a.w > 1.5 ? swing(a.xyz, time * 0.8) : a.xyz;
  vec3 to = b.w > 1.5 ? swing(b.xyz, time * 0.8) : b.xyz;
  // Everyone sets off at a slightly different moment.
  float m = smoothstep(0.0, 1.0, clamp(mixed * 1.6 - seed * 0.6, 0.0, 1.0));
  vec3 p = mix(from, to, m);
  p += (vec3(rand(seed + 1.0), rand(seed + 2.0), rand(seed + 3.0)) - 0.5) * sin(m * 3.1416) * 0.9;
  p = swing(p, sin(time * 0.22) * 0.55 + aim.x * 0.35);
  float tip = aim.y * 0.18 + 0.1;
  p = vec3(p.x, p.y * cos(tip) - p.z * sin(tip), p.y * sin(tip) + p.z * cos(tip));

  // A bad signal: whole slices of the picture jump sideways.
  float slice = floor(p.y * 13.0);
  float beat = floor(time * 14.0);
  p.x += (rand(slice + beat) - 0.5) * step(0.55, rand(slice * 3.1 + beat)) * glitch * 0.9;

  float depth = 3.4 - p.z;
  vec2 at = p.xy * 3.1 * zoom / depth * aspect + place;
  gl_Position = vec4(at, 0.0, 1.0);

  // The scan line, on its way down again.
  float line = 1.3 - mod(time * 0.45, 2.9);
  float near = smoothstep(0.09, 0.0, abs(p.y - line));
  target = mix(step(0.5, a.w), step(0.5, b.w), m);
  shade = clamp((1.0 - (depth - 2.2) / 2.8) * 0.75, 0.12, 0.85) + near * 0.6;
  gl_PointSize = dots * (1.0 + near * 0.9 + target * 0.35) * (3.4 / depth);
}`;

const FRAGMENT = `
precision mediump float;
uniform float strength;
varying float shade;
varying float target;
void main() {
  vec3 colour = mix(vec3(0.66, 0.77, 0.84), vec3(1.0, 0.33, 0.12), target);
  gl_FragColor = vec4(colour, shade * strength);
}`;

/** The satellite picture behind everything. It cuts to whichever is next. */
export default function Scan({
  target,
  spot,
  still,
}: {
  target: number;
  /** How far across to be, from -1 to 1, or null for the usual place. */
  spot: number | null;
  still: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const cut = useRef<(to: number) => void>(() => {});
  const wanted = useRef(target);
  const across = useRef(spot);

  useEffect(() => {
    const el = canvas.current;
    const gl = el?.getContext("webgl", { alpha: true, antialias: false });
    if (!el || !gl) return;
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    // biome-ignore lint/correctness/useHookAtTopLevel: WebGL's, not React's
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

    const upload = (data: Float32Array) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      return buffer;
    };
    const shapes = makeShapes().map(upload);
    const seeds = upload(
      Float32Array.from({ length: POINTS }, (_, i) => (i * 0.618034) % 1),
    );
    const attach = (name: string, buffer: WebGLBuffer | null, size: number) => {
      const spot = gl.getAttribLocation(program, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(spot);
      gl.vertexAttribPointer(spot, size, gl.FLOAT, false, 0, 0);
    };
    attach("seed", seeds, 1);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const u = {
      mixed: uniform("mixed"),
      time: uniform("time"),
      glitch: uniform("glitch"),
      zoom: uniform("zoom"),
      dots: uniform("dots"),
      aspect: uniform("aspect"),
      aim: uniform("aim"),
      place: uniform("place"),
      strength: uniform("strength"),
    };

    let mixed = 1;
    let glitch = still ? 0 : 1;
    let now = wanted.current;
    let x = across.current ?? 0.42;
    let tall = false;
    const aim = { x: 0, y: 0, tx: 0, ty: 0 };
    attach("a", shapes[now], 4);
    attach("b", shapes[now], 4);

    const draw = (time: number) => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(u.mixed, mixed);
      gl.uniform1f(u.time, time);
      gl.uniform1f(u.glitch, glitch);
      gl.uniform2f(u.aim, aim.x, aim.y);
      gl.uniform2f(u.place, tall ? 0 : x, tall ? 0.12 : -0.3);
      gl.drawArrays(gl.POINTS, 0, POINTS);
    };
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
      const { clientWidth: w, clientHeight: h } = el;
      el.width = w * ratio;
      el.height = h * ratio;
      gl.viewport(0, 0, el.width, el.height);
      tall = w < h;
      // Beside the words where there's room, and behind them where there isn't.
      gl.uniform2f(u.aspect, tall ? 1 : h / w, tall ? w / h : 1);
      gl.uniform1f(u.zoom, tall ? 0.8 : 0.64);
      gl.uniform1f(u.dots, (tall ? 1.35 : 1.75) * ratio);
      gl.uniform1f(u.strength, tall ? 0.5 : 0.85);
      if (still) draw(2);
    };
    resize();
    window.addEventListener("resize", resize);

    cut.current = (to) => {
      if (still) x = across.current ?? 0.42;
      if (to === now) {
        if (still) draw(2);
        return;
      }
      attach("a", shapes[now], 4);
      attach("b", shapes[to], 4);
      now = to;
      mixed = still ? 1 : 0;
      glitch = still ? 0 : 1;
      if (still) draw(2);
    };
    if (still) return () => window.removeEventListener("resize", resize);

    const point = (event: PointerEvent) => {
      aim.tx = (event.clientX / window.innerWidth) * 2 - 1;
      aim.ty = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", point);
    let last = performance.now();
    let id = requestAnimationFrame(function loop(stamp) {
      const dt = Math.min(0.05, (stamp - last) / 1000);
      last = stamp;
      const time = stamp / 1000;
      mixed = Math.min(1, mixed + dt / 1.3);
      // It settles, but the signal's never perfect.
      const hiccup = time % 6.5 < 0.16 ? 0.35 : 0;
      glitch = Math.max(hiccup, glitch - dt * 1.5);
      aim.x += (aim.tx - aim.x) * Math.min(1, dt * 4);
      aim.y += (aim.ty - aim.y) * Math.min(1, dt * 4);
      x += ((across.current ?? 0.42) - x) * Math.min(1, dt * 5);
      draw(time);
      id = requestAnimationFrame(loop);
    });
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", point);
    };
  }, [still]);

  useEffect(() => {
    wanted.current = target;
    across.current = spot;
    cut.current(target);
  }, [target, spot]);

  return <canvas className="scan" ref={canvas} />;
}
