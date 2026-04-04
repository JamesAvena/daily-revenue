import { useState, useEffect } from "react";

/*
  DailyRevenue
  =========================
  - Tab-based UI (Add Entry / Manage Items)
  - Edit item name & default price
  - Sort items by price
  - Add entries with partial payments
  - Edit entries (change paid later)
  - Uses ONLY existing CSS classes
*/

export default function DailyRevenue({
    items,
    setItems,
    entries,
    setEntries,
}) {

    /* =====================
       TAB STATE
       ===================== */
    const [activeTab, setActiveTab] = useState("entry"); // entry | items

    /* =====================
       ADD ITEM
       ===================== */
    const [newItem, setNewItem] = useState("");
    const [newItemPrice, setNewItemPrice] = useState("");

    /* =====================
       EDIT ITEM
       ===================== */
    const [editingItem, setEditingItem] = useState(null);
    const [editName, setEditName] = useState("");
    const [editPrice, setEditPrice] = useState("");

    /* =====================
       SORT ITEMS
       ===================== */
    const [sortOrder, setSortOrder] = useState("asc");
    // Sort entries: "newest" | "oldest"
    const [entrySort, setEntrySort] = useState("newest");
    /* =====================
       ADD ENTRY FORM
       ===================== */
    const [form, setForm] = useState({
        date: new Date().toISOString().slice(0, 10),
        item: "",
        amountTotal: "",
        amountPaid: "",
        notes: "",
    });

    /* =====================
       EDIT ENTRY
       ===================== */
    const [editingEntryId, setEditingEntryId] = useState(null);
    const [editPaid, setEditPaid] = useState("");
    const [editNotes, setEditNotes] = useState("");

    /* =====================
       DEFAULT ITEM
       ===================== */
    useEffect(() => {
        if (items.length > 0 && !form.item) {
            const first = items[0];
            setForm(f => ({
                ...f,
                item: first.name,
                amountTotal: first.defaultPrice.toString(),
                amountPaid: first.defaultPrice.toString(),
            }));
        }
    }, [items, form.item]);

    /* =====================
       ITEM MANAGEMENT
       ===================== */
    const addItem = () => {
        if (!newItem.trim() || !newItemPrice) return;
        if (items.some(i => i.name === newItem)) return;

        setItems([
            ...items,
            { name: newItem, defaultPrice: Number(newItemPrice) },
        ]);

        setNewItem("");
        setNewItemPrice("");
    };

    const startEditItem = (item) => {
        setEditingItem(item.name);
        setEditName(item.name);
        setEditPrice(item.defaultPrice.toString());
    };

    const saveEditItem = () => {
        setItems(items.map(i =>
            i.name === editingItem
                ? { name: editName, defaultPrice: Number(editPrice) }
                : i
        ));
        setEditingItem(null);
    };

    const cancelEditItem = () => setEditingItem(null);

    const removeItem = (name) => {
        if (entries.some(e => e.item === name)) {
            alert("This item has existing entries.");
            return;
        }
        setItems(items.filter(i => i.name !== name));
    };

    const sortedItems = [...items].sort((a, b) =>
        sortOrder === "asc"
            ? a.defaultPrice - b.defaultPrice
            : b.defaultPrice - a.defaultPrice
    );

    /* =====================
       ENTRY MANAGEMENT
       ===================== */
    const addEntry = () => {
        if (!form.amountTotal) return;

        const total = Number(form.amountTotal);
        const paid = Math.min(Number(form.amountPaid) || 0, total);

        setEntries([
            ...entries,
            {
                id: Date.now(),
                date: form.date,
                item: form.item,
                amountTotal: total,
                amountPaid: paid,
                notes: form.notes,
            },
        ]);

        setForm({ ...form, amountTotal: "", amountPaid: "", notes: "" });
    };

    const startEditEntry = (entry) => {
        setEditingEntryId(entry.id);
        setEditPaid(entry.amountPaid.toString());
        setEditNotes(entry.notes || "");
    };

    const saveEditEntry = (entry) => {
        setEntries(entries.map(e =>
            e.id === entry.id
                ? {
                    ...e,
                    amountPaid: Math.min(Number(editPaid) || 0, e.amountTotal),
                    notes: editNotes,
                }
                : e
        ));
        setEditingEntryId(null);
    };

    const cancelEditEntry = () => setEditingEntryId(null);

    const removeEntry = (id) => {
        setEntries(entries.filter(e => e.id !== id));
    };

    /* =====================
       SUMMARY
       ===================== */
    const dailyEntries = [...entries]
        .filter(e => e.date === form.date)
        .sort((a, b) => {
            if (entrySort === "newest") {
                return b.id - a.id; // newest first
            }
            return a.id - b.id;   // oldest first
        });
    const totalPaid = dailyEntries.reduce((s, e) => s + e.amountPaid, 0);
    const totalUnpaid = dailyEntries.reduce(
        (s, e) => s + (e.amountTotal - e.amountPaid),
        0
    );

    /* =====================
       UI
       ===================== */
    return (
        <div className="page-container">

            {/* TABS */}
            <div className="tabs">
                <button
                    className={`tab-btn ${activeTab === "entry" ? "active" : ""}`}
                    onClick={() => setActiveTab("entry")}
                >
                    ➕ Add Entry
                </button>
                <button
                    className={`tab-btn ${activeTab === "items" ? "active" : ""}`}
                    onClick={() => setActiveTab("items")}
                >
                    🧾 Manage Items
                </button>
            </div>

            {/* ITEMS TAB */}
            {activeTab === "items" && (
                <section className="card">
                    <h3>Items</h3>

                    <input
                        placeholder="New item name"
                        value={newItem}
                        onChange={e => setNewItem(e.target.value)}
                    />

                    <input
                        type="number"
                        placeholder="Default price (₱)"
                        value={newItemPrice}
                        onChange={e => setNewItemPrice(e.target.value)}
                    />

                    <button className="secondary-btn" onClick={addItem}>
                        ➕ Add Item
                    </button>

                    <div style={{ marginTop: 12 }}>
                        <button
                            className="secondary-btn"
                            onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
                        >
                            Sort by Price {sortOrder === "asc" ? "↑" : "↓"}
                        </button>
                    </div>

                    {sortedItems.map(item => (
                        <div key={item.name} className="item-row">
                            {editingItem === item.name ? (
                                <div className="entry-actions">
                                    <input
                                        value={editName}
                                        onChange={e => setEditName(e.target.value)}
                                    />
                                    <input
                                        type="number"
                                        value={editPrice}
                                        onChange={e => setEditPrice(e.target.value)}
                                    />
                                    <button onClick={saveEditItem}>💾</button>
                                    <button onClick={cancelEditItem}>✖</button>
                                </div>
                            ) : (
                                <>
                                    <div>
                                        <strong>{item.name}</strong>
                                        <div className="muted-text">
                                            Default: ₱{item.defaultPrice}
                                        </div>
                                    </div>
                                    <div className="entry-actions">
                                        <button onClick={() => startEditItem(item)}>✏️</button>
                                        <button onClick={() => removeItem(item.name)}>🗑</button>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}
                </section>
            )}

            {/* ADD ENTRY TAB */}
            {activeTab === "entry" && (
                <section className="card">
                    <h3>Add Entry</h3>

                    {/* Date */}
                    <label className="muted-text">Date</label>
                    <input
                        type="date"
                        value={form.date}
                        onChange={e =>
                            setForm({ ...form, date: e.target.value })
                        }
                    />

                    {/* Item */}
                    <label className="muted-text">Item</label>
                    <select
                        value={form.item}
                        onChange={e => {
                            const selected = sortedItems.find(i => i.name === e.target.value);
                            setForm({
                                ...form,
                                item: selected.name,
                                amountTotal: selected.defaultPrice,
                                amountPaid: selected.defaultPrice,
                            });
                        }}
                    >
                        {sortedItems.map(i => (
                            <option key={i.name} value={i.name}>
                                {i.name}
                            </option>
                        ))}
                    </select>

                    {/* Total Amount */}
                    <label className="muted-text">Total Amount</label>
                    <input
                        type="number"
                        placeholder="₱0.00"
                        value={form.amountTotal}
                        onChange={e =>
                            setForm({ ...form, amountTotal: e.target.value })
                        }
                    />

                    {/* Amount Paid */}
                    <label className="muted-text">Amount Paid</label>
                    <input
                        type="number"
                        placeholder="₱0.00"
                        value={form.amountPaid}
                        onChange={e =>
                            setForm({ ...form, amountPaid: e.target.value })
                        }
                    />

                    {/* Unpaid Preview */}
                    <div className="muted-text">
                        Unpaid: ₱{Math.max(0, form.amountTotal - form.amountPaid)}
                    </div>

                    {/* Notes */}
                    <label className="muted-text">Notes</label>
                    <textarea
                        placeholder="Optional notes"
                        value={form.notes}
                        onChange={e =>
                            setForm({ ...form, notes: e.target.value })
                        }
                    />

                    <button className="primary-btn" onClick={addEntry}>
                        💾 Save Entry
                    </button>
                </section>
            )}

            {/* SUMMARY */}
            <section className="card">
                <h3>Summary</h3>
                <p>✅ Paid: ₱{totalPaid}</p>
                <p>⏳ Unpaid: ₱{totalUnpaid}</p>
            </section>

            {/* ENTRIES */}
            <section className="card">
                <h3>Entries</h3>

                <button
                    className="secondary-btn"
                    onClick={() =>
                        setEntrySort(entrySort === "newest" ? "oldest" : "newest")
                    }
                >
                    Sort by {entrySort === "newest" ? "Newest ↑" : "Oldest ↓"}
                </button>

                {dailyEntries.map(e => (
                    <div key={e.id} className="entry-row">
                        <strong>{e.item}</strong> — ₱{e.amountTotal}

                        {editingEntryId === e.id ? (
                            <>
                                <input
                                    type="number"
                                    value={editPaid}
                                    onChange={ev => setEditPaid(ev.target.value)}
                                />
                                <textarea
                                    value={editNotes}
                                    onChange={ev => setEditNotes(ev.target.value)}
                                />
                                <div className="entry-actions">
                                    <button onClick={() => saveEditEntry(e)}>💾 Save</button>
                                    <button onClick={cancelEditEntry}>✖ Cancel</button>
                                </div>
                            </>
                        ) : (
                            <>
                                <div>✅ Paid: ₱{e.amountPaid}</div>
                                <div>⏳ Unpaid: ₱{e.amountTotal - e.amountPaid}</div>
                                {e.notes && (
                                    <div className="muted-text">{e.notes}</div>
                                )}
                                <div className="entry-actions">
                                    <button onClick={() => startEditEntry(e)}>✏️ Edit</button>
                                    <button onClick={() => removeEntry(e.id)}>🗑 Delete</button>
                                </div>
                            </>
                        )}
                    </div>
                ))}
            </section>

        </div>
    );
}