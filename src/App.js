import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

import Login from "./Login";
import DailyRevenue from "./DailyRevenue";
import MonthlyReport from "./MonthlyReport";
import ItemReport from "./ItemReport";


function App() {

    const [items, setItems] = useState([]);
    const [entries, setEntries] = useState([]);
    const [loaded, setLoaded] = useState(false);

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const [theme, setTheme] = useState(
        localStorage.getItem("theme") || "light"
    );

    const [page, setPage] = useState("daily");

    const navButtonStyle = (active) => ({
        padding: "6px 14px",
        borderRadius: 999,               // pill shape
        fontWeight: active ? "600" : "normal",
        background: active ? "var(--muted-bg)" : "transparent",
        color: "var(--text-color)",
        border: "1px solid var(--border-color)",
    });

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
    }, [theme]);

    // 🔐 Listen for login / logout
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);

            // ✅ CRITICAL: reset state when switching users
            setItems([]);
            setEntries([]);
            setLoaded(false);

            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    useEffect(() => {
        if (!user) return;

        const loadData = async () => {
            const ref = doc(db, "users", user.uid);
            const snap = await getDoc(ref);

            if (snap.exists()) {
                const data = snap.data();

                // ✅ NORMALIZE ITEMS (string → object)
                const normalizedItems = (data.items || []).map(i => {
                    if (typeof i === "string") {
                        return { name: i, defaultPrice: 0 };
                    }
                    return i;
                });

                setItems(normalizedItems);
                setEntries(data.entries || []);
            } else {
                // ✅ Initial default data
                const defaults = [
                    { name: "Manok", defaultPrice: 150 },
                    { name: "Gulay", defaultPrice: 350 },
                ];

                await setDoc(ref, {
                    items: defaults,
                    entries: [],
                });

                setItems(defaults);
                setEntries([]);
            }

            setLoaded(true);
        };

        loadData();
    }, [user]);

    useEffect(() => {
        if (!loaded || !user) return;
        if (!Array.isArray(items) || !Array.isArray(entries)) return;

        const saveData = async () => {
            const ref = doc(db, "users", user.uid);
            await setDoc(ref, { items, entries });
        };

        saveData();
    }, [items, entries, loaded, user]);



    // ⏳ Wait until Firebase checks auth
    if (loading) {
        return <p style={{ textAlign: "center" }}>Loading...</p>;
    }

    // 🚪 Not logged in → show Login
    if (!user) {
        return <Login />;
    }

    // ✅ Logged in → show Daily Revenue app
    return (
        <div>

            {/* ✅ Header */}
            <header
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 16px",
                    background: "var(--card-bg)",
                    color: "var(--text-color)",
                    borderBottom: "1px solid var(--border-color)",
                    position: "sticky",
                    top: 0,
                    zIndex: 10,
                    marginBottom: 6
                }}
            >

                <h2 style={{ margin: 0 }}>📱 Daily Revenue</h2>


                <div style={{ display: "flex", gap: 8 }}>

                    <button
                        onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                    >
                        {theme === "light" ? "🌙 Dark" : "☀️ Light"}
                    </button>

                    <button onClick={() => signOut(auth)}>
                        Logout
                    </button>
                </div>

            </header>

            {/* ✅ Simple centered navigation bar */}
            <div
                style={{
                    display: "flex",
                    justifyContent: "center",
                    gap: 12,
                    padding: "12px 0",
                    background: "var(--card-bg)",
                    borderBottom: "1px solid var(--border-color)",
                }}
            >
                <button
                    onClick={() => setPage("daily")}
                    style={navButtonStyle(page === "daily")}
                >
                    Daily
                </button>

                <button
                    onClick={() => setPage("monthly")}
                    style={navButtonStyle(page === "monthly")}
                >
                    Monthly
                </button>

                <button
                    onClick={() => setPage("items")}
                    style={navButtonStyle(page === "items")}
                >
                    Items
                </button>
            </div>

            {/* ✅ Main App */}
            <div style={{ padding: 16 }}>
                {page === "daily" && (
                    <DailyRevenue
                        items={items}
                        setItems={setItems}
                        entries={entries}
                        setEntries={setEntries}
                    />
                )}

                {page === "monthly" && (
                    <MonthlyReport entries={entries} />
                )}

                {page === "items" && (
                    <ItemReport entries={entries} />
                )}
            </div>

        </div>
    );
}

export default App;