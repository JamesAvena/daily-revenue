import { useState } from "react";

export default function MonthlyReport({ entries }) {
  // Default to current month (YYYY-MM)
  const [month, setMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  // Filter entries for the selected month
  const monthlyEntries = entries.filter(e =>
    e.date.startsWith(month)
  );

  const totalPaid = monthlyEntries.reduce(
    (sum, e) => sum + e.amountPaid,
    0
  );

  const totalUnpaid = monthlyEntries.reduce(
    (sum, e) => sum + (e.amountTotal - e.amountPaid),
    0
  );

  const totalOverall = totalPaid + totalUnpaid;

  return (
    <div style={{ maxWidth: 420, margin: "auto" }}>
      <section className="card">
        <h3>Monthly Report</h3>

        <input
          type="month"
          value={month}
          onChange={e => setMonth(e.target.value)}
        />

        {monthlyEntries.length === 0 ? (
          <p style={{ opacity: 0.7, marginTop: 12 }}>
            No entries for this month.
          </p>
        ) : (
          <>
            <p>✅ Paid: ₱{totalPaid}</p>
            <p>⏳ Unpaid: ₱{totalUnpaid}</p>
            <hr />
            <p>
              <strong>📊 Total: ₱{totalOverall}</strong>
            </p>
          </>
        )}
      </section>
    </div>
  );
}