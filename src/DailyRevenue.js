// Import Firestore database instance
import { db } from "./firebase";

// Import Firestore helpers for reading and writing documents
import { doc, getDoc, setDoc } from "firebase/firestore";

// Import React hooks for state and side effects
import { useState, useEffect } from "react";

export default function DailyRevenue() {

    /* ===============================
       STATE DECLARATIONS
       =============================== */

    // List of item names (Manok, Gulay, etc.)
    // Initially set to defaults, later overwritten by Firestore
    const [items, setItems] = useState(["Manok", "Gulay"]);

    // All revenue entries (paid and utang)
    const [entries, setEntries] = useState([]);

    // Flag to indicate that Firestore data has finished loading
    // Prevents overwriting database with empty state on first render
    const [loaded, setLoaded] = useState(false);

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

    // Load shared data from Firestore when the app starts
    useEffect(() => {
        const loadData = async () => {
            // Reference to the shared app document
            const ref = doc(db, "shared", "app");

            // Read data from Firestore
            const snap = await getDoc(ref);

            if (snap.exists()) {
                // If data exists, load it into state
                const data = snap.data();
                setItems(data.items || ["Manok", "Gulay"]);
                setEntries(data.entries || []);
            } else {
                // If not, create initial structure in Firestore
                await setDoc(ref, {
                    items: ["Manok", "Gulay"],
                    entries: []
                });
            }

            // Mark initial loading as complete
            setLoaded(true);
        };

        loadData();
    }, []);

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
       FIRESTORE DATA SAVING (WRITE)
       =============================== */

    // Save items and entries to Firestore whenever they change
    useEffect(() => {
        // Do not save until initial Firestore load is done
        if (!loaded) return;

        const saveData = async () => {
            const ref = doc(db, "shared", "app");

            // Overwrite Firestore document with current state
            await setDoc(ref, { items, entries });
        };

        saveData();
    }, [items, entries, loaded]);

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
                <p>❌ Utang: ₱{totalDebt}</p>
            </section>

            {/* Entries List */}
            <section className="card">
                <h3>Entries</h3>

                {dailyEntries.map(e => (
                    <div key={e.id} className="entry">
                        <strong>{e.item}</strong> — ₱{e.amount}
                        {e.paid ? " ✅" : " ❌"}
                        <br />
                        <small>{e.notes}</small>
                        <button onClick={() => removeEntry(e.id)}>Delete</button>
                    </div>
                ))}
            </section>

        </div>
    );
}