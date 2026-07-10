import { useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../components/Alert.jsx';
import LoadingButton from '../../components/LoadingButton.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import GlassCard from '../../components/ui/GlassCard.jsx';

const Register = () => {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const data = await register(form);
      setMessage(data.message || 'Registration successful. Check your email.');
      setForm({ name: '', email: '', password: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Create Account" subtitle="Verify your email before signing in." />

      <div className="grid gap-5 md:grid-cols-[0.95fr_1.05fr]">
        <GlassCard className="p-6 md:p-8">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <Alert type="success">{message}</Alert>
            <Alert type="error">{error}</Alert>

            <div className="space-y-2">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Alex"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                minLength="6"
                value={form.password}
                onChange={handleChange}
                required
                placeholder="At least 6 characters"
              />
            </div>

            <LoadingButton loading={loading} type="submit">
              Register
            </LoadingButton>

            <p className="text-sm text-[#666666]">
              Already have an account?{' '}
              <Link className="font-semibold text-[#FF5A1F] hover:underline" to="/login">
                Login
              </Link>
            </p>
          </form>
        </GlassCard>

        <GlassCard className="p-6 md:p-8">
          <p className="text-sm font-extrabold text-[#FF5A1F]">Almost there</p>
          <h3 className="mt-2 text-2xl font-black">One click to verify</h3>
          <p className="mt-3 text-sm text-[#666666]">
            Registration sends you a verification email. Once verified, you’ll
            instantly gain access to the Pizza Builder.
          </p>

          <div className="mt-6 space-y-3">
            <div className="rounded-2xl border border-white/40 bg-white/50 p-4">
              <p className="text-sm font-extrabold">1) Create account</p>
              <p className="mt-1 text-sm text-[#666666]">Enter name, email, password.</p>
            </div>
            <div className="rounded-2xl border border-white/40 bg-white/50 p-4">
              <p className="text-sm font-extrabold">2) Verify email</p>
              <p className="mt-1 text-sm text-[#666666]">Use the link from your inbox.</p>
            </div>
            <div className="rounded-2xl border border-white/40 bg-white/50 p-4">
              <p className="text-sm font-extrabold">3) Start ordering</p>
              <p className="mt-1 text-sm text-[#666666]">Build your pizza in seconds.</p>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Register;

