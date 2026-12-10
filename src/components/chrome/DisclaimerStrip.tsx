export default function DisclaimerStrip({
  text,
  highlight,
}: {
  text: string;
  highlight: string;
}) {
  const parts = highlight && text.includes(highlight) ? text.split(highlight) : null;

  return (
    <div className="border-b border-[#F3EFE7]/12 bg-[#0E0D0C] px-3 py-1.5 text-center font-mono text-[0.68rem] tracking-[0.1em] uppercase text-[#F3EFE7]/72">
      {parts ? (
        <>
          {parts[0]}
          <b className="font-bold text-[var(--color-spot)]">{highlight}</b>
          {parts[1]}
        </>
      ) : (
        text
      )}
    </div>
  );
}
