export default function SectionLabel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={`mb-4 font-mono text-[0.72rem] font-bold tracking-[0.16em] uppercase text-studio-muted ${className}`}
    >
      {children}
    </p>
  );
}
