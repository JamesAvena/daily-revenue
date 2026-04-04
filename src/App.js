import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import Login from "./Login";
import DailyRevenue from "./DailyRevenue";

function App() {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const [theme, setTheme] = useState(
        localStorage.getItem("theme") || "light"
    );


    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
    }, [theme]);

    // 🔐 Listen for login / logout
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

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
                    zIndex: 10
                }}
            >

                <h2 style={{ margin: 0 }}>📱 Daily Revenue</h2>

                <div style={{ display: "flex", gap: 10 }}>
                    <button
                        onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                        style={{ padding: "6px 10px" }}
                    >
                        {theme === "light" ? "🌙 Dark" : "☀️ Light"}
                    </button>

                    <button onClick={() => signOut(auth)}>
                        Logout
                    </button>
                </div>
            </header>

            {/* ✅ Main App */}
            <div style={{ padding: 16 }}>
                <DailyRevenue />
            </div>

        </div>
    );
}

export default App;