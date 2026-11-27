import { useState } from "react";
import { api } from "../api/http";
import SectionHeader from "../components/SectionHeader";
export default function Reports() {
  const [date, setDate] = useState(new Date().toLocaleDateString("en-CA"));
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  async function load(e) {
    e.preventDefault();
    try {
      setData(await api.get(`/reports/daily?date=${date}`));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <>
      <SectionHeader
        eyebrow="OPERATIONS"
        title="Daily report"
        description="Milk collected and accepted on a selected date."
      />
      <section className="panel" style={{ padding: 24 }}>
        <form onSubmit={load}>
          <label>
            Date{" "}
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>{" "}
          <button className="primary-button">Load report</button>
        </form>
        {error && <p role="alert">{error}</p>}
        {data && (
          <div>
            <p>Collections: {data.collections.count}</p>
            <p>Litres: {data.collections.litres}</p>
            <p>Purchase amount: {data.collections.amount}</p>
            <p>Accepted collections: {data.quality.accepted}</p>
          </div>
        )}
      </section>
    </>
  );
}
