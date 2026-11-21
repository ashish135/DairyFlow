import { useEffect, useState } from 'react';
import { api } from '../api/http';
import SectionHeader from '../components/SectionHeader';

const fields = [{"key": "farmer_id", "label": "Farmer ID", "type": "number", "min": 1}, {"key": "collection_date", "label": "Collection date", "type": "date"}, {"key": "shift", "label": "Shift (Morning or Evening)"}, {"key": "litres", "label": "Litres", "type": "number", "step": "0.01", "min": "0.01"}, {"key": "fat_percent", "label": "Fat %", "type": "number", "step": "0.01", "min": "0"}, {"key": "rate_per_litre", "label": "Rate per litre", "type": "number", "step": "0.01", "min": "0"}];
const initial = Object.fromEntries(fields.map(field => [field.key, '']));

export default function Collections() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  async function load() {
    try { setRows(await api.get('/collections')); setError(''); }
    catch (err) { setError(err.message); }
  }
  useEffect(() => { load(); }, []);
  async function save(event) {
    event.preventDefault(); setSaving(true);
    try {
      await api.post('/collections', form);
      setForm(initial); await load();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  return <>
    <SectionHeader eyebrow="OPERATIONS" title="Milk collections" description="Track daily dairy operations." />
    {error && <div className="alert error" role="alert">{error}</div>}
    <section className="panel" style={{padding: 24, marginBottom: 20}}>
      <h2>New entry</h2>
      <form className="form-grid" onSubmit={save}>
        {fields.map(field => <label key={field.key}>{field.label}
          <input required={field.required !== false} type={field.type || 'text'} step={field.step || undefined}
            min={field.min || undefined} value={form[field.key]}
            onChange={e => setForm({...form, [field.key]: e.target.value})} />
        </label>)}
        <div className="form-actions full-field"><button className="primary-button" disabled={saving}>{saving ? 'Saving…' : 'Save entry'}</button></div>
      </form>
    </section>
    <section className="panel" style={{padding: 24, overflowX: 'auto'}}>
      <h2>Recent entries</h2>
      <table style={{width: '100%', textAlign: 'left', borderSpacing: '0 12px'}}><thead><tr>
        {Object.keys(rows[0] || {}).map(key => <th key={key} style={{paddingRight: 16}}>{key.replaceAll('_',' ')}</th>)}
      </tr></thead><tbody>{rows.map((row, index) => <tr key={row.id || index}>
        {Object.entries(row).map(([key, value]) => <td key={key} style={{paddingRight: 16, whiteSpace: 'nowrap'}}>{value == null ? '—' : String(value)}</td>)}
      </tr>)}</tbody></table>
      {!rows.length && <p>No entries yet.</p>}
    </section>
  </>;
}
