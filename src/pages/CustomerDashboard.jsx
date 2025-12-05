
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      console.log("Loading customer...");

      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return navigate("/customer/login");

      const uid = auth.user.id;

      const { data, error } = await supabase
        .from("customers")
        .select("*")
        .eq("auth_id", uid)
        .single();

      if (error || !data) {
        console.log("Customer fetch error:", error);
        return navigate("/customer/signup");
      }

      setCustomer(data);
      setLoading(false);
    }

    load();
  }, []);

  async function logout() {
    await supabase.auth.signOut();
    navigate("/");
  }

  async function deleteAccount() {
    const yes = window.confirm("Delete your account permanently?");
    if (!yes) return;

    const { data } = await supabase.auth.getUser();
    const uid = data.user.id;

    await supabase.rpc("delete_user", { uid });
    await supabase.auth.signOut();
    navigate("/");
  }

  if (loading) {
    return <div style={styles.loading}>Loading your dashboard...</div>;
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h1 style={styles.title}>👤 Customer Dashboard</h1>

        <div style={styles.section}>
          <h2 style={styles.name}>Welcome, {customer.name}</h2>
          <p style={styles.info}><b>Email:</b> {customer.email}</p>
          <p style={styles.info}><b>Phone:</b> {customer.phone}</p>
        </div>

        <button
          onClick={() => navigate("/customer/home")}
          style={styles.primaryBtn}
        >
          🍔 Browse Food Vendors
        </button>

        <button onClick={logout} style={styles.logoutBtn}>
          Logout
        </button>

        <button onClick={deleteAccount} style={styles.deleteBtn}>
          ❌ Delete My Account
        </button>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f7f7f7",
    padding: 20,
  },

  card: {
    width: "100%",
    maxWidth: 500,
    background: "white",
    padding: 35,
    borderRadius: 14,
    boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
  },

  title: {
    marginBottom: 20,
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
    color: "#222",
  },

  section: {
    marginBottom: 25,
  },

  name: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 10,
  },

  info: {
    fontSize: 16,
    margin: "4px 0",
    color: "#555",
  },

  primaryBtn: {
    width: "100%",
    padding: "14px 18px",
    background: "#007bff",
    color: "white",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 15,
  },

  logoutBtn: {
    width: "100%",
    padding: "12px 18px",
    background: "#444",
    color: "white",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 15,
    marginBottom: 15,
  },

  deleteBtn: {
    width: "100%",
    padding: "12px 18px",
    background: "crimson",
    color: "white",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 15,
    fontWeight: "600",
  },

  loading: {
    textAlign: "center",
    paddingTop: "40px",
    fontSize: "20px",
  },
};
