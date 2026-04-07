import axios from 'axios';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MacroForm from '../components/MacroForm';

export default function Setup() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (profileValues) => {
    setLoading(true);
    setError('');

    try {
      const profileResponse = await axios.post('/api/profile', profileValues);
      localStorage.setItem('prepiq-profile-id', profileResponse.data.id.toString());

      const weekStarting = new Date();
      const isoDate = new Date(weekStarting.getTime() - weekStarting.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 10);

      const planResponse = await axios.post('/api/mealplan/generate', {
        profileId: profileResponse.data.id,
        weekStarting: isoDate,
        regenerate: false
      });

      navigate(`/plan/${planResponse.data.id}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Unable to generate a meal plan right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-shell py-10">
      <div className="mb-8 max-w-3xl">
        <div className="text-xs uppercase tracking-[0.24em] text-brand">Setup</div>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-50">Tell PrepIQ what your week needs to hit</h1>
        <p className="mt-3 text-base leading-relaxed text-slate-400">
          This setup takes about a minute. We’ll save the profile, generate a full week, and drop you straight into the meal plan view.
        </p>
      </div>

      {loading && (
        <div className="mb-6 grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="panel animate-pulse p-6">
              <div className="h-4 w-24 rounded bg-slate-800" />
              <div className="mt-4 h-6 w-3/4 rounded bg-slate-800" />
              <div className="mt-6 space-y-3">
                <div className="h-4 rounded bg-slate-800" />
                <div className="h-4 rounded bg-slate-800" />
                <div className="h-4 w-5/6 rounded bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      <MacroForm onSubmit={handleSubmit} loading={loading} />
    </main>
  );
}
