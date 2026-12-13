import { useState } from "react";
import api from "../services/api";

function Login({ onLogin, onShowRegister }) {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            const response = await api.post("/login", {
                email,
                password
            });

            const username = response.data.username;
            const salary = response.data.salary;

            localStorage.setItem("username", username);
            localStorage.setItem("email", response.data.email);
            localStorage.setItem("salary", salary);

            onLogin(username);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data ||
                "Invalid email or password"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">

                <div className="login-logo">💰</div>

                <h1>Expense Tracker</h1>

                <p>Manage your money smarter.</p>

                <form onSubmit={handleLogin}>

                    <label>Email Address</label>

                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label>Password</label>

                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? "Signing in..." : "Login"}
                    </button>

                </form>

                <div className="register-redirect">
                    Don't have an account?
                    <span onClick={onShowRegister}> Register</span>
                </div>

                <div className="login-footer">
                    Expense Tracker © 2026
                </div>

            </div>
        </div>
    );
}

export default Login;