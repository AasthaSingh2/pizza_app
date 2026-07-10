import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Alert from '../../components/Alert.jsx';
import LoadingButton from '../../components/LoadingButton.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import api from '../../api/axios.js';

const ResetPassword = () => {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, { password });
      setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Password reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Reset Password" />
      <form className="panel space-y-4 p-6" onSubmit={handleSubmit}>
        <Alert type="success">{message}</Alert>
        <Alert type="error">{error}</Alert>
        <div>
          <label htmlFor="password">New Password</label>
          <input id="password" type="password" minLength="6" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <LoadingButton loading={loading} type="submit">Reset Password</LoadingButton>
        {message && <Link className="font-semibold text-tomato" to="/login">Login</Link>}
      </form>
    </div>
  );
};

export default ResetPassword;
