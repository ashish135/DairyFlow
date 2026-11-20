import { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Milk } from 'lucide-react';
import { api } from '../api/http';
import SectionHeader from '../components/SectionHeader';
import Modal from '../components/Modal';

const blank = { name: '', category: 'Milk', unit: 'Litre', price: '', stock_quantity: '', description: '' };
const money = (value) => `₹${Number(value || 0).toFixed(2)}`;

export default function Products() {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    try { setProducts(await api.get('/products')); setError(''); }
    catch (err) { setError(err.message); }
  }
  useEffect(() => { load(); }, []);

  function openCreate() { setEditing('new'); setForm(blank); setError(''); }
  function openEdit(product) { setEditing(product.id); setForm({ ...product }); setError(''); }
  function update(field, value) { setForm((current) => ({ ...current, [field]: value })); }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const payload = { ...form, price: Number(form.price), stock_quantity: Number(form.stock_quantity) };
      if (editing === 'new') await api.post('/products', payload);
      else await api.put(`/products/${editing}`, payload);
      setEditing(null);
      await load();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function remove(product) {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    try { await api.delete(`/products/${product.id}`); await load(); }
    catch (err) { setError(err.message); }
  }

  const filtered = products.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <SectionHeader eyebrow="CATALOGUE" title="Products" description="Add your products and update prices or available stock."
        action={<button className="primary-button" onClick={openCreate}><Plus size={17} /> Add product</button>} />
      {error && <div className="alert error">{error}</div>}
      <section className="panel">
        <div className="toolbar">
          <div><h2>Products</h2><p>{products.length} products in your catalogue</p></div>
          <label className="search-box"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a product…" /></label>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>PRICE</th><th>IN STOCK</th><th>STATUS</th><th></th></tr></thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id}>
                  <td><div className="product-cell"><span className="product-thumb"><Milk size={18} /></span><div><strong>{product.name}</strong><small>{product.description || product.unit}</small></div></div></td>
                  <td>{product.category}</td><td className="amount">{money(product.price)} <small>/{product.unit}</small></td>
                  <td>{Number(product.stock_quantity).toLocaleString()} {product.unit}</td>
                  <td><span className={`stock-label ${Number(product.stock_quantity) < 10 ? 'low' : 'available'}`}>{Number(product.stock_quantity) < 10 ? 'Low stock' : 'Available'}</span></td>
                  <td><div className="row-actions"><button onClick={() => openEdit(product)} aria-label="Edit product"><Pencil size={16} /></button><button onClick={() => remove(product)} aria-label="Delete product"><Trash2 size={16} /></button></div></td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan="6" className="empty-cell">No matching products found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
      {editing !== null && <Modal title={editing === 'new' ? 'Add a product' : 'Edit product'} onClose={() => setEditing(null)}>
        <form className="form-grid" onSubmit={save}>
          <label className="full-field">Product name<input required value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="e.g. Full Cream Milk" /></label>
          <label>Category<select value={form.category} onChange={(e) => update('category', e.target.value)}><option>Milk</option><option>Curd</option><option>Butter</option><option>Cheese</option><option>Ghee</option><option>Other</option></select></label>
          <label>Unit<select value={form.unit} onChange={(e) => update('unit', e.target.value)}><option>Litre</option><option>Kg</option><option>Pack</option><option>Piece</option></select></label>
          <label>Price (₹)<input required min="0" step="0.01" type="number" value={form.price} onChange={(e) => update('price', e.target.value)} /></label>
          <label>Stock quantity<input required min="0" step="0.01" type="number" value={form.stock_quantity} onChange={(e) => update('stock_quantity', e.target.value)} /></label>
          <label className="full-field">Description<textarea rows="2" value={form.description || ''} onChange={(e) => update('description', e.target.value)} placeholder="A short product description" /></label>
          <div className="form-actions full-field"><button type="button" className="secondary-button" onClick={() => setEditing(null)}>Cancel</button><button disabled={busy} className="primary-button">{busy ? 'Saving…' : 'Save product'}</button></div>
        </form>
      </Modal>}
    </>
  );
}
