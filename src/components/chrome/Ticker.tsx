/**
 * roll-by — the only looping motion on the site. Content is rendered twice
 * so the CSS 0 → -50% translate loops seamlessly. The animated strip is
 * decorative; a static copy is exposed to assistive tech.
 */
export default function Ticker({
  items,
  className = "border-b border-[#0E0D0C]/20 bg-[var(--color-spot)] text-[var(--color-spot-ink)]",
}: {
  items: string[];
  className?: string;
}) {
  const strip = (prefix: string) => (
    <span>
      {items.map((item) => (
        <span key={`${prefix}-${item}`} className="mr-12">
          {item}
        </span>
      ))}
    </span>
  );

  return (
    <div
      className={`ov-marquee py-1.5 font-mono text-[0.72rem] font-bold tracking-[0.16em] uppercase ${className}`}
    >
      <p className="sr-only">{items.join(" · ")}</p>
      <div className="ov-marquee-track" aria-hidden="true">
        {strip("a")}
        {strip("b")}
      </div>
    </div>
  );
}
