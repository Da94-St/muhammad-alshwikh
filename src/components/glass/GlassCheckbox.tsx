import { useId, useState } from 'react';

interface GlassCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
}

export function GlassCheckbox({ checked, onChange, label }: GlassCheckboxProps) {
  const id = useId();
  const [interacted, setInteracted] = useState(false);

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div className={`glass-hw-toggle ${interacted ? 'is-interactive' : ''}`}>
        <input
          type="checkbox"
          id={id}
          checked={checked}
          onChange={(e) => {
            setInteracted(true);
            onChange(e.target.checked);
          }}
        />
        <label htmlFor={id}>
          <span className="thumb" />
        </label>
        <div className="lights" aria-hidden="true">
          <span className="light-off" />
          <span className="light-on" />
        </div>
      </div>
      {label && (
        <label htmlFor={id} className="cursor-pointer text-sm font-bold text-[var(--color-ink)]">
          {label}
        </label>
      )}
    </div>
  );
}
