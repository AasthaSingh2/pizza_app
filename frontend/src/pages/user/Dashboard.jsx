import { Link } from 'react-router-dom';
import PageHeader from '../../components/PageHeader.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div>
      <PageHeader
        title={`Hi, ${user?.name || 'pizza fan'}`}
        subtitle="Build a custom pizza, place an order, and track it live."
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Link className="panel p-5 transition hover:border-tomato" to="/builder">
          <h2 className="text-lg font-bold">Pizza Builder</h2>
          <p className="mt-2 text-sm text-stone-600">Choose base, sauce, cheese, and toppings.</p>
        </Link>
        <Link className="panel p-5 transition hover:border-tomato" to="/my-orders">
          <h2 className="text-lg font-bold">My Orders</h2>
          <p className="mt-2 text-sm text-stone-600">Watch your order move through the kitchen.</p>
        </Link>
        <div className="panel p-5">
          <h2 className="text-lg font-bold">Email Status</h2>
          <p className="mt-2 text-sm text-stone-600">
            {user?.isVerified ? 'Your email is verified.' : 'Please verify your email.'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
