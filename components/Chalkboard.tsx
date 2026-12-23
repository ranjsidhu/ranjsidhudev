"use client";

import { useEffect, useRef, useState } from "react";

/** A blackboard visitors can draw on. */
export default function Chalkboard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [wiped, setWiped] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Matching the bitmap to the element clears it, so only do so on a real
    // change of size.
    const observer = new ResizeObserver(() => {
      const ratio = window.devicePixelRatio || 1;
      const width = Math.round(canvas.clientWidth * ratio);
      const height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = event.currentTarget.width / box.width;
    return {
      x: (event.clientX - box.left) * ratio,
      y: (event.clientY - box.top) * ratio,
      ratio,
    };
  };

  const draw = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const context = event.currentTarget.getContext("2d");
    if (!last.current || !context) return;
    const to = point(event);
    context.lineCap = "round";
    context.lineWidth = 5 * to.ratio;
    context.strokeStyle = "rgba(255, 243, 220, 0.88)";
    context.beginPath();
    context.moveTo(last.current.x, last.current.y);
    context.lineTo(to.x, to.y);
    context.stroke();
    last.current = to;
  };

  const wipe = () => {
    const canvas = canvasRef.current;
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    setWiped(true);
  };

  return (
    <div className="board">
      <div className="board-slate">
        {!wiped && (
          <svg viewBox="0 0 600 300" aria-hidden="true" className="board-sums">
            <path d="M60 236 228 236 228 96ZM206 236v-22h22M90 236q2-14-7-21" />
            <path d="M400 214c-34-6-44-34-40-58 5-30 28-44 52-42 28 2 46 24 44 50-2 22-14 34-22 44-4 6-4 12-5 20h-30c-1-8 0-10 1-14ZM400 238h28M404 248h20M408 194l-6-28 12 8 12-8-6 28M334 100l-18-16M414 86V62M488 104l18-17M496 164h24M326 164h-24" />
            <text x="132" y="266">
              a
            </text>
            <text x="242" y="176">
              b
            </text>
            <text x="124" y="160">
              c
            </text>
            <text x="60" y="62">
              a² + b² = c²
            </text>
          </svg>
        )}
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Blackboard. Drag to draw on it in chalk."
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            last.current = point(event);
            draw(event);
          }}
          onPointerMove={draw}
          onPointerUp={() => {
            last.current = null;
          }}
          onPointerCancel={() => {
            last.current = null;
          }}
        />
      </div>
      <div className="board-tray">
        <span>Grab some chalk and draw</span>
        <button type="button" onClick={wipe}>
          Wipe the board
        </button>
      </div>
    </div>
  );
}
