import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Farmers from './pages/Farmers';
import Collections from './pages/Collections';
import Quality from './pages/Quality';
import Batches from './pages/Batches';
import Processing from './pages/Processing';
import Deliveries from './pages/Deliveries';
import Payments from './pages/Payments';
import Reports from './pages/Reports';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Customers from './pages/Customers';
import Orders from './pages/Orders';

function Shell() {
  const location = useLocation();
  const titles = { '/': 'Overview', '/products': 'Products', '/customers': 'Customers', '/orders': 'Orders', '/reports': 'Daily report', '/payments': 'Farmer payments', '/deliveries': 'Deliveries', '/processing': 'Processing runs', '/batches': 'Milk batches', '/quality': 'Quality checks', '/collections': 'Milk collections', '/farmers': 'Farmers' };
  return <div className="app-shell">
    <Sidebar />
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb">DairyFlow <span>/</span> {titles[location.pathname] || 'Workspace'}</div><div className="profile-chip"><span className="profile-avatar">DF</span><div><strong>Dairy Admin</strong><small>Workspace owner</small></div></div></header>
      <div className="page-content"><Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/products" element={<Products />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/deliveries" element={<Deliveries />} />
        <Route path="/processing" element={<Processing />} />
        <Route path="/batches" element={<Batches />} />
        <Route path="/quality" element={<Quality />} />
        <Route path="/collections" element={<Collections />} />
        <Route path="/farmers" element={<Farmers />} />
      </Routes></div>
    </main>
  </div>;
}

export default function App() {
  return <BrowserRouter><Shell /></BrowserRouter>;
}
