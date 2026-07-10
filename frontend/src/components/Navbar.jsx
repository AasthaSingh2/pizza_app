import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Button from './ui/Button.jsx';

const navClass = ({ isActive }) =>
  `relative inline-flex items-center justify-center rounded-full px-3 py-2 text-sm font-semibold transition ${
    isActive
      ? 'bg-white/70 text-[#1A1A1A] shadow-[0_14px_35px_-25px_rgba(255,90,31,0.55)] ring-1 ring-[#FF5A1F]/20'
      : 'text-stone-800/85 hover:bg-white/55 hover:text-[#1A1A1A]'
  }`;

const Navbar = () => {
  const { isAuthenticated, isAdmin, logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mt-4 rounded-[22px] border border-white/35 bg-white/55 backdrop-blur-xl shadow-[0_18px_55px_-25px_rgba(17,24,39,0.35)]">
          <nav className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="flex items-center justify-between gap-3">
              <Link
                to="/"
                className="inline-flex items-center gap-3"
                aria-label="PizzaStack Home"
              >
                <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[#FF5A1F]/15 text-[#FF5A1F] ring-1 ring-[#FF5A1F]/25">
                  <span className="text-lg">🍕</span>
                </div>
                <div>
                  <p className="text-base font-black tracking-[-0.02em] text-[#1A1A1A] leading-none">
                    PizzaStack
                  </p>
                  <p className="text-xs font-semibold text-[#666666] leading-none">
                    Order • Track • Repeat
                  </p>
                </div>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <NavLink to="/" className={navClass} end>
                Home
              </NavLink>

              {isAuthenticated && !isAdmin && (
                <>
                  <NavLink to="/dashboard" className={navClass}>
                    Dashboard
                  </NavLink>
                  <NavLink to="/builder" className={navClass}>
                    Builder
                  </NavLink>
                  <NavLink to="/my-orders" className={navClass}>
                    My Orders
                  </NavLink>
                </>
              )}

              {isAuthenticated && isAdmin && (
                <>
                  <NavLink to="/admin" className={navClass}>
                    Admin
                  </NavLink>
                  <NavLink to="/admin/inventory" className={navClass}>
                    Inventory
                  </NavLink>
                  <NavLink to="/admin/orders" className={navClass}>
                    Orders
                  </NavLink>
                </>
              )}

              {!isAuthenticated ? (
                <>
                  <NavLink to="/login" className={navClass}>
                    Login
                  </NavLink>
                  <NavLink to="/register" className={navClass}>
                    Register
                  </NavLink>
                </>
              ) : (
                <div className="flex items-center gap-3">
                  <span className="hidden text-sm font-semibold text-[#666666] sm:inline">
                    {user?.name}
                  </span>
                  <Button variant="secondary" onClick={handleLogout}>
                    Logout
                  </Button>
                </div>
              )}
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Navbar;

