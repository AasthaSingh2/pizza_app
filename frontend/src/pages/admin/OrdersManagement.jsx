import { useEffect, useState } from 'react';
import Alert from '../../components/Alert.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import api from '../../api/axios.js';

const STATUSES = ['Order Received', 'In Kitchen', 'Sent To Delivery', 'Delivered'];

const OrdersManagement = () => {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  const loadOrders = async () => {
    try {
      const { data } = await api.get('/orders');
      setOrders(data.orders);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load orders');
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (orderId, orderStatus) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { orderStatus });
      setOrders((current) =>
        current.map((order) => (order._id === orderId ? data.order : order))
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update order status');
    }
  };

  return (
    <div>
      <PageHeader title="Orders Management" subtitle="Status changes are pushed to user dashboards instantly." />
      <Alert type="error">{error}</Alert>
      <div className="space-y-4">
        {orders.map((order) => (
          <article key={order._id} className="panel p-5">
            <div className="grid gap-4 lg:grid-cols-[1fr_220px] lg:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-bold">{order.user?.name || 'Customer'} - {order.pizzaBase}</h2>
                  <StatusBadge value={order.orderStatus} />
                  <StatusBadge value={order.paymentStatus} />
                </div>
                <p className="mt-2 text-sm text-stone-600">
                  {order.sauce}, {order.cheese}, {order.veggies?.join(', ') || 'no veggies'}
                </p>
                <p className="mt-1 text-sm text-stone-600">
                  {order.user?.email} - Rs. {order.amount}
                </p>
              </div>
              <select value={order.orderStatus} onChange={(e) => updateStatus(order._id, e.target.value)}>
                {STATUSES.map((status) => <option key={status}>{status}</option>)}
              </select>
            </div>
          </article>
        ))}
        {orders.length === 0 && <div className="panel p-6 text-sm text-stone-600">No orders yet.</div>}
      </div>
    </div>
  );
};

export default OrdersManagement;
