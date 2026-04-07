import axios from 'axios';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import MealPlanView from '../components/MealPlanView';
import PrepPlanView from '../components/PrepPlanView';

const tabs = [
  { id: 'meals', label: 'Meal Plan' },
  { id: 'prep', label: 'Prep Schedule' }
];

export default function Plan() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('meals');
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);

    axios
      .get(`/api/mealplan/${id}`)
      .then((response) => {
        if (active) {
          setPlan(response.data);
          setError('');
        }
      })
      .catch(() => {
        if (active) {
          setError('We could not load this plan.');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="page-shell py-10">
        <div className="grid gap-5 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="panel animate-pulse p-6">
              <div className="h-5 w-1/3 rounded bg-slate-800" />
              <div className="mt-5 h-8 w-2/3 rounded bg-slate-800" />
              <div className="mt-6 space-y-3">
                <div className="h-4 rounded bg-slate-800" />
                <div className="h-4 rounded bg-slate-800" />
                <div className="h-4 w-5/6 rounded bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      </main>
    );
  }

  if (error || !plan) {
    return (
      <main className="page-shell py-10">
        <div className="panel p-8">
          <p className="text-base text-slate-200">{error || 'Plan not found.'}</p>
          <Link to="/setup" className="mt-4 inline-flex rounded-full bg-brand px-5 py-3 text-sm font-semibold text-slate-950">
            Generate a new plan
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell py-10">
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.24em] text-brand">Weekly plan</div>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-50">
            {plan.userProfile.name}&apos;s week of prep
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Week starting {new Date(plan.weekStarting).toLocaleDateString()} with {plan.meals.length} meals and {plan.prepSteps.length} prep steps.
          </p>
        </div>
        <Link
          to={`/plan/${plan.id}/shopping`}
          className="inline-flex rounded-full border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-600 hover:bg-slate-800"
        >
          Open Shopping List
        </Link>
      </div>

      <div className="mb-8 inline-flex rounded-full border border-slate-800 bg-slate-900/80 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-5 py-2 text-sm font-medium transition ${
              activeTab === tab.id ? 'bg-brand text-slate-950' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'meals' ? (
        <MealPlanView plan={plan} profile={plan.userProfile} />
      ) : (
        <PrepPlanView prepSteps={plan.prepSteps} />
      )}
    </main>
  );
}
