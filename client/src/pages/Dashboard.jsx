import { useEffect, useState } from 'react';
import { Milk, Users, ShoppingBag, IndianRupee, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../api/http';
import StatCard from '../components/StatCard';
import SectionHeader from '../components/SectionHeader';
import StatusPill from '../components/StatusPill';

const money = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0
}).format(Number(value || 0));

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard').then(setData).catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <SectionHeader eyebrow="YOUR BUSINESS AT A GLANCE" title="Good morning 👋" description="A quick look at sales and activity for today." />
      {error && <div className="alert error">{error}</div>}
      <div className="stats-grid">
        <StatCard label="Today's sales" value={money(data?.today_sales)} hint={`${data?.today_orders || 0} orders today`} icon={IndianRupee} />
        <StatCard label="Total products" value={data?.product_count ?? '—'} hint={`${Number(data?.stock_units || 0).toLocaleString()} units in stock`} icon={Milk} tone="blue" />
        <StatCard label="Customers" value={data?.customer_count ?? '—'} hint="Registered customers" icon={Users} tone="orange" />
        <StatCard label="Orders today" value={data?.today_orders ?? '—'} hint="Across all customers" icon={ShoppingBag} tone="purple" />
      </div>

      <section className="panel recent-panel">
        <div className="panel-heading">
          <div><h2>Recent orders</h2><p>Your latest customer orders</p></div>
          <Link className="text-link" to="/orders">View all <ArrowUpRight size={15} /></Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>ORDER</th><th>CUSTOMER</th><th>DATE</th><th>AMOUNT</th><th>STATUS</th></tr></thead>
            <tbody>
              {(data?.recentOrders || []).map((order) => (
                <tr key={order.id}>
                  <td className="order-number">#DF-{String(order.id).padStart(4, '0')}</td>
                  <td>{order.customer_name}</td>
                  <td>{new Date(order.created_at).toLocaleDateString('en-IN')}</td>
                  <td className="amount">{money(order.total_amount)}</td>
                  <td><StatusPill status={order.status} /></td>
                </tr>
              ))}
              {data && !data.recentOrders.length && <tr><td colSpan="5" className="empty-cell">No orders yet. Create your first order to see it here.</td></tr>}
              {!data && !error && <tr><td colSpan="5" className="empty-cell">Loading dashboard…</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
      <div className="welcome-strip"><div className="welcome-mark"><Milk size={22} /></div><div><strong>Keep things up to date</strong><p>Check product details and stock before recording new orders.</p></div><Link to="/products">Manage products <ArrowUpRight size={15} /></Link></div>
    </>
  );
}
