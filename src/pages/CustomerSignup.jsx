
import { useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

export default function CustomerSignup() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function handleSignup(e) {
    e.preventDefault();
    setLoading(true);
    setErr("");
    setMsg("");

   
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      setErr(authError.message);
      setLoading(false);
      return;
    }

    const user = authData.user;

    // Insert customer profile (NO email column!)
    const { error: insertError } = await supabase.from("customers").insert({
      auth_id: user.id,
      name: name,
      phone: phone,
      email: email
    });

    if (insertError) {
      setErr(insertError.message);
      setLoading(false);
      return;
    }

    setMsg("Account created! Please check your email to confirm.");
    setLoading(false);

    setTimeout(() => navigate("/customer/login"), 1500);
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={styles.title}>Customer Signup</h2>

        {err && <p style={styles.error}>{err}</p>}
        {msg && <p style={styles.success}>{msg}</p>}

        <form onSubmit={handleSignup}>
          <label>Name</label>
          <input
            value={name}
            required
            onChange={(e) => setName(e.target.value)}
            style={styles.input}
          />

          <label>Phone Number</label>
          <input
            value={phone}
            required
            onChange={(e) => setPhone(e.target.value)}
            style={styles.input}
          />

          <label>Email</label>
          <input
            type="email"
            value={email}
            required
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            required
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
          />

          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? "Creating..." : "Sign Up"}
          </button>
        </form>

        <p style={{ marginTop: 15 }}>
          Already have an account?{" "}
          <a href="/customer/login" style={{ color: "#007bff" }}>
            Login here
          </a>
        </p>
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
    background: "#f0f2f5",
  },
  card: {
    width: 380,
    background: "white",
    padding: 30,
    borderRadius: 10,
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
  },
  title: { textAlign: "center", marginBottom: 20 },
  input: {
    width: "100%",
    padding: 12,
    marginTop: 5,
    marginBottom: 15,
    borderRadius: 6,
    border: "1px solid #ccc",
  },
  button: {
    width: "100%",
    padding: 12,
    background: "#007bff",
    color: "white",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    fontWeight: "bold",
  },
  error: {
    background: "#ffe5e5",
    padding: 10,
    borderRadius: 6,
    color: "#b30000",
    marginBottom: 10,
    textAlign: "center",
  },
  success: {
    background: "#e8ffe5",
    padding: 10,
    borderRadius: 6,
    color: "#0b6b00",
    marginBottom: 10,
    textAlign: "center",
  },
};
