import axios from 'axios';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ShoppingList from '../components/ShoppingList';

export default function ShoppingPage() {
  const { id } = useParams();
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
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
          setError('We could not load the shopping list.');
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <main className="page-shell py-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.24em] text-brand">Shopping</div>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-50">Weekly grocery checklist</h1>
        </div>
        <Link
          to={`/plan/${id}`}
          className="rounded-full border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-600 hover:bg-slate-800"
        >
          Back to Plan
        </Link>
      </div>

      {error && <div className="panel p-6 text-slate-200">{error}</div>}
      {!error && plan && <ShoppingList shoppingList={plan.shoppingList} />}
    </main>
  );
}
