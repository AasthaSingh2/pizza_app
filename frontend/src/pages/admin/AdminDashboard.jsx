import { Link } from 'react-router-dom';
import PageHeader from '../../components/PageHeader.jsx';

const AdminDashboard = () => (
  <div>
    <PageHeader title="Admin Dashboard" subtitle="Manage stock and move orders through fulfillment." />
    <div className="grid gap-4 md:grid-cols-2">
      <Link className="panel p-6 transition hover:border-tomato" to="/admin/inventory">
        <h2 className="text-xl font-bold">Inventory Management</h2>
        <p className="mt-2 text-sm text-stone-600">Create, update, and remove ingredients.</p>
      </Link>
      <Link className="panel p-6 transition hover:border-tomato" to="/admin/orders">
        <h2 className="text-xl font-bold">Orders Management</h2>
        <p className="mt-2 text-sm text-stone-600">Update order statuses for customers in real time.</p>
      </Link>
    </div>
  </div>
);

export default AdminDashboard;
