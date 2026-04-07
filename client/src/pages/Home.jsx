import axios from 'axios';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  const [demoProfile, setDemoProfile] = useState(null);
  const [demoPlan, setDemoPlan] = useState(null);

  useEffect(() => {
    let active = true;

    axios
      .get('/api/demo')
      .then(async (response) => {
        if (!active) return;
        setDemoProfile(response.data);
        const plans = await axios.get(`/api/mealplan/profile/${response.data.id}`);
        if (active && Array.isArray(plans.data) && plans.data.length > 0) {
          setDemoPlan(plans.data[0]);
        }
      })
      .catch(() => {
        if (active) {
          setDemoProfile(null);
          setDemoPlan(null);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="page-shell py-14">
      <section className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-brand">
            AI-Powered Macro Meal Prep Planner
          </div>
          <h1 className="mt-6 max-w-4xl text-5xl font-bold tracking-tight text-slate-50 sm:text-6xl">
            Plan your week like a coach, prep it like a pro.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
            PrepIQ turns your calorie and macro targets into a 7-day batch-cooking plan with reusable meals, a prep timeline, and a grouped shopping list.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/setup"
              className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-slate-950 shadow-glow transition hover:brightness-110"
            >
              Get Started
            </Link>
            {demoProfile && demoPlan && (
              <Link
                to={`/plan/${demoPlan.id}`}
                className="rounded-full border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-600 hover:bg-slate-800"
              >
                View Demo Plan
              </Link>
            )}
          </div>
        </div>

        <div className="panel relative overflow-hidden p-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,197,94,0.18),transparent_32%)]" />
          <div className="relative grid gap-4">
            {[
              ['1', 'Set Macros', 'Tell PrepIQ your calories, protein, carbs, fats, meals per day, and any dietary filters.'],
              ['2', 'AI Generates Plan', 'Claude creates a practical weekly meal system tuned for batch cooking and macro targets.'],
              ['3', 'Prep & Shop', 'Follow the prep schedule, check off your groceries, and start the week ahead.']
            ].map(([step, title, body]) => (
              <div key={step} className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/15 text-lg font-bold text-brand">
                    {step}
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-50">{title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">{body}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
