import { Link } from "react-router-dom";
import logo from "../assets/streeteats_logo.jpeg";

export default function Welcome() {
  return (
    <div
      style={{
        textAlign: "center",
        paddingTop: "60px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* Logo */}
      <img
        src={logo}
        alt="Street Eats"
        style={{
          width: "200px",   
          marginBottom: "20px",
        }}
      />

      <h1 style={{ fontSize: "32px", marginBottom: "10px" }}>
        Welcome to Street Eats
      </h1>

      <p style={{ fontSize: "18px", color: "#555" }}>
        Discover nearby food trucks and fresh meals.
      </p>

      <div style={{ marginTop: "30px" }}>
        <Link
          to="/customer/login"
          style={{
            padding: "12px 22px",
            background: "#007bff",
            color: "white",
            borderRadius: "8px",
            textDecoration: "none",
            marginRight: "10px",
          }}
        >
          I am a Customer.
        </Link>

        <Link
          to="/vendor/login"
          style={{
            padding: "12px 22px",
            background: "#28a745",
            color: "white",
            borderRadius: "8px",
            textDecoration: "none",
          }}
        >
          I am a Vendor.
        </Link>
      </div>
    </div>
  );
}
