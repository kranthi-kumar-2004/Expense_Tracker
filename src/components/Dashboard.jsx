import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import Header from "./Header";

function Dashboard({ username, onLogout }) {

    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);

    const [title, setTitle] = useState("");
    const [amount, setAmount] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [date, setDate] = useState(
        new Date().toISOString().split("T")[0]
    );

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Get monthly salary from localStorage
    const salary = Number(localStorage.getItem("salary") || 0);

    // Current month in YYYY-MM format
    const currentMonth = new Date().toISOString().slice(0, 7);

    // ================= FETCH DATA =================

    const fetchData = async () => {

        try {

            const [transactionResponse, categoryResponse] =
                await Promise.all([
                    api.get("/transactions", {
                        headers: { username }
                    }),
                    api.get("/categories")
                ]);

            setTransactions(transactionResponse.data);
            setCategories(categoryResponse.data);
            setError("");

        } catch (err) {
            console.error("Failed to load dashboard", err);
            setError("Unable to load dashboard data.");
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // ================= ADD EXPENSE =================

    const addExpense = async (e) => {

        e.preventDefault();

        if (!categoryId) {
            setError("Please select a category.");
            return;
        }

        setLoading(true);
        setError("");

        try {

            await api.post(
                "/transactions",
                {
                    amount: Number(amount),
                    description: title,
                    transactionDate: date,
                    type: "EXPENSE",
                    category: {
                        categoryId: Number(categoryId)
                    }
                },
                {
                    headers: { username }
                }
            );

            setTitle("");
            setAmount("");
            setCategoryId("");

            await fetchData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to add expense."
            );
        } finally {
            setLoading(false);
        }
    };

    // ================= DELETE EXPENSE =================

    const deleteExpense = async (id) => {

        if (!window.confirm("Delete this expense?")) return;

        try {

            await api.delete(`/transactions/${id}`, {
                headers: { username }
            });

            await fetchData();

        } catch {
            setError("Unable to delete expense.");
        }
    };

    // ================= TOTAL EXPENSES =================

    const totalSpent = useMemo(() =>
        transactions
            .filter(t => t.type === "EXPENSE")
            .reduce((sum, t) => sum + Number(t.amount), 0),
        [transactions]
    );

    // ================= TOTAL INCOME =================

    const totalIncome = useMemo(() =>
        transactions
            .filter(t => t.type === "INCOME")
            .reduce((sum, t) => sum + Number(t.amount), 0),
        [transactions]
    );

    // ================= CURRENT MONTH EXPENSES =================

    const monthlySpent = useMemo(() => {

        return transactions
            .filter(t =>
                t.type === "EXPENSE" &&
                t.transactionDate?.startsWith(currentMonth)
            )
            .reduce((sum, t) => sum + Number(t.amount), 0);

    }, [transactions, currentMonth]);

    // ================= REMAINING BALANCE =================

    const remainingBalance = salary - monthlySpent;

    // ================= EXPENSES =================

    const expenses = transactions.filter(
        t => t.type === "EXPENSE"
    );

    // ================= CATEGORY TOTALS =================

    const categoryTotals = useMemo(() => {

        const result = {};

        expenses.forEach(t => {
            const name = t.category?.categoryName || "Other";

            result[name] = (result[name] || 0) + Number(t.amount);
        });

        return Object.entries(result);

    }, [expenses]);

    // ================= DAILY TOTALS =================

    const dailyTotals = useMemo(() => {

        const result = {};

        expenses.forEach(t => {
            const day = t.transactionDate;

            result[day] = (result[day] || 0) + Number(t.amount);
        });

        return Object.entries(result)
            .sort((a, b) => a[0].localeCompare(b[0]))
            .slice(-7);

    }, [expenses]);

    const maxDaily = Math.max(
        1,
        ...dailyTotals.map(item => item[1])
    );

    // ================= CURRENCY FORMAT =================

    const formatCurrency = (value) =>
        Number(value).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    // ================= UI =================

    return (

        <div className="dashboard">

            <Header
                username={username}
                onLogout={onLogout}
            />

            <div className="dashboard-title">
                <h1>Expense Dashboard</h1>
                <p>Track your spending and manage your money.</p>
            </div>

            {error && (
                <div className="dashboard-error">{error}</div>
            )}

            <div className="dashboard-grid">

                {/* LEFT SIDE */}

                <div className="left-section">

                    {/* ADD EXPENSE */}

                    <div className="card">

                        <h2>Add Expense</h2>

                        <form onSubmit={addExpense}>

                            <input
                                type="text"
                                placeholder="Expense title"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                required
                            />

                            <input
                                type="number"
                                placeholder="Amount (₹)"
                                min="0.01"
                                step="0.01"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                required
                            />

                            <select
                                value={categoryId}
                                onChange={e => setCategoryId(e.target.value)}
                                required
                            >
                                <option value="">Select Category</option>

                                {categories
                                    .filter(c => c.type === "EXPENSE")
                                    .map(c => (
                                        <option
                                            key={c.categoryId}
                                            value={c.categoryId}
                                        >
                                            {c.categoryName}
                                        </option>
                                    ))}
                            </select>

                            <input
                                type="date"
                                value={date}
                                onChange={e => setDate(e.target.value)}
                                required
                            />

                            <button type="submit" disabled={loading}>
                                {loading ? "Adding..." : "Add Expense"}
                            </button>

                        </form>

                        {categories.length === 0 && (
                            <p>No categories found. Add categories first.</p>
                        )}

                    </div>

                    {/* RECENT EXPENSES */}

                    <div className="card">

                        <div className="card-heading">
                            <h2>Recent Expenses</h2>
                            <span>₹{formatCurrency(totalSpent)}</span>
                        </div>

                        {expenses.length === 0 ? (

                            <p className="empty">
                                No expenses yet.
                            </p>

                        ) : (

                            expenses.slice(-5).reverse().map(t => (

                                <div className="expense-item" key={t.transactionId}>

                                    <div>
                                        <strong>{t.description}</strong>
                                        <small>
                                            {t.category?.categoryName || "Other"}
                                            {" · "}
                                            {t.transactionDate}
                                        </small>
                                    </div>

                                    <div className="expense-actions">

                                        <strong>
                                            -₹{formatCurrency(t.amount)}
                                        </strong>

                                        <button
                                            className="delete-btn"
                                            onClick={() =>
                                                deleteExpense(t.transactionId)
                                            }
                                        >
                                            ✕
                                        </button>

                                    </div>

                                </div>

                            ))

                        )}

                    </div>

                </div>

                {/* RIGHT SIDE */}

                <div className="right-section">

                    {/* FINANCIAL SUMMARY */}

                    <div className="stats-grid">

                        <div className="card stat-card">
                            <span>Monthly Salary</span>
                            <h2>₹{formatCurrency(salary)}</h2>
                        </div>

                        <div className="card stat-card">
                            <span>Monthly Expenses</span>
                            <h2>₹{formatCurrency(monthlySpent)}</h2>
                        </div>

                        <div className="card stat-card">
                            <span>Remaining Balance</span>
                            <h2 className={
                                remainingBalance < 0
                                    ? "negative-balance"
                                    : "positive-balance"
                            }>
                                ₹{formatCurrency(remainingBalance)}
                            </h2>
                        </div>

                        <div className="card stat-card">
                            <span>Total Transactions</span>
                            <h2>{transactions.length}</h2>
                        </div>

                        <div className="card stat-card">
                            <span>All-Time Expenses</span>
                            <h2>₹{formatCurrency(totalSpent)}</h2>
                        </div>

                        <div className="card stat-card">
                            <span>Total Income</span>
                            <h2>₹{formatCurrency(totalIncome)}</h2>
                        </div>

                    </div>

                    {/* SPENDING CHART */}

                    <div className="card">

                        <h2>Spending Over Time</h2>

                        {dailyTotals.length === 0 ? (

                            <p className="empty">
                                No spending data available.
                            </p>

                        ) : (

                            <div className="chart">

                                {dailyTotals.map(([day, value]) => (

                                    <div className="chart-column" key={day}>

                                        <span>₹{value.toFixed(0)}</span>

                                        <div
                                            className="chart-bar"
                                            style={{
                                                height: `${Math.max(5, value / maxDaily * 160)}px`
                                            }}
                                        />

                                        <small>{day.slice(5)}</small>

                                    </div>

                                ))}

                            </div>

                        )}

                    </div>

                    {/* CATEGORY ANALYSIS */}

                    <div className="card">

                        <h2>Expenses By Category</h2>

                        {categoryTotals.length === 0 ? (

                            <p className="empty">
                                No category data available.
                            </p>

                        ) : (

                            categoryTotals.map(([name, value]) => (

                                <div className="category-row" key={name}>

                                    <div className="category-heading">
                                        <span>{name}</span>
                                        <strong>₹{formatCurrency(value)}</strong>
                                    </div>

                                    <div className="progress">
                                        <div
                                            className="progress-fill"
                                            style={{
                                                width: `${totalSpent > 0 ? value / totalSpent * 100 : 0}%`
                                            }}
                                        />
                                    </div>

                                </div>

                            ))

                        )}

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Dashboard;