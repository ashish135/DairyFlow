export default function StatusPill({ status }) {
  const value = (status || 'Pending').toLowerCase();
  return <span className={`status-pill ${value}`}>{status}</span>;
}
