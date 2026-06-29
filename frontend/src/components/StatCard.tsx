import type { LucideIcon } from "lucide-react";

export function StatCard({ label, value, hint, icon: Icon, tone }: { label: string; value: string | number; hint: string; icon: LucideIcon; tone: string }) {
  return (
    <section className="panel p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="metric-label">{label}</p>
          <p className="mt-3 text-3xl font-bold text-ink">{value}</p>
          <p className="mt-2 text-sm text-slate-500">{hint}</p>
        </div>
        <div className={`rounded-lg p-3 ${tone}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </section>
  );
}
