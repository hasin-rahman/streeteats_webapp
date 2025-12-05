
import { useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

export default function VendorSignup() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");

  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e) {
    e.preventDefault();
    setError("");
    setMsg("");

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    //Create Auth account
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      setLoading(false);
      setError(authError.message);
      return;
    }

    const user = authData.user;

    //Insert vendor profile
    const { error: vendorError } = await supabase.from("vendors").insert({
      auth_id: user.id,
      name,
      category,
      location,
      description,
    });

    if (vendorError) {
      setLoading(false);
      setError(vendorError.message);
      return;
    }

    setLoading(false);
    setMsg("Account created! Please verify your email before logging in.");
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h1 style={styles.title}>Vendor Signup</h1>

        {error && <p style={styles.error}>{error}</p>}
        {msg && <p style={styles.success}>{msg}</p>}

        <form onSubmit={handleSignup}>

          {/* Email */}
          <label style={styles.label}>Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
          />

          {/* Password */}
          <label style={styles.label}>Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
          />

          {/* Confirm Password */}
          <label style={styles.label}>Confirm Password</label>
          <input
            type="password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            style={styles.input}
          />

          {/* Business Name */}
          <label style={styles.label}>Business Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={styles.input}
          />

          {/* Category */}
          <label style={styles.label}>Category</label>
          <input
            type="text"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={styles.input}
          />

          {/* Location */}
          <label style={styles.label}>Location</label>
          <input
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            style={styles.input}
          />

          {/* Description */}
          <label style={styles.label}>Description</label>
          <textarea
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={styles.textarea}
          ></textarea>

          {/* Submit Button */}
          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <p style={styles.footerText}>
          Already a vendor?{" "}
          <a href="/vendor/login" style={styles.link}>Login here</a>
        </p>
      </div>
    </div>
  );
}

//
// 🔥 Modern UI Styles
//
const styles = {
  wrapper: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f5f5f5",
    padding: "20px",
  },
  card: {
    width: "100%",
    maxWidth: "500px",
    background: "white",
    padding: "35px",
    borderRadius: "14px",
    boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
  },
  title: {
    textAlign: "center",
    fontSize: "28px",
    fontWeight: "700",
    marginBottom: "25px",
  },
  label: {
    display: "block",
    marginTop: "12px",
    marginBottom: "6px",
    fontWeight: "600",
  },
  input: {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    marginBottom: "10px",
    fontSize: "15px",
  },
  textarea: {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    marginBottom: "15px",
    height: "80px",
    resize: "none",
  },
  button: {
    width: "100%",
    padding: "14px",
    background: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    marginTop: "10px",
  },
  error: {
    background: "#ffe5e5",
    padding: "10px",
    borderRadius: "6px",
    color: "#b30000",
    textAlign: "center",
    marginBottom: "15px",
  },
  success: {
    background: "#e5ffea",
    padding: "10px",
    borderRadius: "6px",
    color: "#0b6b00",
    textAlign: "center",
    marginBottom: "15px",
  },
  footerText: {
    textAlign: "center",
    marginTop: "20px",
  },
  link: {
    color: "#007bff",
    fontWeight: "600",
    textDecoration: "none",
  },
};
