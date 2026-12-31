interface SectionDividerProps {
  items: string[];
}

export function SectionDivider({ items }: SectionDividerProps) {
  const repeated = [...items, ...items];

  return (
    <div
      aria-hidden="true"
      className="marquee-wrapper overflow-hidden hairline-t hairline-b bg-[#0A1017] py-4 select-none"
    >
      <div className="marquee-track">
        {repeated.map((label, idx) => (
          <div
            key={`${label}-${idx}`}
            className="flex items-center gap-8 pr-8 font-mono-tech text-[12px] tracking-[0.12em] text-[#A3B0BE]/70"
          >
            <span>{label}</span>
            <span className="text-[#4D78FF]/70">·</span>
          </div>
        ))}
      </div>
    </div>
  );
}
