interface Props {
  letter: string;
  letterIndex: number;
  totalLetters: number;
  currentPass: number;
  totalPasses: number;
}

const ProgressInfo = ({ letter, letterIndex, totalLetters, currentPass, totalPasses }: Props) => {
  const completed = currentPass * totalLetters + letterIndex;
  const overallPct = (completed / (totalLetters * totalPasses)) * 100;

  return (
    <div className="flex flex-col items-center gap-3 select-none">
      <div className="flex items-center gap-3 text-[11px] font-mono uppercase tracking-[0.25em] text-muted-foreground">
        <span>pass {currentPass + 1} / {totalPasses}</span>
        <span className="h-1 w-1 rounded-full bg-primary/60" />
        <span>letter {String(letterIndex + 1).padStart(2, "0")} / {totalLetters}</span>
      </div>

      <div className="flex items-baseline gap-4">
        <span className="text-[11px] font-mono uppercase tracking-[0.3em] text-muted-foreground">write</span>
        <span
          key={letter + currentPass}
          className="font-display text-7xl md:text-8xl font-bold text-glow text-primary leading-none animate-fade-in"
        >
          {letter}
        </span>
      </div>

      <div className="w-full max-w-md mt-1">
        <div className="h-[2px] w-full bg-secondary overflow-hidden rounded-full">
          <div
            className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
            style={{ width: `${overallPct}%` }}
          />
        </div>
        <div className="mt-1 flex justify-between text-[10px] font-mono text-muted-foreground/70 uppercase tracking-widest">
          <span>progress</span>
          <span>{overallPct.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
};

export default ProgressInfo;
