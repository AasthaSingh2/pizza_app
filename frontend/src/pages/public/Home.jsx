import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Button from '../../components/ui/Button.jsx';
import GlassCard from '../../components/ui/GlassCard.jsx';
import SectionHeader from '../../components/ui/SectionHeader.jsx';

const Home = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const target = isAuthenticated ? (isAdmin ? '/admin' : '/builder') : '/register';

  return (
    <section className="grid min-h-[72vh] items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="space-y-6">
        <SectionHeader
          title="Pizza ordering that feels instant."
          subtitle="Build your pizza, place your order, and track each kitchen step in real time."
        />

        <p className="max-w-2xl text-base sm:text-lg text-[#666666]">
          Choose your base, sauce, cheese, and veggies—then let the system keep
          inventory and order status perfectly aligned.
        </p>

        <div className="flex flex-wrap gap-3">
          <Link to={target}>
            <Button>Start Ordering</Button>
          </Link>
          <Link to="/login">
            <Button variant="secondary">Login</Button>
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <GlassCard className="p-4">
            <p className="text-sm font-extrabold">Live status</p>
            <p className="mt-1 text-sm text-[#666666]">Order updates push to your dashboard.</p>
          </GlassCard>
          <GlassCard className="p-4">
            <p className="text-sm font-extrabold">Inventory-aware</p>
            <p className="mt-1 text-sm text-[#666666]">Prevents missing ingredient orders.</p>
          </GlassCard>
          <GlassCard className="p-4">
            <p className="text-sm font-extrabold">Admin tools</p>
            <p className="mt-1 text-sm text-[#666666]">Manage stock and fulfill quickly.</p>
          </GlassCard>
        </div>
      </div>

      <GlassCard className="relative overflow-hidden p-0">
        <img
          className="h-full min-h-[320px] w-full object-cover"
          src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1200&q=80"
          alt="Fresh pizza"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-black/5 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <p className="text-sm font-semibold text-white/90">From oven to doorstep</p>
          <p className="mt-1 text-2xl font-black text-white">Made to order</p>
        </div>
      </GlassCard>
    </section>
  );
};

export default Home;

