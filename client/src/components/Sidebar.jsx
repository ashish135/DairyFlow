import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Milk, Users, ClipboardList, Droplets } from 'lucide-react';

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/products', label: 'Products', icon: Milk },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/orders', label: 'Orders', icon: ClipboardList },
  { to: '/reports', label: 'Daily report', icon: ClipboardList },
  { to: '/payments', label: 'Farmer payments', icon: ClipboardList },
  { to: '/deliveries', label: 'Deliveries', icon: ClipboardList },
  { to: '/processing', label: 'Processing runs', icon: ClipboardList },
  { to: '/batches', label: 'Milk batches', icon: ClipboardList },
  { to: '/quality', label: 'Quality checks', icon: ClipboardList },
  { to: '/collections', label: 'Milk collections', icon: ClipboardList },
  { to: '/farmers', label: 'Farmers', icon: ClipboardList }
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-icon"><Droplets size={22} /></span>
        <span>Dairy<span className="brand-light">Flow</span></span>
      </div>
      <p className="nav-caption">WORKSPACE</p>
      <nav>
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <Icon size={18} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-note">
        <div className="note-icon"><Milk size={17} /></div>
        <strong>Fresh every day</strong>
        <p>Products, customers and orders in one place.</p>
      </div>
      <div className="sidebar-footer">DAIRYFLOW MVP · 1.0</div>
    </aside>
  );
}
