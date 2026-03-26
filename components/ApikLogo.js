export default function ApikLogo({ className = '' }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary text-white font-bold text-lg leading-none shadow-sm shadow-primary/20">
        A
      </div>
      <span className="font-bold text-xl tracking-tight text-text">
        Apik<span className="text-primary font-medium">Mail</span>
      </span>
    </div>
  );
}
