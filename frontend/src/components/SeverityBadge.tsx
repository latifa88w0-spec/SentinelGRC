const styles: Record<string, string> = {
  critical: "bg-red-100 text-red-800 border-red-200",
  high: "bg-orange-100 text-orange-800 border-orange-200",
  medium: "bg-amber-100 text-amber-800 border-amber-200",
  low: "bg-emerald-100 text-emerald-800 border-emerald-200",
  open: "bg-red-50 text-red-700 border-red-200",
  in_progress: "bg-blue-50 text-blue-700 border-blue-200",
  accepted: "bg-slate-100 text-slate-700 border-slate-200",
  remediated: "bg-emerald-50 text-emerald-700 border-emerald-200"
};

export function SeverityBadge({ value }: { value: string }) {
  return (
    <span className={`inline-flex min-w-20 items-center justify-center rounded-md border px-2.5 py-1 text-xs font-semibold ${styles[value] ?? "bg-slate-100 text-slate-700 border-slate-200"}`}>
      {value.replace("_", " ").toUpperCase()}
    </span>
  );
}
