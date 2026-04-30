import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

export type Point = { x: number; y: number; p?: number };
export type Stroke = Point[];

export interface CanvasBoardHandle {
  getStrokes: () => Stroke[];
  clear: () => void;
  undo: () => void;
  isEmpty: () => boolean;
}

interface Props {
  onStrokesChange?: (count: number) => void;
}

const CanvasBoard = forwardRef<CanvasBoardHandle, Props>(({ onStrokesChange }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const currentStrokeRef = useRef<Stroke | null>(null);
  const drawingRef = useRef(false);
  const dprRef = useRef(1);
  const rafRef = useRef<number | null>(null);
  const dirtyRef = useRef(false);

  const setupCanvas = () => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const dpr = window.devicePixelRatio || 1;
    dprRef.current = dpr;
    const { width, height } = container.getBoundingClientRect();
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    redraw();
  };

  const drawGrid = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.save();
    // baseline guides
    ctx.strokeStyle = "hsl(222 30% 14%)";
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 8]);
    // top, mid, bottom guide lines (writing rows)
    [0.25, 0.5, 0.75].forEach((r) => {
      ctx.beginPath();
      ctx.moveTo(0, h * r);
      ctx.lineTo(w, h * r);
      ctx.stroke();
    });
    ctx.restore();
  };

  const drawStroke = (ctx: CanvasRenderingContext2D, stroke: Stroke) => {
    if (stroke.length < 1) return;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "hsl(187 100% 75%)";
    ctx.shadowColor = "hsl(187 100% 60% / 0.55)";
    ctx.shadowBlur = 8;
    ctx.lineWidth = 3.2;

    if (stroke.length === 1) {
      ctx.beginPath();
      ctx.arc(stroke[0].x, stroke[0].y, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = "hsl(187 100% 75%)";
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      for (let i = 1; i < stroke.length - 1; i++) {
        const midX = (stroke[i].x + stroke[i + 1].x) / 2;
        const midY = (stroke[i].y + stroke[i + 1].y) / 2;
        ctx.quadraticCurveTo(stroke[i].x, stroke[i].y, midX, midY);
      }
      const last = stroke[stroke.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    }
    ctx.restore();
  };

  const redraw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = dprRef.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    ctx.clearRect(0, 0, w, h);
    drawGrid(ctx, w, h);
    strokesRef.current.forEach((s) => drawStroke(ctx, s));
    if (currentStrokeRef.current) drawStroke(ctx, currentStrokeRef.current);
  };

  const scheduleDraw = () => {
    if (rafRef.current != null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      if (dirtyRef.current) {
        redraw();
        dirtyRef.current = false;
      }
    });
  };

  const getPos = (e: PointerEvent): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      p: e.pressure || 0.5,
    };
  };

  useEffect(() => {
    setupCanvas();
    const canvas = canvasRef.current!;

    const onDown = (e: PointerEvent) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      drawingRef.current = true;
      currentStrokeRef.current = [getPos(e)];
      dirtyRef.current = true;
      scheduleDraw();
    };
    const onMove = (e: PointerEvent) => {
      if (!drawingRef.current || !currentStrokeRef.current) return;
      const events = (e as any).getCoalescedEvents ? (e as any).getCoalescedEvents() : [e];
      for (const ev of events) currentStrokeRef.current.push(getPos(ev));
      dirtyRef.current = true;
      scheduleDraw();
    };
    const onUp = (e: PointerEvent) => {
      if (!drawingRef.current) return;
      drawingRef.current = false;
      if (currentStrokeRef.current && currentStrokeRef.current.length > 0) {
        strokesRef.current.push(currentStrokeRef.current);
        onStrokesChange?.(strokesRef.current.length);
      }
      currentStrokeRef.current = null;
      dirtyRef.current = true;
      scheduleDraw();
      try { canvas.releasePointerCapture(e.pointerId); } catch {}
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onUp);

    const ro = new ResizeObserver(() => setupCanvas());
    if (containerRef.current) ro.observe(containerRef.current);

    return () => {
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onUp);
      ro.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({
    getStrokes: () => strokesRef.current.map((s) => s.slice()),
    clear: () => {
      strokesRef.current = [];
      currentStrokeRef.current = null;
      onStrokesChange?.(0);
      redraw();
    },
    undo: () => {
      strokesRef.current.pop();
      onStrokesChange?.(strokesRef.current.length);
      redraw();
    },
    isEmpty: () => strokesRef.current.length === 0,
  }));

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-square max-h-[62vh] rounded-2xl overflow-hidden border border-border panel border-glow"
      style={{ background: "hsl(var(--canvas-bg))" }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 touch-none cursor-crosshair"
      />
      <div className="pointer-events-none absolute top-3 left-4 text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground/70">
        canvas · 01
      </div>
      <div className="pointer-events-none absolute bottom-3 right-4 text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground/70">
        input · stylus / mouse
      </div>
    </div>
  );
});

CanvasBoard.displayName = "CanvasBoard";
export default CanvasBoard;
