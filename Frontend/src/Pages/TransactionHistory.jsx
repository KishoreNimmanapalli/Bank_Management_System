
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../Services/api";
import "../styles/Dashboard.css";

function TransactionHistory() {
    const navigate = useNavigate();

    const [transactions, setTransactions] = useState([]);
    const [filter, setFilter] = useState("");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!localStorage.getItem("access")) {
            navigate("/");
            return;
        }

        fetchTransactions();
    }, [filter]);

    const fetchTransactions = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get(
                filter
                    ? `transactions/history/?type=${filter}`
                    : "transactions/history/"
            );

            setTransactions(response.data);
        } catch (err) {
            console.error("Transaction history error:", err);

            if (err.response?.status === 401) {
                localStorage.removeItem("access");
                localStorage.removeItem("refresh");
                navigate("/");
            } else {
                setError("Unable to load transaction history.");
            }
        } finally {
            setLoading(false);
        }
    };

    const filteredTransactions = useMemo(() => {
        const searchText = search.toLowerCase().trim();

        if (!searchText) return transactions;

        return transactions.filter((item) =>
            [
                item.account_number,
                item.reference_number,
                item.transaction_type,
                item.description,
            ]
                .filter(Boolean)
                .some((value) =>
                    String(value).toLowerCase().includes(searchText)
                )
        );
    }, [transactions, search]);

    const totalAmount = filteredTransactions.reduce(
        (total, item) => total + Number(item.amount),
        0
    );

    const formatAmount = (amount) =>
        Number(amount).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });

    const formatDate = (date) =>
        new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });

    const logout = () => {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        navigate("/");
    };

    return (
        <div className="dashboard-container">

            <aside className="sidebar">
                <h2 className="brand">BANK PORTAL</h2>

                <nav>
                    <Link to="/dashboard">Dashboard</Link>
                    <Link to="/accounts">My Accounts</Link>
                    <Link to="/transactions">Transactions</Link>
                    <Link to="/history" className="active">
                        Transaction History
                    </Link>
                    <Link to="/profile">My Profile</Link>
                </nav>

                <button className="logout-btn" onClick={logout}>
                    Logout
                </button>
            </aside>

            <main className="dashboard-main">

                <header className="dashboard-header">
                    <div>
                        <h1>Transaction History</h1>
                        <p>View and search your account transaction records.</p>
                    </div>
                </header>

                <section className="summary-grid">

                    <div className="summary-card">
                        <p>Total Records</p>
                        <h2>{filteredTransactions.length}</h2>
                    </div>

                    <div className="summary-card">
                        <p>Sum of Listed Amounts</p>
                        <h2>₹{formatAmount(totalAmount)}</h2>
                    </div>

                </section>

                <section className="dashboard-section">

                    <div className="history-filters">
                        <div>
                            <label>Transaction Type</label>
                            <select
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                            >
                                <option value="">All Transactions</option>
                                <option value="DEPOSIT">Deposits</option>
                                <option value="WITHDRAWAL">Withdrawals</option>
                                <option value="TRANSFER">Transfers</option>
                            </select>
                        </div>

                        <div>
                            <label>Search Transactions</label>
                            <input
                                type="text"
                                placeholder="Search account or reference..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <button
                            className="refresh-btn"
                            onClick={fetchTransactions}
                            disabled={loading}
                        >
                            {loading ? "Loading..." : "Refresh"}
                        </button>
                    </div>

                    {loading && <p>Loading transactions...</p>}

                    {error && (
                        <p className="account-error">{error}</p>
                    )}

                    {!loading && !error && filteredTransactions.length === 0 && (
                        <p>No matching transactions found.</p>
                    )}

                    {!loading && filteredTransactions.length > 0 && (
                        <div className="history-table-wrapper">
                            <table className="history-table">
                                <thead>
                                    <tr>
                                        <th>Reference</th>
                                        <th>Account Number</th>
                                        <th>Type</th>
                                        <th>Amount</th>
                                        <th>Description</th>
                                        <th>Date & Time</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredTransactions.map((item) => (
                                        <tr key={item.id}>
                                            <td>{item.reference_number}</td>

                                            <td>{item.account_number}</td>

                                            <td>
                                                <span
                                                    className={`transaction-type ${item.transaction_type.toLowerCase()}`}
                                                >
                                                    {item.transaction_type}
                                                </span>
                                            </td>

                                            <td>
                                                ₹{formatAmount(item.amount)}
                                            </td>

                                            <td>
                                                {item.description || "-"}
                                            </td>

                                            <td>
                                                {formatDate(item.created_at)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                </section>
            </main>
        </div>
    );
}

export default TransactionHistory;
