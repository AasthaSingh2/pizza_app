import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';

const Layout = () => (
  <div className="min-h-screen">
    <div className="pointer-events-none fixed inset-0 z-0">
      <div className="absolute -top-32 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[#FF5A1F]/15 blur-3xl" />
      <div className="absolute bottom-[-180px] left-[-140px] h-[420px] w-[420px] rounded-full bg-[#FF7A45]/15 blur-3xl" />
      <div className="absolute top-[-120px] right-[-160px] h-[380px] w-[380px] rounded-full bg-[#F59E0B]/10 blur-3xl" />
    </div>

    <div className="relative z-10">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  </div>
);

export default Layout;

