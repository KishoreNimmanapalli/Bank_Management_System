
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../Services/api";
import "../styles/Dashboard.css";

function Profile() {
    const [profile, setProfile] = useState({
        full_name: "",
        email: "",
        phone: "",
        address: "",
        date_of_birth: "",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await API.get("customers/profile/");
            setProfile({
                full_name: response.data.full_name || "",
                email: response.data.email || "",
                phone: response.data.phone || "",
                address: response.data.address || "",
                date_of_birth: response.data.date_of_birth || "",
            });
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load your profile. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setProfile({
            ...profile,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage("");
        setError("");

        try {
            const response = await API.patch(
                "customers/profile/",
                {
                    full_name: profile.full_name,
                    phone: profile.phone,
                    address: profile.address,
                    date_of_birth: profile.date_of_birth || null,
                }
            );

            setProfile({
                ...profile,
                ...response.data,
                date_of_birth: response.data.date_of_birth || "",
            });

            setMessage("Profile updated successfully!");
        } catch (err) {
            const data = err.response?.data;
            setError(
                typeof data === "object"
                    ? Object.entries(data)
                        .map(([field, errors]) =>
                            `${field}: ${Array.isArray(errors) ? errors.join(", ") : errors}`
                        )
                        .join(" | ")
                    : "Unable to update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="dashboard-main">Loading profile...</div>;
    }

    return (
        <div className="dashboard-container">
            <aside className="sidebar">
                <h2 className="brand">BANK PORTAL</h2>

                <nav>
                    <Link to="/dashboard">Dashboard</Link>
                    <Link to="/accounts">My Accounts</Link>
                    <Link to="/transactions">Transactions</Link>
                    <Link to="/history">Transaction History</Link>
                    <Link to="/profile" className="active">My Profile</Link>
                </nav>

                <button
                    className="logout-btn"
                    onClick={() => {
                        localStorage.removeItem("access");
                        localStorage.removeItem("refresh");
                        window.location.href = "/";
                    }}
                >
                    Logout
                </button>
            </aside>

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <h1>My Profile</h1>
                    <p>View and update your personal information.</p>
                </header>

                <section className="profile-card">
                    <h2>Personal Information</h2>

                    {message && <p className="profile-success">{message}</p>}
                    {error && <p className="profile-error">{error}</p>}

                    <form onSubmit={handleSubmit} className="profile-form">
                        <label>Full Name</label>
                        <input
                            type="text"
                            name="full_name"
                            value={profile.full_name}
                            onChange={handleChange}
                            required
                        />

                        <label>Email Address</label>
                        <input
                            type="email"
                            value={profile.email}
                            readOnly
                        />

                        <label>Phone Number</label>
                        <input
                            type="text"
                            name="phone"
                            value={profile.phone}
                            onChange={handleChange}
                            required
                        />

                        <label>Address</label>
                        <textarea
                            name="address"
                            value={profile.address}
                            onChange={handleChange}
                            required
                        />

                        <label>Date of Birth</label>
                        <input
                            type="date"
                            name="date_of_birth"
                            value={profile.date_of_birth}
                            onChange={handleChange}
                        />

                        <button type="submit" disabled={saving}>
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </form>
                </section>
            </main>
        </div>
    );
}

export default Profile;
