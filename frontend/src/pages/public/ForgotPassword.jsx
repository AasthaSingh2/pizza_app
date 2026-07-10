import { useState } from 'react';
import Alert from '../../components/Alert.jsx';
import LoadingButton from '../../components/LoadingButton.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import api from '../../api/axios.js';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Forgot Password" subtitle="We will email a secure reset link." />
      <form className="panel space-y-4 p-6" onSubmit={handleSubmit}>
        <Alert type="success">{message}</Alert>
        <Alert type="error">{error}</Alert>
        <div>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <LoadingButton loading={loading} type="submit">Send Reset Link</LoadingButton>
      </form>
    </div>
  );
};

export default ForgotPassword;
