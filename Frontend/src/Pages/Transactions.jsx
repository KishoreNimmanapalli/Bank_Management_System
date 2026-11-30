import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../Services/api";
import "../styles/Dashboard.css";

function Transactions() {
  const navigate = useNavigate();

  const [accounts, setAccounts] = useState([]);
  const [type, setType] = useState("deposit");
  const [formData, setFormData] = useState({
    account_number: "",
    from_account: "",
    to_account: "",
    amount: "",
    description: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("access")) {
      navigate("/");
      return;
    }
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await API.get("accounts/");
      setAccounts(response.data);

      if (response.data.length > 0) {
        setFormData((previous) => ({
          ...previous,
          account_number:
            previous.account_number || response.data[0].account_number,
          from_account:
            previous.from_account || response.data[0].account_number,
        }));
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        navigate("/");
      } else {
        setError("Unable to load your accounts.");
      }
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!formData.amount || Number(formData.amount) <= 0) {
      setError("Enter a valid amount.");
      return;
    }

    if (type === "transfer" && formData.from_account === formData.to_account) {
      setError("Source and recipient accounts must be different.");
      return;
    }

    const endpoint =
      type === "deposit"
        ? "transactions/deposit/"
        : type === "withdraw"
          ? "transactions/withdraw/"
          : "transactions/transfer/";

    const payload =
      type === "transfer"
        ? {
            from_account: formData.from_account,
            to_account: formData.to_account.trim(),
            amount: formData.amount,
            description: formData.description,
          }
        : {
            account_number: formData.account_number,
            amount: formData.amount,
            description: formData.description,
          };

    try {
      setLoading(true);

      const response = await API.post(endpoint, payload);

      setMessage(
        response.data.message ||
          `${type.charAt(0).toUpperCase() + type.slice(1)} successful.`,
      );

      setFormData((previous) => ({
        ...previous,
        amount: "",
        description: "",
        to_account: "",
      }));

      await fetchAccounts();
    } catch (err) {
      const data = err.response?.data;

      if (data) {
        const errors = Object.values(data)
          .flat()
          .map((item) =>
            typeof item === "string"
              ? item
              : item?.message || "Invalid request.",
          );

        setError(errors.join(" "));
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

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

        <Link to="/transactions" className="active">
            Transactions
        </Link>

        <Link to="/history">Transaction History</Link>
    </nav>

    <button className="logout-btn" onClick={logout}>
        Logout
    </button>
</aside>

      <main className="dashboard-main">
        <h1>Bank Transactions</h1>
        <p>Deposit, withdraw, or transfer funds.</p>

        <div className="transaction-tabs">
          <button
            className={
              type === "deposit" ? "tab-button tab-active" : "tab-button"
            }
            onClick={() => {
              setType("deposit");
              setMessage("");
              setError("");
            }}
          >
            Deposit
          </button>

          <button
            className={
              type === "withdraw" ? "tab-button tab-active" : "tab-button"
            }
            onClick={() => {
              setType("withdraw");
              setMessage("");
              setError("");
            }}
          >
            Withdraw
          </button>

          <button
            className={
              type === "transfer" ? "tab-button tab-active" : "tab-button"
            }
            onClick={() => {
              setType("transfer");
              setMessage("");
              setError("");
            }}
          >
            Transfer
          </button>
        </div>

        <form className="transaction-form" onSubmit={handleSubmit}>
          {type === "transfer" ? (
            <>
              <label>From Account</label>
              <select
                name="from_account"
                value={formData.from_account}
                onChange={handleChange}
                required
              >
                <option value="">Select source account</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.account_number}>
                    {account.account_number} — ₹{account.balance}
                  </option>
                ))}
              </select>

              <label>Recipient Account Number</label>
              <input
                type="text"
                name="to_account"
                value={formData.to_account}
                onChange={handleChange}
                placeholder="Enter recipient account number"
                required
              />
            </>
          ) : (
            <>
              <label>Select Account</label>
              <select
                name="account_number"
                value={formData.account_number}
                onChange={handleChange}
                required
              >
                <option value="">Select account</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.account_number}>
                    {account.account_number} — ₹{account.balance}
                  </option>
                ))}
              </select>
            </>
          )}

          <label>Amount (₹)</label>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="Enter amount"
            min="0.01"
            step="0.01"
            required
          />

          <label>Description</label>
          <input
            type="text"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter transaction description"
          />

          <button
            type="submit"
            className="create-account-btn"
            disabled={loading || accounts.length === 0}
          >
            {loading
              ? "Processing..."
              : type === "deposit"
                ? "Deposit Money"
                : type === "withdraw"
                  ? "Withdraw Money"
                  : "Transfer Money"}
          </button>

          {accounts.length === 0 && (
            <p>Please create a bank account before making transactions.</p>
          )}

          {message && <p className="account-success">{message}</p>}

          {error && <p className="account-error">{error}</p>}
        </form>
      </main>
    </div>
  );
}

export default Transactions;
