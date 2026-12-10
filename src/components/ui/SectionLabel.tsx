export default function SectionLabel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={`mb-4 font-mono text-[0.72rem] font-bold tracking-[0.16em] uppercase text-[#4A423A] ${className}`}
    >
      {children}
    </p>
  );
}
