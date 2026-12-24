"use client";

export type ChipOption = { value: string; label: string };

export default function FilterChips({
  options,
  value,
  onChange,
  label,
}: {
  options: ChipOption[];
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`min-h-11 border px-3 font-mono text-[0.7rem] font-bold uppercase tracking-wider transition-colors sm:min-h-9 ${
              active
                ? "border-studio-ink bg-studio-ink text-studio-paper"
                : "border-studio-ink/30 bg-white text-studio-ink hover:border-studio-ink"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
