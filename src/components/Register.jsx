import { useState } from "react";
import api from "../services/api";

function Register({ onShowLogin }) {

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        salary: ""
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            await api.post("/register", {
                ...form,
                salary: Number(form.salary)
            });

            setSuccess("Account created successfully! Please login.");

            setTimeout(() => {
                onShowLogin();
            }, 1500);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">

            <div className="login-card">

                <div className="login-logo">💰</div>

                <h1>Create Account</h1>

                <p>Start managing your money smarter.</p>

                <form onSubmit={handleRegister}>

                    <label>Full Name</label>

                    <input
                        type="text"
                        name="name"
                        placeholder="Enter your name"
                        value={form.name}
                        onChange={handleChange}
                        required
                    />

                    <label>Email Address</label>

                    <input
                        type="email"
                        name="email"
                        placeholder="Enter your email"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <label>Password</label>

                    <input
                        type="password"
                        name="password"
                        placeholder="Create a password"
                        value={form.password}
                        onChange={handleChange}
                        minLength={6}
                        required
                    />

                    <label>Monthly Salary (₹)</label>

                    <input
                        type="number"
                        name="salary"
                        placeholder="Enter your monthly salary"
                        value={form.salary}
                        onChange={handleChange}
                        min="0"
                        step="0.01"
                        required
                    />

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="success-message">
                            {success}
                        </div>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? "Creating Account..." : "Register"}
                    </button>

                </form>

                <div className="register-redirect">
                    Already have an account?
                    <span onClick={onShowLogin}> Login</span>
                </div>

                <div className="login-footer">
                    Expense Tracker © 2026
                </div>

            </div>
        </div>
    );
}

export default Register;