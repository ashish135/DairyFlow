import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Customers from './pages/Customers';
import Orders from './pages/Orders';

function Shell() {
  const location = useLocation();
  const titles = { '/': 'Overview', '/products': 'Products', '/customers': 'Customers', '/orders': 'Orders' };
  return <div className="app-shell">
    <Sidebar />
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb">DairyFlow <span>/</span> {titles[location.pathname] || 'Workspace'}</div><div className="profile-chip"><span className="profile-avatar">DF</span><div><strong>Dairy Admin</strong><small>Workspace owner</small></div></div></header>
      <div className="page-content"><Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/products" element={<Products />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/orders" element={<Orders />} />
      </Routes></div>
    </main>
  </div>;
}

export default function App() {
  return <BrowserRouter><Shell /></BrowserRouter>;
}
