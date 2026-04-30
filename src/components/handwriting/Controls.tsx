import { Eraser, RotateCcw, Check } from "lucide-react";

interface Props {
  onSave: () => void;
  onClear: () => void;
  onUndo: () => void;
  canSave: boolean;
  canUndo: boolean;
}

const Controls = ({ onSave, onClear, onUndo, canSave, canUndo }: Props) => {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <button
        onClick={onUndo}
        disabled={!canUndo}
        className="group flex items-center gap-2 px-4 py-2.5 rounded-lg panel font-mono text-xs uppercase tracking-[0.2em] text-foreground/80 hover:text-foreground hover:border-primary/40 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Undo
        <kbd className="ml-1 text-[9px] text-muted-foreground border border-border rounded px-1 py-0.5">Z</kbd>
      </button>

      <button
        onClick={onClear}
        disabled={!canUndo}
        className="group flex items-center gap-2 px-4 py-2.5 rounded-lg panel font-mono text-xs uppercase tracking-[0.2em] text-foreground/80 hover:text-destructive hover:border-destructive/40 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <Eraser className="w-3.5 h-3.5" />
        Clear
        <kbd className="ml-1 text-[9px] text-muted-foreground border border-border rounded px-1 py-0.5">C</kbd>
      </button>

      <button
        onClick={onSave}
        disabled={!canSave}
        className="group flex items-center gap-2 px-6 py-2.5 rounded-lg font-mono text-xs uppercase tracking-[0.2em] font-semibold text-primary-foreground bg-gradient-to-r from-primary to-primary-glow border-glow hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100"
        style={{ boxShadow: "0 0 24px hsl(var(--primary) / 0.4)" }}
      >
        <Check className="w-3.5 h-3.5" />
        Save & Next
        <kbd className="ml-1 text-[9px] text-primary-foreground/70 border border-primary-foreground/30 rounded px-1 py-0.5">↵</kbd>
      </button>
    </div>
  );
};

export default Controls;
