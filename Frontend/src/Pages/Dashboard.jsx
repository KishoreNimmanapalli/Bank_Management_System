import { useEffect, useState } from "react";
import { Link, useNavigate,  } from "react-router-dom";
import API from "../Services/api";
import "../styles/Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("access");

    if (!token) {
      navigate("/");
      return;
    }

    const fetchDashboard = async () => {
      try {
        const results = await Promise.allSettled([
          API.get("accounts/"),
          API.get("transactions/history/"),
          API.get("customers/profile/"),
        ]);

        // Redirect if any API reports an authentication error.
        const unauthorized = results.some(
          (result) =>
            result.status === "rejected" &&
            result.reason.response?.status === 401,
        );

        if (unauthorized) {
          localStorage.removeItem("access");
          localStorage.removeItem("refresh");
          navigate("/");
          return;
        }

        // Accounts
        if (results[0].status === "fulfilled") {
          setAccounts(results[0].value.data);
        } else {
          console.error("Accounts error:", results[0].reason);
          setError("Unable to load bank accounts.");
        }

        // Transactions
        if (results[1].status === "fulfilled") {
          const transactionData = results[1].value.data;

          setTotalTransactions(transactionData.length);
          setTransactions(transactionData.slice(0, 5));
        } else {
          console.error("Transactions error:", results[1].reason);
          setError("Unable to load transaction history.");
        }

        // Customer profile
        if (results[2].status === "fulfilled") {
          setProfile(results[2].value.data);
        } else {
          console.error("Profile error:", results[2].reason);
        }
      } catch (err) {
        console.error("Dashboard error:", err);
        setError("Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [navigate]);

  const totalBalance = accounts.reduce(
    (total, account) => total + Number(account.balance),
    0,
  );

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    navigate("/");
  };

  if (loading) {
    return <h2 className="loading">Loading dashboard...</h2>;
  }

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <h2 className="brand">BANK PORTAL</h2>

        <nav>
          <Link to="/dashboard" className="active">
            Dashboard
          </Link>
          <Link to="/accounts">My Accounts</Link>
          <Link to="/transactions">Transactions</Link>
          <Link to="/history">Transaction History</Link>
          <Link to="/profile">My Profile</Link>
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
       

        <header className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back, {profile?.full_name || "Customer"}!</p>
          </div>

          <Link to="/profile" className="profile-link">
            {profile?.full_name || "My Profile"}
          </Link>
        </header>

        {error && <p className="dashboard-error">{error}</p>}

        <section className="summary-grid">
          <div className="summary-card balance-card">
            <p>Total Balance</p>
            <h2>
              ₹
              {totalBalance.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </h2>
          </div>

          <div className="summary-card">
            <p>Total Accounts</p>
            <h2>{accounts.length}</h2>
          </div>

          <div className="summary-card">
            <p>Total Transactions</p>
            <h2>{totalTransactions}</h2>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="section-heading">
            <h2>Customer Information</h2>
            <Link to="/profile">Edit Profile</Link>
          </div>

          {profile ? (
            <div className="account-card">
              <h3>{profile.full_name}</h3>
              <p>Email: {profile.email}</p>
              <p>Phone: {profile.phone}</p>
              <p>Address: {profile.address}</p>
            </div>
          ) : (
            <p>Customer profile information is unavailable.</p>
          )}
        </section>

        <section className="dashboard-section">
          <div className="section-heading">
            <h2>My Bank Accounts</h2>
            <Link to="/accounts">View All</Link>
          </div>

          {accounts.length === 0 ? (
            <p>No bank accounts found.</p>
          ) : (
            <div className="account-grid">
              {accounts.map((account) => (
                <div className="account-card" key={account.id}>
                  <h3>{account.account_type} Account</h3>

                  <p>Account Number</p>
                  <strong>{account.account_number}</strong>

                  <h2>
                    ₹
                    {Number(account.balance).toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </h2>

                  <span
                    className={
                      account.is_active ? "status-active" : "status-inactive"
                    }
                  >
                    {account.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-section">
          <div className="section-heading">
            <h2>Recent Transactions</h2>
            <Link to="/history">View All</Link>
          </div>

          {transactions.length === 0 ? (
            <p>No transactions available.</p>
          ) : (
            <div className="transaction-list">
              {transactions.map((item) => (
                <div className="transaction-item" key={item.id}>
                  <div>
                    <strong>{item.transaction_type}</strong>
                    <p>{item.description || "Bank transaction"}</p>
                    <small>{item.account_number}</small>
                  </div>

                  <strong>
                    ₹
                    {Number(item.amount).toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
