import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function MacroChart({ meals, targets }) {
  const data = Array.from({ length: 7 }, (_, index) => {
    const dayMeals = meals.filter((meal) => meal.dayOfWeek === index + 1);
    return dayMeals.reduce(
      (accumulator, meal) => ({
        day: `D${index + 1}`,
        protein: accumulator.protein + meal.protein,
        carbs: accumulator.carbs + meal.carbs,
        fat: accumulator.fat + meal.fat,
        proteinTarget: targets.proteinTarget,
        carbsTarget: targets.carbTarget,
        fatTarget: targets.fatTarget
      }),
      {
        day: `D${index + 1}`,
        protein: 0,
        carbs: 0,
        fat: 0,
        proteinTarget: targets.proteinTarget,
        carbsTarget: targets.carbTarget,
        fatTarget: targets.fatTarget
      }
    );
  });

  return (
    <div className="panel p-8">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.24em] text-brand">Macro chart</div>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-50">Daily macro totals vs targets</h2>
      </div>

      <div className="h-[340px] w-full">
        <ResponsiveContainer>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="day" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip
              cursor={{ fill: 'rgba(30, 41, 59, 0.4)' }}
              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '16px' }}
            />
            <Legend />
            <Bar dataKey="protein" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            <Bar dataKey="carbs" fill="#f59e0b" radius={[8, 8, 0, 0]} />
            <Bar dataKey="fat" fill="#ec4899" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
