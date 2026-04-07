import { useMemo, useState } from 'react';

const filters = ['Gluten-Free', 'Dairy-Free', 'Vegetarian', 'Vegan', 'Nut-Free'];

const defaultValues = {
  name: '',
  calorieTarget: 2050,
  proteinTarget: 185,
  carbTarget: 180,
  fatTarget: 65,
  mealsPerDay: 4,
  dietaryFilters: []
};

export default function MacroForm({ onSubmit, loading }) {
  const [values, setValues] = useState(defaultValues);

  const macroSummary = useMemo(() => {
    const proteinCalories = values.proteinTarget * 4;
    const carbCalories = values.carbTarget * 4;
    const fatCalories = values.fatTarget * 9;
    return proteinCalories + carbCalories + fatCalories;
  }, [values]);

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const toggleFilter = (filter) => {
    setValues((current) => {
      const nextFilters = current.dietaryFilters.includes(filter)
        ? current.dietaryFilters.filter((item) => item !== filter)
        : [...current.dietaryFilters, filter];
      return { ...current, dietaryFilters: nextFilters };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onSubmit({
      ...values,
      calorieTarget: Number(values.calorieTarget),
      proteinTarget: Number(values.proteinTarget),
      carbTarget: Number(values.carbTarget),
      fatTarget: Number(values.fatTarget),
      mealsPerDay: Number(values.mealsPerDay),
      dietaryFilters: values.dietaryFilters.join(',')
    });
  };

  return (
    <form onSubmit={handleSubmit} className="panel p-8">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-50">Build your weekly macro system</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
              Enter the numbers you are aiming to hit each day and PrepIQ will generate a batch-cookable 7-day plan with prep steps and a grouped shopping list.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-200">Name</span>
              <input
                required
                value={values.name}
                onChange={(event) => updateField('name', event.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition focus:border-brand"
                placeholder="Jordan"
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-200">Daily calorie target</span>
              <input
                required
                min="1200"
                type="number"
                value={values.calorieTarget}
                onChange={(event) => updateField('calorieTarget', event.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition focus:border-brand"
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-200">Protein target (g)</span>
              <input
                required
                min="0"
                type="number"
                value={values.proteinTarget}
                onChange={(event) => updateField('proteinTarget', event.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition focus:border-brand"
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-200">Carbs target (g)</span>
              <input
                required
                min="0"
                type="number"
                value={values.carbTarget}
                onChange={(event) => updateField('carbTarget', event.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition focus:border-brand"
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-200">Fat target (g)</span>
              <input
                required
                min="0"
                type="number"
                value={values.fatTarget}
                onChange={(event) => updateField('fatTarget', event.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition focus:border-brand"
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-200">Meals per day</span>
              <select
                value={values.mealsPerDay}
                onChange={(event) => updateField('mealsPerDay', event.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition focus:border-brand"
              >
                {[3, 4, 5, 6].map((count) => (
                  <option key={count} value={count}>
                    {count} meals
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div>
            <div className="mb-3 text-sm font-medium text-slate-200">Dietary filters</div>
            <div className="grid gap-3 sm:grid-cols-2">
              {filters.map((filter) => {
                const checked = values.dietaryFilters.includes(filter);
                return (
                  <label
                    key={filter}
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition ${
                      checked
                        ? 'border-brand/70 bg-brand/10 text-slate-50'
                        : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFilter(filter)}
                      className="h-4 w-4 rounded border-slate-500 bg-slate-900 text-brand focus:ring-brand"
                    />
                    <span className="text-sm">{filter}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        <aside className="rounded-[28px] border border-slate-800 bg-slate-950/80 p-6">
          <div className="text-sm font-semibold uppercase tracking-[0.24em] text-brand">Daily snapshot</div>
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl bg-slate-900 p-4">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Macro calories</div>
              <div className="mt-2 text-3xl font-bold tracking-tight text-slate-50">{macroSummary}</div>
              <div className="mt-1 text-sm text-slate-400">Target calories: {values.calorieTarget}</div>
            </div>
            <div className="grid gap-3">
              {[
                { label: 'Protein', value: values.proteinTarget, color: 'bg-protein' },
                { label: 'Carbs', value: values.carbTarget, color: 'bg-carbs' },
                { label: 'Fat', value: values.fatTarget, color: 'bg-fat' }
              ].map((macro) => (
                <div key={macro.label} className="rounded-2xl bg-slate-900 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-300">{macro.label}</span>
                    <span className="text-sm font-semibold text-slate-50">{macro.value}g</span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
                    <div className={`h-full rounded-full ${macro.color}`} style={{ width: `${Math.min(macro.value / 3, 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-brand px-5 py-3 text-sm font-semibold text-slate-950 shadow-glow transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? 'AI is building your plan...' : 'Generate My Plan'}
            </button>
          </div>
        </aside>
      </div>
    </form>
  );
}
