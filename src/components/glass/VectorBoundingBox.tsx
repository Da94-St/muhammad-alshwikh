import type { ReactNode } from 'react';

interface VectorBoundingBoxProps {
  label: ReactNode;
  hoverLabel: ReactNode;
  hint1?: string;
  hint2?: string;
  onClick?: () => void;
}

export function VectorBoundingBox({
  label,
  hoverLabel,
  hint1 = 'Hover to reveal specializations',
  hint2 = 'Click to start a conversation',
  onClick,
}: VectorBoundingBoxProps) {
  return (
    <div className="vbb-scope">
      <div className="btn-wrapper">
        <button type="button" className="btn" onClick={onClick}>
          <span className="frame">
            <span className="point top left" />
            <span className="point top right" />
            <span className="point bottom left" />
            <span className="point bottom right" />
          </span>
          <span className="txt-box">
            <span className="txt">{label}</span>
            <span className="txt">{hoverLabel}</span>
          </span>
        </button>
        <div className="txt-secondary" id="hint1">{hint1}</div>
        <div className="txt-secondary" id="hint2">{hint2}</div>
      </div>
    </div>
  );
}
