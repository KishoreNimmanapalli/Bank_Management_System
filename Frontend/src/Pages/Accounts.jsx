import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../Services/api";
import "../styles/Dashboard.css";

function Accounts() {
    const navigate = useNavigate();

    const [accounts, setAccounts] = useState([]);
    const [accountType, setAccountType] = useState("SAVINGS");
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchAccounts = async () => {
        try {
            const response = await API.get("accounts/");
            setAccounts(response.data);
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.removeItem("access");
                localStorage.removeItem("refresh");
                navigate("/");
            } else {
                setError("Unable to load accounts.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!localStorage.getItem("access")) {
            navigate("/");
            return;
        }

        fetchAccounts();
    }, [navigate]);

    const handleCreateAccount = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setCreating(true);

        try {
            const response = await API.post("accounts/create/", {
                account_type: accountType,
            });

            setSuccess(
                `Account created successfully! Account number: ${response.data.account_number}`
            );

            await fetchAccounts();

        } catch (err) {
            const data = err.response?.data;

            setError(
                data?.detail ||
                data?.non_field_errors?.join(", ") ||
                "Account creation failed."
            );
        } finally {
            setCreating(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        navigate("/");
    };

    if (loading) {
        return <h2 className="loading">Loading accounts...</h2>;
    }

    return (
        <div className="dashboard-container">

            <aside className="sidebar">
                <h2 className="brand">BANK PORTAL</h2>

                <nav>
                    <Link to="/dashboard">Dashboard</Link>
                    <Link to="/accounts" className="active">My Accounts</Link>
                    <Link to="/transactions">Transactions</Link>
                </nav>

                <button className="logout-btn" onClick={handleLogout}>
                    Logout
                </button>
            </aside>

            <main className="dashboard-main">

                <header className="dashboard-header">
                    <h1>My Bank Accounts</h1>
                    <p>Manage your banking accounts.</p>
                </header>

                {error && (
                    <div className="dashboard-error">{error}</div>
                )}

                {success && (
                    <div className="account-success">{success}</div>
                )}

                <section className="dashboard-section">
                    <div className="section-heading">
                        <h2>Create New Account</h2>
                    </div>

                    <form onSubmit={handleCreateAccount}>
                        <label>Choose Account Type</label>

                        <select
                            value={accountType}
                            onChange={(e) => setAccountType(e.target.value)}
                            className="account-select"
                        >
                            <option value="SAVINGS">Savings Account</option>
                            <option value="CURRENT">Current Account</option>
                        </select>

                        <button
                            type="submit"
                            className="create-account-btn"
                            disabled={creating}
                        >
                            {creating ? "Creating..." : "Create Account"}
                        </button>
                    </form>
                </section>

                <section className="dashboard-section">
                    <div className="section-heading">
                        <h2>My Accounts ({accounts.length})</h2>

                        <button
                            className="refresh-btn"
                            onClick={() => {
                                setLoading(true);
                                fetchAccounts();
                            }}
                        >
                            Refresh
                        </button>
                    </div>

                    {accounts.length === 0 ? (
                        <p>You don't have any bank accounts yet.</p>
                    ) : (
                        <div className="account-grid">
                            {accounts.map((account) => (
                                <div className="account-card" key={account.id}>

                                    <h3>{account.account_type} Account</h3>

                                    <p>Account Number</p>
                                    <strong>{account.account_number}</strong>

                                    <p className="account-balance-label">
                                        Available Balance
                                    </p>

                                    <h2>
                                        ₹{Number(account.balance).toLocaleString(
                                            "en-IN",
                                            { minimumFractionDigits: 2 }
                                        )}
                                    </h2>

                                    <span className={
                                        account.is_active
                                            ? "status-active"
                                            : "status-inactive"
                                    }>
                                        {account.is_active ? "Active" : "Inactive"}
                                    </span>

                                </div>
                            ))}
                        </div>
                    )}
                </section>

            </main>
        </div>
    );
}

export default Accounts;