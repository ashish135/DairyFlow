import { useEffect, useState } from 'react';
import { Plus, ShoppingBag, RefreshCw } from 'lucide-react';
import { api } from '../api/http';
import SectionHeader from '../components/SectionHeader';
import Modal from '../components/Modal';
import StatusPill from '../components/StatusPill';

const money = (value) => `₹${Number(value || 0).toFixed(2)}`;

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [open, setOpen] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState([{ product_id: '', quantity: 1 }]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const [orderData, productData, customerData] = await Promise.all([
        api.get('/orders'), api.get('/products'), api.get('/customers')
      ]);
      setOrders(orderData); setProducts(productData); setCustomers(customerData); setError('');
    } catch (err) { setError(err.message); }
  }
  useEffect(() => { load(); }, []);

  function changeLine(index, field, value) {
    setLines((current) => current.map((line, i) => i === index ? { ...line, [field]: value } : line));
  }
  function addLine() { setLines((current) => [...current, { product_id: '', quantity: 1 }]); }
  function removeLine(index) { setLines((current) => current.length === 1 ? current : current.filter((_, i) => i !== index)); }

  const total = lines.reduce((sum, line) => {
    const product = products.find((item) => item.id === Number(line.product_id));
    return sum + (product ? Number(product.price) * Number(line.quantity || 0) : 0);
  }, 0);

  async function createOrder(event) {
    event.preventDefault(); setBusy(true);
    try {
      await api.post('/orders', { customer_id: Number(customerId), items: lines.map((line) => ({
        product_id: Number(line.product_id), quantity: Number(line.quantity)
      })), notes });
      setOpen(false); setLines([{ product_id: '', quantity: 1 }]); setCustomerId(''); setNotes('');
      await load();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function updateStatus(order, status) {
    try { await api.patch(`/orders/${order.id}/status`, { status }); await load(); }
    catch (err) { setError(err.message); }
  }

  return <>
    <SectionHeader eyebrow="SALES & FULFILMENT" title="Orders" description="Record an order and update its status as it is completed."
      action={<button className="primary-button" onClick={() => setOpen(true)}><Plus size={17} /> New order</button>} />
    {error && <div className="alert error">{error}</div>}
    <section className="panel">
      <div className="toolbar"><div><h2>All orders</h2><p>Most recent 100 orders</p></div><button className="secondary-button compact" onClick={load}><RefreshCw size={15} /> Refresh</button></div>
      <div className="table-wrap"><table>
        <thead><tr><th>ORDER</th><th>CUSTOMER</th><th>ITEMS</th><th>DATE</th><th>TOTAL</th><th>STATUS</th><th>ACTION</th></tr></thead>
        <tbody>{orders.map((order) => <tr key={order.id}>
          <td className="order-number">#DF-{String(order.id).padStart(4, '0')}</td>
          <td><strong>{order.customer_name}</strong><small className="cell-sub">{order.customer_phone}</small></td>
          <td>{order.items?.length || 0} items</td>
          <td>{new Date(order.created_at).toLocaleDateString('en-IN')}</td>
          <td className="amount">{money(order.total_amount)}</td>
          <td><StatusPill status={order.status} /></td>
          <td>{order.status !== 'Cancelled' && order.status !== 'Delivered' &&
            <select className="status-select" value={order.status} onChange={(e) => updateStatus(order, e.target.value)}>
              <option>Pending</option><option>Confirmed</option><option>Delivered</option><option>Cancelled</option>
            </select>}
          </td>
        </tr>)}
        {!orders.length && <tr><td colSpan="7" className="empty-cell"><ShoppingBag size={22} /><br />No orders yet. Create your first order.</td></tr>}
        </tbody></table></div>
    </section>
    {open && <Modal title="Create a new order" onClose={() => setOpen(false)}>
      <form onSubmit={createOrder}>
        <label className="form-label">Customer<select required value={customerId} onChange={(e) => setCustomerId(e.target.value)}><option value="">Select customer</option>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</select></label>
        <div className="order-lines-heading"><strong>Order items</strong><button type="button" className="text-link" onClick={addLine}><Plus size={14} /> Add item</button></div>
        {lines.map((line, index) => <div className="order-line" key={index}>
          <select required value={line.product_id} onChange={(e) => changeLine(index, 'product_id', e.target.value)}><option value="">Choose product</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name} — ₹{product.price} ({product.stock_quantity} {product.unit})</option>)}</select>
          <input aria-label="Quantity" type="number" min="0.01" step="0.01" required value={line.quantity} onChange={(e) => changeLine(index, 'quantity', e.target.value)} />
          <button type="button" className="remove-line" onClick={() => removeLine(index)} aria-label="Remove line">×</button>
        </div>)}
        <label className="form-label">Notes (optional)<textarea rows="2" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Delivery instructions…" /></label>
        <div className="order-total"><span>Estimated total</span><strong>{money(total)}</strong></div>
        <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setOpen(false)}>Cancel</button><button disabled={busy} className="primary-button">{busy ? 'Creating…' : 'Create order'}</button></div>
      </form>
    </Modal>}
  </>;
}
