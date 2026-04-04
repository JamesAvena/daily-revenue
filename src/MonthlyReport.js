import { useState } from "react";

export default function MonthlyReport({ entries }) {
    const [month, setMonth] = useState(
        new Date().toISOString().slice(0, 7) // YYYY-MM
    );

    // Filter entries for selected month
    const monthlyEntries = entries.filter(e =>
        e.date.startsWith(month)
    );

    const totalPaid = monthlyEntries
        .filter(e => e.paid)
        .reduce((s, e) => s + e.amount, 0);

    const totalUnpaid = monthlyEntries
        .filter(e => !e.paid)
        .reduce((s, e) => s + e.amount, 0);

    return (
        <div style={{ maxWidth: 420, margin: "auto" }}>
            <section className="card">
                <h3>Monthly Report</h3>

                <input
                    type="month"
                    value={month}
                    onChange={e => setMonth(e.target.value)}
                />

                <div style={{ marginTop: 16 }}>
                    <p>✅ Paid: ₱{totalPaid}</p>
                    <p>⏳ Unpaid: ₱{totalUnpaid}</p>
                    <hr />
                    <p><strong>📊 Total: ₱{totalPaid + totalUnpaid}</strong></p>
                </div>
            </section>
        </div>
    );
}
