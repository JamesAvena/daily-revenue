import { useState } from "react";

export default function ItemReport({ entries }) {
    const [month, setMonth] = useState(
        new Date().toISOString().slice(0, 7)
    );

    const monthlyEntries = entries.filter(e =>
        e.date.startsWith(month)
    );

    const byItem = {};

    monthlyEntries.forEach(e => {
        if (!byItem[e.item]) {
            byItem[e.item] = { paid: 0, unpaid: 0 };
        }
        if (e.paid) byItem[e.item].paid += e.amount;
        else byItem[e.item].unpaid += e.amount;
    });

    return (
        <div style={{ maxWidth: 420, margin: "auto" }}>
            <section className="card">
                <h3>Item Report</h3>

                <input
                    type="month"
                    value={month}
                    onChange={e => setMonth(e.target.value)}
                />

                {Object.entries(byItem).map(([item, data]) => (
                    <div key={item} className="card" style={{ marginTop: 12 }}>
                        <strong>{item}</strong>
                        <p>✅ Paid: ₱{data.paid}</p>
                        <p>⏳ Unpaid: ₱{data.unpaid}</p>
                        <p>
                            <strong>📊 Total: ₱{data.paid + data.unpaid}</strong>
                        </p>
                    </div>
                ))}

                {Object.keys(byItem).length === 0 && (
                    <p style={{ opacity: 0.6, marginTop: 12 }}>
                        No data for this month.
                    </p>
                )}
            </section>
        </div>
    );
}