import { useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

export default function VendorLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    // Step 1: Login to Supabase Auth
    const { data: loginData, error: loginErr } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (loginErr) {
      setErrorMsg(loginErr.message);
      setLoading(false);
      return;
    }

    const user = loginData.user;

    //Check if vendor profile exists
    const { data: vendor, error: vendorErr } = await supabase
      .from("vendors")
      .select("*")
      .eq("auth_id", user.id)
      .single();

    // Vendor profile missing → deny login
    if (!vendor) {
      await supabase.auth.signOut(); // remove ghost login
      setErrorMsg("Your vendor profile has been deleted. You cannot log in.");
      setLoading(false);
      return;
    }

    //Success — redirect
    navigate("/vendor/dashboard");
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f0f2f5",
        padding: "20px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "400px",
          background: "white",
          padding: "30px",
          borderRadius: "10px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: "20px" }}>
          Vendor Login
        </h2>

        {/* Error Box */}
        {errorMsg && (
          <p
            style={{
              background: "#ffe5e5",
              padding: "10px",
              color: "#b30000",
              borderRadius: "6px",
              marginBottom: "20px",
              textAlign: "center",
              fontWeight: "bold",
            }}
          >
            {errorMsg}
          </p>
        )}

        <form onSubmit={handleLogin}>
          {/* Email */}
          <label style={{ display: "block", marginBottom: "8px" }}>
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              width: "100%",
              padding: "12px",
              marginBottom: "15px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              fontSize: "16px",
            }}
          />

          {/* Password */}
          <label style={{ display: "block", marginBottom: "8px" }}>
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              width: "100%",
              padding: "12px",
              marginBottom: "20px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              fontSize: "16px",
            }}
          />

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "12px",
              background: loading ? "#999" : "#007bff",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: "16px",
              fontWeight: "bold",
              transition: "0.2s",
            }}
            onMouseOver={(e) =>
              !loading && (e.target.style.background = "#0056bf")
            }
            onMouseOut={(e) =>
              !loading && (e.target.style.background = "#007bff")
            }
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {/* Signup Redirect */}
        <p
          style={{
            marginTop: "20px",
            textAlign: "center",
            fontSize: "14px",
          }}
        >
          Don’t have a vendor account?{" "}
          <a href="/vendor/signup" style={{ color: "#007bff" }}>
            Sign up here
          </a>
        </p>
      </div>
    </div>
  );
}
