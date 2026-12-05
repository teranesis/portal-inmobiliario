/** Gráfico de barras simple (sin librerías) de leads por día. */
export function LeadsChart({ data }: { data: { date: string; count: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const label = (iso: string) => {
    const [, m, d] = iso.split("-");
    return `${d}/${m}`;
  };

  return (
    <div>
      <div className="flex h-48 items-end gap-[3px]" role="img" aria-label="Gráfico de leads por día">
        {data.map((d) => (
          <div key={d.date} className="group relative flex h-full flex-1 flex-col justify-end">
            <div
              className="w-full rounded-t bg-brand-500 transition-colors group-hover:bg-brand-700"
              style={{ height: `${(d.count / max) * 100}%`, minHeight: d.count ? 4 : 1 }}
            />
            <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-2 py-1 text-xs text-white group-hover:block">
              {label(d.date)}: {d.count} {d.count === 1 ? "lead" : "leads"}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-slate-400">
        <span>{label(data[0].date)}</span>
        <span>{label(data[Math.floor(data.length / 2)].date)}</span>
        <span>{label(data[data.length - 1].date)}</span>
      </div>
    </div>
  );
}
