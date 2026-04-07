import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Setup from './pages/Setup';
import Plan from './pages/Plan';
import ShoppingPage from './pages/ShoppingPage';

function Navigation() {
  const location = useLocation();
  const onPlanRoute = location.pathname.startsWith('/plan/');
  const shoppingHref = location.pathname.endsWith('/shopping')
    ? location.pathname
    : `${location.pathname.replace(/\/$/, '')}/shopping`;

  return (
    <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur">
      <div className="page-shell flex items-center justify-between py-4">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand/20 text-lg font-bold text-brand ring-1 ring-brand/30">
            PI
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight text-slate-50">PrepIQ</div>
            <div className="text-xs text-slate-400">Macro meal prep, on rails</div>
          </div>
        </Link>

        <nav className="flex items-center gap-3 text-sm text-slate-300">
          <NavLink
            to="/setup"
            className={({ isActive }) =>
              `rounded-full px-4 py-2 transition ${
                isActive ? 'bg-brand text-slate-950' : 'hover:bg-slate-800/80'
              }`
            }
          >
            Setup
          </NavLink>
          {onPlanRoute && (
            <Link to={shoppingHref} className="rounded-full bg-slate-800 px-4 py-2 hover:bg-slate-700">
              Shopping List
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <div className="min-h-screen">
      <Navigation />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/setup" element={<Setup />} />
        <Route path="/plan/:id" element={<Plan />} />
        <Route path="/plan/:id/shopping" element={<ShoppingPage />} />
      </Routes>
    </div>
  );
}
