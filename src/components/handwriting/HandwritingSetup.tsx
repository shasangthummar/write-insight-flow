import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CanvasBoard, { CanvasBoardHandle, Stroke } from "./CanvasBoard";
import ProgressInfo from "./ProgressInfo";
import Controls from "./Controls";

const LETTERS = [
  ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""),
  ..."abcdefghijklmnopqrstuvwxyz".split(""),
];
const TOTAL_PASSES = 3;

type SavedSample = { letter: string; pass: number; strokes: Stroke[]; ts: number };

const HandwritingSetup = () => {
  const canvasRef = useRef<CanvasBoardHandle>(null);
  const [letterIndex, setLetterIndex] = useState(0);
  const [currentPass, setCurrentPass] = useState(0);
  const [strokeCount, setStrokeCount] = useState(0);
  const [savedFlash, setSavedFlash] = useState(0);
  const [completed, setCompleted] = useState(false);
  const samplesRef = useRef<SavedSample[]>([]);

  const letter = LETTERS[letterIndex];

  const handleSave = useCallback(() => {
    const c = canvasRef.current;
    if (!c || c.isEmpty()) return;
    const strokes = c.getStrokes();
    samplesRef.current.push({
      letter,
      pass: currentPass,
      strokes,
      ts: Date.now(),
    });
    c.clear();
    setSavedFlash((v) => v + 1);

    if (letterIndex + 1 < LETTERS.length) {
      setLetterIndex((l) => l + 1);
    } else if (currentPass + 1 < TOTAL_PASSES) {
      setLetterIndex(0);
      setCurrentPass((p) => p + 1);
    } else {
      setCompleted(true);
    }
  }, [letter, currentPass, letterIndex]);

  const handleClear = useCallback(() => canvasRef.current?.clear(), []);
  const handleUndo = useCallback(() => canvasRef.current?.undo(), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "Enter") { e.preventDefault(); handleSave(); }
      else if (e.key.toLowerCase() === "z") { e.preventDefault(); handleUndo(); }
      else if (e.key.toLowerCase() === "c") { e.preventDefault(); handleClear(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleSave, handleUndo, handleClear]);

  const totalSaved = useMemo(
    () => currentPass * LETTERS.length + letterIndex,
    [currentPass, letterIndex]
  );

  if (completed) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <div className="text-[11px] font-mono uppercase tracking-[0.3em] text-accent mb-4">
          dataset · complete
        </div>
        <h1 className="font-display text-5xl md:text-6xl font-bold text-glow text-primary mb-4">
          Capture Complete
        </h1>
        <p className="text-muted-foreground font-mono text-sm max-w-md">
          {samplesRef.current.length} handwriting samples collected across {LETTERS.length} letters · {TOTAL_PASSES} passes.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="px-6 py-5 flex items-center justify-between border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-accent shadow-[0_0_12px_hsl(var(--accent))]" />
          <span className="font-display font-bold tracking-tight text-foreground">NeuroStack</span>
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground ml-2">
            handwriting · phase 01
          </span>
        </div>
        <div className="text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground">
          captured · {String(totalSaved).padStart(3, "0")} / {LETTERS.length * TOTAL_PASSES}
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-8 gap-8 max-w-3xl mx-auto w-full">
        <ProgressInfo
          letter={letter}
          letterIndex={letterIndex}
          totalLetters={LETTERS.length}
          currentPass={currentPass}
          totalPasses={TOTAL_PASSES}
        />

        <div className="w-full relative">
          <CanvasBoard
            ref={canvasRef}
            onStrokesChange={setStrokeCount}
          />
          {savedFlash > 0 && (
            <div
              key={savedFlash}
              className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full panel border border-accent/40 text-accent font-mono text-xs uppercase tracking-[0.25em] animate-saved"
              style={{ boxShadow: "0 0 24px hsl(var(--accent) / 0.4)" }}
            >
              ✓ saved
            </div>
          )}
        </div>

        <Controls
          onSave={handleSave}
          onClear={handleClear}
          onUndo={handleUndo}
          canSave={strokeCount > 0}
          canUndo={strokeCount > 0}
        />
      </main>

      {/* Footer */}
      <footer className="px-6 py-4 border-t border-border/50 text-center text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground/70">
        precision &gt; aesthetics  ·  clarity &gt; decoration  ·  performance &gt; effects
      </footer>
    </div>
  );
};

export default HandwritingSetup;
