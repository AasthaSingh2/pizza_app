import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import AdminRoute from './routes/AdminRoute.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import InventoryManagement from './pages/admin/InventoryManagement.jsx';
import OrdersManagement from './pages/admin/OrdersManagement.jsx';
import Dashboard from './pages/user/Dashboard.jsx';
import MyOrders from './pages/user/MyOrders.jsx';
import PizzaBuilder from './pages/user/PizzaBuilder.jsx';
import ForgotPassword from './pages/public/ForgotPassword.jsx';
import Home from './pages/public/Home.jsx';
import Login from './pages/public/Login.jsx';
import Register from './pages/public/Register.jsx';
import ResetPassword from './pages/public/ResetPassword.jsx';
import VerifyEmail from './pages/public/VerifyEmail.jsx';

const App = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/verify/:token" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/builder" element={<PizzaBuilder />} />
        <Route path="/my-orders" element={<MyOrders />} />
      </Route>

      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/inventory" element={<InventoryManagement />} />
        <Route path="/admin/orders" element={<OrdersManagement />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes>
);

export default App;
