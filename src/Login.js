import { useState } from "react";
import { auth } from "./firebase";
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
} from "firebase/auth";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isRegister, setIsRegister] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            if (isRegister) {
                await createUserWithEmailAndPassword(auth, email, password);
            } else {
                await signInWithEmailAndPassword(auth, email, password);
            }
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div style={{ maxWidth: 400, margin: "50px auto" }}>
            <h2 style={{ textAlign: "center" }}>
                {isRegister ? "Register" : "Login"}
            </h2>

            <form onSubmit={handleSubmit}>
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{ width: "100%", padding: 8, marginBottom: 8 }}
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{ width: "100%", padding: 8, marginBottom: 8 }}
                />

                {error && (
                    <p style={{ color: "red", fontSize: 14 }}>{error}</p>
                )}

                <button style={{ width: "100%", padding: 8 }} type="submit">
                    {isRegister ? "Create Account" : "Login"}
                </button>
            </form>

            <p style={{ textAlign: "center", marginTop: 10 }}>
                {isRegister ? "Already have an account?" : "No account yet?"}{" "}
                <button
                    onClick={() => setIsRegister(!isRegister)}
                    style={{ border: "none", background: "none", color: "blue" }}
                >
                    {isRegister ? "Login" : "Register"}
                </button>
            </p>
        </div>
    );
}