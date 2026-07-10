import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../../components/Alert.jsx';
import LoadingButton from '../../components/LoadingButton.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import GlassCard from '../../components/ui/GlassCard.jsx';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const user = await login(form.email, form.password);
      const fallback = user.role === 'admin' ? '/admin' : '/dashboard';
      navigate(location.state?.from?.pathname || fallback, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Login" subtitle="Use your account to order and track pizza." />

      <div className="grid gap-5 md:grid-cols-[1fr_0.9fr]">
        <GlassCard className="p-6 md:p-8">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <Alert type="error">{error}</Alert>

            <div className="space-y-2">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                placeholder="you@example.com"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                placeholder="••••••••"
              />
            </div>

            <LoadingButton loading={loading} type="submit">
              Login
            </LoadingButton>

            <div className="flex flex-wrap gap-3 text-sm">
              <Link className="font-semibold text-[#FF5A1F] hover:underline" to="/forgot-password">
                Forgot password?
              </Link>
              <Link className="font-semibold text-[#FF5A1F] hover:underline" to="/register">
                Create account
              </Link>
            </div>
          </form>
        </GlassCard>

        <GlassCard className="p-6 md:p-8">
          <p className="text-sm font-extrabold text-[#FF5A1F]">Welcome back</p>
          <h3 className="mt-2 text-2xl font-black">Track every kitchen step</h3>
          <p className="mt-3 text-sm text-[#666666]">
            Your order status updates instantly—no refreshing, no guessing.
          </p>

          <ul className="mt-5 space-y-2 text-sm text-[#666666]">
            <li>• Real-time order status</li>
            <li>• Inventory-aware ordering</li>
            <li>• Easy admin fulfillment</li>
          </ul>
        </GlassCard>
      </div>
    </div>
  );
};

export default Login;

