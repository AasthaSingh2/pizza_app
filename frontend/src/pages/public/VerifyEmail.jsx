import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Alert from '../../components/Alert.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import api from '../../api/axios.js';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('Verifying your account...');
  const [error, setError] = useState('');

  useEffect(() => {
    const verify = async () => {
      try {
        const { data } = await api.get(`/auth/verify/${token}`);
        setStatus(data.message || 'Account verified successfully.');
      } catch (err) {
        setError(err.response?.data?.message || 'Verification failed');
      }
    };

    verify();
  }, [token]);

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Verify Email" />
      <div className="panel space-y-4 p-6">
        <Alert type={error ? 'error' : 'success'}>{error || status}</Alert>
        <Link to="/login" className="btn-primary">Go to Login</Link>
      </div>
    </div>
  );
};

export default VerifyEmail;
