export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline font-semibold tracking-tight ${className}`}>
      code
      <span className="ml-0.5 rounded-md bg-brand-600 px-1 font-mono text-[0.85em] text-white">IO</span>
    </span>
  );
}
