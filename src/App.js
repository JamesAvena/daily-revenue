import { useState, useEffect } from "react";

function App() {
  // ✅ Default items: Manok, Gulay
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem("items");
    return saved ? JSON.parse(saved) : ["Manok", "Gulay"];
  });

  const [entries, setEntries] = useState(() => {
    const saved = localStorage.getItem("entries");
    return saved ? JSON.parse(saved) : [];
  });

  const [newItem, setNewItem] = useState("");

  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    item: items[0],
    amount: "",
    paid: false,
    notes: "",
  });

  // ✅ Auto-save
  useEffect(() => {
    localStorage.setItem("items", JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem("entries", JSON.stringify(entries));
  }, [entries]);

  const addItem = () => {
    if (!newItem.trim()) return;
    if (items.includes(newItem)) return;
    setItems([...items, newItem]);
    setNewItem("");
  };

  const removeItem = (itemToRemove) => {
    const hasEntries = entries.some(e => e.item === itemToRemove);
    if (hasEntries) {
      alert("You cannot remove an item with existing entries.");
      return;
    }
    setItems(items.filter(i => i !== itemToRemove));
  };

  const addEntry = () => {
    if (!form.amount) return;
    setEntries([...entries, { ...form, amount: Number(form.amount) }]);
    setForm({ ...form, amount: "", paid: false, notes: "" });
  };

  const dailyEntries = entries.filter(e => e.date === form.date);
  const totalPaid = dailyEntries.filter(e => e.paid).reduce((s, e) => s + e.amount, 0);
  const totalDebt = dailyEntries.filter(e => !e.paid).reduce((s, e) => s + e.amount, 0);

  return (
    <div style={{ maxWidth: 420, margin: "auto", padding: 16 }}>
      <h2 style={{ textAlign: "center" }}>📱 Daily Revenue</h2>

      <h4>Add / Remove Items</h4>
      <input
        placeholder="New item"
        value={newItem}
        onChange={e => setNewItem(e.target.value)}
        style={{ width: "100%", padding: 8 }}
      />
      <button style={{ width: "100%", marginTop: 6 }} onClick={addItem}>
        Add Item
      </button>

      {items.map(i => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
          <span>{i}</span>
          <button onClick={() => removeItem(i)}>🗑️</button>
        </div>
      ))}

      <hr />

      <h4>Add Entry</h4>

      <input
        type="date"
        value={form.date}
        onChange={e => setForm({ ...form, date: e.target.value })}
        style={{ width: "100%", padding: 8 }}
      />

      <select
        value={form.item}
        onChange={e => setForm({ ...form, item: e.target.value })}
        style={{ width: "100%", padding: 8, marginTop: 6 }}
      >
        {items.map(i => (
          <option key={i}>{i}</option>
        ))}
      </select>

      <input
        type="number"
        placeholder="Amount"
        value={form.amount}
        onChange={e => setForm({ ...form, amount: e.target.value })}
        style={{ width: "100%", padding: 8, marginTop: 6 }}
      />

      <label>
        <input
          type="checkbox"
          checked={form.paid}
          onChange={e => setForm({ ...form, paid: e.target.checked })}
        />{" "}
        Paid
      </label>

      <textarea
        placeholder="Notes"
        value={form.notes}
        onChange={e => setForm({ ...form, notes: e.target.value })}
        style={{ width: "100%", padding: 8, marginTop: 6 }}
      />

      <button style={{ width: "100%", marginTop: 8 }} onClick={addEntry}>
        Save Entry
      </button>

      <hr />

      <h4>📊 Today</h4>
      <p>✅ Paid: ₱{totalPaid}</p>
      <p>❌ Utang: ₱{totalDebt}</p>

      <h4>📋 Entries</h4>
      {dailyEntries.map((e, i) => (
        <div key={i} style={{ borderBottom: "1px solid #ccc", padding: 6 }}>
          <strong>{e.item}</strong> — ₱{e.amount} {e.paid ? "✅" : "❌"}
          <br />
          <small>{e.notes}</small>
        </div>
      ))}
    </div>
  );
}

export default App;