// Import React hooks for state and side effects
import { useState, useEffect } from "react";

export default function DailyRevenue({
    items,
    setItems,
    entries,
    setEntries,
}) {

    // Temp input for adding a new item
    const [newItem, setNewItem] = useState("");

    // Form state for creating a new entry
    const [form, setForm] = useState({
        date: new Date().toISOString().slice(0, 10), // Defaults to today
        item: items[0],                              // Selected item
        amount: "",                                  // Peso amount
        paid: false,                                 // Paid or utang
        notes: "",                                   // Optional notes
    });

    /* ===============================
       FIRESTORE DATA LOADING (READ)
       =============================== */



    /* ===============================
       KEEP FORM ITEM IN SYNC
       =============================== */

    // Whenever items change (e.g., loaded from Firestore),
    // ensure the form selects a valid item
    useEffect(() => {
        if (items.length > 0) {
            setForm(f => ({ ...f, item: items[0] }));
        }
    }, [items]);



    /* ===============================
       ITEM MANAGEMENT
       =============================== */

    // Add a new item (e.g., Manok, Gulay)
    const addItem = () => {
        // Prevent empty names or duplicates
        if (!newItem.trim() || items.includes(newItem)) return;

        setItems([...items, newItem]);
        setNewItem("");
    };

    // Remove an item only if it has no existing entries
    const removeItem = (item) => {
        const used = entries.find(e => e.item === item);

        if (used) {
            alert("This item has existing entries.");
            return;
        }

        setItems(items.filter(i => i !== item));
    };

    /* ===============================
       ENTRY MANAGEMENT
       =============================== */

    // Add a new revenue entry
    const addEntry = () => {
        // Prevent adding empty amounts
        if (!form.amount) return;

        setEntries([
            ...entries,
            {
                id: Date.now(),           // Unique ID for deletion
                ...form,                  // Copy form values
                amount: Number(form.amount),
            },
        ]);

        // Reset form fields except date and item
        setForm({ ...form, amount: "", paid: false, notes: "" });
    };

    // Delete a specific entry (paid or utang)
    const removeEntry = (id) => {
        setEntries(entries.filter(e => e.id !== id));
    };

    /* ===============================
       DERIVED DATA (SUMMARY)
       =============================== */

    // Entries filtered by selected date
    const dailyEntries = entries.filter(e => e.date === form.date);

    // Total of PAID entries for the selected day
    const totalPaid = dailyEntries
        .filter(e => e.paid)
        .reduce((s, e) => s + e.amount, 0);

    // Total of UTANG entries for the selected day
    const totalDebt = dailyEntries
        .filter(e => !e.paid)
        .reduce((s, e) => s + e.amount, 0);

    /* ===============================
       UI RENDERING
       =============================== */

    return (
        <div style={{ maxWidth: 420, margin: "auto" }}>

            {/* Item Management */}
            <section className="card">
                <h3>Items</h3>

                <input
                    placeholder="New item"
                    value={newItem}
                    onChange={e => setNewItem(e.target.value)}
                />

                <button onClick={addItem}>➕ Add Item</button>

                {items.map(i => (
                    <div key={i} className="row">
                        <span>{i}</span>
                        <button onClick={() => removeItem(i)}>🗑</button>
                    </div>
                ))}
            </section>

            {/* Add Entry Form */}
            <section className="card">
                <h3>Add Entry</h3>

                <input
                    type="date"
                    value={form.date}
                    onChange={e => setForm({ ...form, date: e.target.value })}
                />

                <select
                    value={form.item}
                    onChange={e => setForm({ ...form, item: e.target.value })}
                >
                    {items.map(i => <option key={i}>{i}</option>)}
                </select>

                <input
                    type="number"
                    placeholder="Amount (₱)"
                    value={form.amount}
                    onChange={e => setForm({ ...form, amount: e.target.value })}
                />

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        marginTop: 10,
                        padding: "12px 14px",
                        borderRadius: 10,
                        background: "var(--muted-bg)",
                        color: "var(--text-color)"
                    }}
                >
                    <input
                        type="checkbox"
                        checked={form.paid}
                        onChange={e => setForm({ ...form, paid: e.target.checked })}
                        style={{ transform: "scale(1.3)" }}
                    />
                    <span style={{ fontSize: 16, fontWeight: 500 }}>
                        Mark as Paid
                    </span>
                </div>

                <textarea
                    placeholder="Notes"
                    value={form.notes}
                    onChange={e => setForm({ ...form, notes: e.target.value })}
                />

                <button onClick={addEntry}>💾 Save Entry</button>
            </section>

            {/* Daily Summary */}
            <section className="card">
                <h3>Summary</h3>
                <p>✅ Paid: ₱{totalPaid}</p>
                <p>⏳ Unpaid: ₱{totalDebt}</p>
            </section>

            {/* Entries List */}
            <section className="card">
                <h3>Entries</h3>

                {dailyEntries.map(e => (
                    <div key={e.id} className="entry">
                        {/* Item + Amount */}
                        <strong>{e.item}</strong> — ₱{e.amount}
                        {e.paid ? " ✅ Paid" : " ⏳ Unpaid"}

                        {/* Notes */}
                        {e.notes && (
                            <div style={{ marginTop: 4, fontSize: 13, opacity: 0.85 }}>
                                {e.notes}
                            </div>
                        )}

                        {/* Action buttons */}
                        <div
                            style={{
                                display: "flex",
                                gap: 10,
                                marginTop: 10
                            }}
                        >
                            <button
                                style={{ flex: 1 }}
                                //onClick={() => startEdit(e)}   // edit logic comes next
                            >
                                ✏️ Edit
                            </button>

                            <button
                                style={{ flex: 1 }}
                                onClick={() => removeEntry(e.id)}
                            >
                                🗑 Delete
                            </button>
                        </div>
                    </div>
                ))}
            </section>

        </div>
    );
}