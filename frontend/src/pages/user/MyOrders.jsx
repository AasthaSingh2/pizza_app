import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import Alert from '../../components/Alert.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import api from '../../api/axios.js';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const { data } = await api.get('/orders/my-orders');
        setOrders(data.orders);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load orders');
      }
    };

    loadOrders();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('pizzaToken');
    if (!token) return undefined;

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: { token },
    });

    socket.on('orderStatusUpdated', (payload) => {
      setOrders((current) =>
        current.map((order) =>
          order._id === payload.orderId
            ? { ...order, orderStatus: payload.orderStatus, updatedAt: payload.updatedAt }
            : order
        )
      );
    });

    return () => socket.disconnect();
  }, []);

  return (
    <div>
      <PageHeader title="My Orders" subtitle="Status updates appear here as soon as the kitchen updates them." />
      <Alert type="error">{error}</Alert>
      <div className="space-y-4">
        {orders.map((order) => (
          <article key={order._id} className="panel p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold">{order.pizzaBase} pizza</h2>
                <p className="text-sm text-stone-600">
                  {order.sauce}, {order.cheese}, {order.veggies?.join(', ') || 'no veggies'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <StatusBadge value={order.orderStatus} />
                <StatusBadge value={order.paymentStatus} />
              </div>
            </div>
          </article>
        ))}
        {orders.length === 0 && <div className="panel p-6 text-sm text-stone-600">No orders yet.</div>}
      </div>
    </div>
  );
};

export default MyOrders;
