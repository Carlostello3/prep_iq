const categoryStyles = {
  cook: 'bg-orange-500/15 text-orange-300 ring-1 ring-orange-400/30',
  chop: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30',
  assemble: 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/30',
  store: 'bg-slate-500/15 text-slate-300 ring-1 ring-slate-400/30'
};

export default function PrepPlanView({ prepSteps }) {
  const totalMinutes = prepSteps.reduce((sum, step) => sum + step.estimatedMinutes, 0);

  return (
    <div className="panel p-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.24em] text-brand">Prep schedule</div>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-50">Batch-cook execution order</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
            Follow this sequence to get the entire week cooked, portioned, and stored with less kitchen context switching.
          </p>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 px-5 py-4 text-right">
          <div className="text-xs uppercase tracking-[0.24em] text-slate-500">Total prep time</div>
          <div className="mt-1 text-3xl font-bold tracking-tight text-slate-50">{totalMinutes} min</div>
        </div>
      </div>

      <ol className="mt-8 space-y-4">
        {prepSteps.map((step) => (
          <li key={step.id ?? `${step.order}-${step.task}`} className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand/20 text-lg font-bold text-brand">
                  {step.order}
                </div>
                <div>
                  <p className="text-base font-medium text-slate-50">{step.task}</p>
                  <p className="mt-2 text-sm text-slate-400">{step.estimatedMinutes} minutes estimated</p>
                </div>
              </div>
              <span className={`pill ${categoryStyles[step.category] ?? categoryStyles.store}`}>
                {step.category}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
