import MacroChart from './MacroChart';

const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const macroStyles = {
  protein: 'bg-protein/20 text-protein ring-1 ring-protein/30',
  carbs: 'bg-carbs/20 text-carbs ring-1 ring-carbs/30',
  fat: 'bg-fat/20 text-fat ring-1 ring-fat/30',
  calories: 'bg-calories/20 text-calories ring-1 ring-calories/30'
};

function MacroPill({ label, value, kind }) {
  return (
    <span className={`pill ${macroStyles[kind]}`}>
      {label}: {value}
    </span>
  );
}

function DailySummary({ meals, targets }) {
  const totals = meals.reduce(
    (accumulator, meal) => ({
      calories: accumulator.calories + meal.calories,
      protein: accumulator.protein + meal.protein,
      carbs: accumulator.carbs + meal.carbs,
      fat: accumulator.fat + meal.fat
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const bars = [
    { label: 'Protein', value: totals.protein, target: targets.proteinTarget, color: 'bg-protein' },
    { label: 'Carbs', value: totals.carbs, target: targets.carbTarget, color: 'bg-carbs' },
    { label: 'Fat', value: totals.fat, target: targets.fatTarget, color: 'bg-fat' }
  ];

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <MacroPill label="Cal" value={totals.calories} kind="calories" />
        <MacroPill label="P" value={`${totals.protein}g`} kind="protein" />
        <MacroPill label="C" value={`${totals.carbs}g`} kind="carbs" />
        <MacroPill label="F" value={`${totals.fat}g`} kind="fat" />
      </div>
      <div className="mt-4 space-y-3">
        {bars.map((bar) => {
          const width = bar.target > 0 ? Math.min((bar.value / bar.target) * 100, 100) : 0;
          return (
            <div key={bar.label}>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{bar.label}</span>
                <span>
                  {bar.value} / {bar.target}
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-800">
                <div className={`h-full rounded-full ${bar.color}`} style={{ width: `${width}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function MealPlanView({ plan, profile }) {
  const groupedDays = dayNames.map((name, index) => ({
    name,
    dayOfWeek: index + 1,
    meals: plan.meals.filter((meal) => meal.dayOfWeek === index + 1)
  }));

  return (
    <div className="space-y-8">
      <div className="grid gap-5 xl:grid-cols-7">
        {groupedDays.map((day) => (
          <section key={day.dayOfWeek} className="panel p-5">
            <div className="mb-4">
              <div className="text-xs uppercase tracking-[0.24em] text-brand">Day {day.dayOfWeek}</div>
              <h3 className="mt-1 text-lg font-bold tracking-tight text-slate-50">{day.name}</h3>
            </div>

            <div className="space-y-4">
              {day.meals.map((meal) => (
                <article
                  key={meal.id}
                  className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4 transition hover:-translate-y-0.5 hover:border-slate-700 hover:shadow-xl hover:shadow-slate-950/20"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{meal.mealType}</div>
                      <h4 className="mt-1 text-base font-semibold text-slate-50">{meal.name}</h4>
                    </div>
                    <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">
                      {meal.prepTimeMinutes} min
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{meal.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <MacroPill label="P" value={`${meal.protein}g`} kind="protein" />
                    <MacroPill label="C" value={`${meal.carbs}g`} kind="carbs" />
                    <MacroPill label="F" value={`${meal.fat}g`} kind="fat" />
                    <MacroPill label="Cal" value={meal.calories} kind="calories" />
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-4">
              <DailySummary meals={day.meals} targets={profile} />
            </div>
          </section>
        ))}
      </div>

      <MacroChart meals={plan.meals} targets={profile} />
    </div>
  );
}
