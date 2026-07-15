import { clamp } from "../utils/time";

type Props = {
  duration: number;
  sectionStart: number;
  sectionEnd: number;
  onChange: (start: number, end: number) => void;
};

export function WaveformSelector({ duration, sectionStart, sectionEnd, onChange }: Props) {
  const safeDuration = Math.max(duration, 0.01);
  const startPercent = (sectionStart / safeDuration) * 100;
  const endPercent = (sectionEnd / safeDuration) * 100;

  function updateStart(value: number) {
    onChange(clamp(value, 0, Math.max(0, sectionEnd - 1)), sectionEnd);
  }

  function updateEnd(value: number) {
    onChange(sectionStart, clamp(value, Math.min(duration, sectionStart + 1), duration));
  }

  return (
    <div className="waveform-panel">
      <div className="waveform" aria-hidden="true">
        {Array.from({ length: 96 }).map((_, index) => (
          <span
            key={index}
            style={{
              height: `${18 + Math.abs(Math.sin(index * 0.65) * 56)}%`,
              opacity: index % 3 === 0 ? 0.95 : 0.55,
            }}
          />
        ))}
        <div className="section-range" style={{ left: `${startPercent}%`, width: `${endPercent - startPercent}%` }} />
      </div>
      <div className="range-controls">
        <label>
          Section start
          <input type="range" min={0} max={duration} step={0.05} value={sectionStart} onChange={(event) => updateStart(Number(event.target.value))} />
        </label>
        <label>
          Section end
          <input type="range" min={0} max={duration} step={0.05} value={sectionEnd} onChange={(event) => updateEnd(Number(event.target.value))} />
        </label>
      </div>
    </div>
  );
}
