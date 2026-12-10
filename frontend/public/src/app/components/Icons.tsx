export default function Icons({ name, size = "text-lg", className = "" }: { name: string; size?: string; className?: string }) {
  return (
    <span className={`material-symbols-outlined ${size} ${className}`}>{name}</span>
  );
}
