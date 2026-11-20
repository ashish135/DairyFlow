import { useEffect, useState } from 'react';
import { Plus, Search, Trash2, UserRound } from 'lucide-react';
import { api } from '../api/http';
import SectionHeader from '../components/SectionHeader';
import Modal from '../components/Modal';

const empty = { name: '', phone: '', email: '', address: '' };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  async function load() {
    try { setCustomers(await api.get('/customers')); }
    catch (err) { setError(err.message); }
  }
  useEffect(() => { load(); }, []);

  async function save(event) {
    event.preventDefault();
    try {
      await api.post('/customers', form);
      setOpen(false); setForm(empty); setError(''); await load();
    } catch (err) { setError(err.message); }
  }

  async function remove(customer) {
    if (!window.confirm(`Delete ${customer.name}?`)) return;
    try { await api.delete(`/customers/${customer.id}`); await load(); }
    catch (err) { setError(err.message); }
  }

  const filtered = customers.filter((customer) =>
    `${customer.name} ${customer.phone || ''} ${customer.email || ''}`.toLowerCase().includes(query.toLowerCase())
  );

  return <>
    <SectionHeader eyebrow="RELATIONSHIPS" title="Customers" description="Save contact details for your regular customers."
      action={<button className="primary-button" onClick={() => { setForm(empty); setOpen(true); }}><Plus size={17} /> Add customer</button>} />
    {error && <div className="alert error">{error}</div>}
    <section className="panel">
      <div className="toolbar"><div><h2>Customers</h2><p>{customers.length} registered customers</p></div>
        <label className="search-box"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search customers…" /></label>
      </div>
      <div className="customer-grid">
        {filtered.map((customer) => <article className="customer-card" key={customer.id}>
          <div className="customer-top"><span className="avatar"><UserRound size={20} /></span><button className="subtle-action" onClick={() => remove(customer)} aria-label="Delete customer"><Trash2 size={16} /></button></div>
          <h3>{customer.name}</h3><p>{customer.email || 'No email added'}</p>
          <div className="customer-meta"><span>{customer.phone || 'No phone'}</span><span>{customer.address || 'Address not added'}</span></div>
        </article>)}
        {!filtered.length && <p className="empty-cell">No customers found. Add your first customer.</p>}
      </div>
    </section>
    {open && <Modal title="Add a customer" onClose={() => setOpen(false)}>
      <form className="form-grid" onSubmit={save}>
        <label className="full-field">Full name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
        <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label className="full-field">Address<input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
        <div className="form-actions full-field"><button type="button" className="secondary-button" onClick={() => setOpen(false)}>Cancel</button><button className="primary-button">Save customer</button></div>
      </form>
    </Modal>}
  </>;
}
