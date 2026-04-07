import { useMemo, useState } from 'react';

export default function ShoppingList({ shoppingList }) {
  const [checkedItems, setCheckedItems] = useState({});

  const categories = useMemo(() => Object.entries(shoppingList ?? {}), [shoppingList]);

  const toggleItem = (category, item) => {
    const key = `${category}:${item}`;
    setCheckedItems((current) => ({ ...current, [key]: !current[key] }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.24em] text-brand">Shopping list</div>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-50">Grouped for a fast store run</h2>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-full bg-brand px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110 print:hidden"
        >
          Print
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {categories.map(([category, items]) => (
          <section key={category} className="panel p-6">
            <h3 className="text-lg font-semibold text-slate-50">{category}</h3>
            <div className="mt-4 space-y-3">
              {items.map((item) => {
                const key = `${category}:${item}`;
                const checked = Boolean(checkedItems[key]);
                return (
                  <label
                    key={key}
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3 transition ${
                      checked
                        ? 'border-brand/60 bg-brand/10 text-slate-200'
                        : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(category, item)}
                      className="mt-1 h-4 w-4 rounded border-slate-600 bg-slate-900 text-brand focus:ring-brand"
                    />
                    <span className={checked ? 'line-through opacity-80' : ''}>{item}</span>
                  </label>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
