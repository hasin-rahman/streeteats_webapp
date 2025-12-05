import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

export default function AddMenu() {
  const navigate = useNavigate();

  const [vendorId, setVendorId] = useState(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");


  //Load Vendor ID

  useEffect(() => {
    async function load() {
      const { data: authUser } = await supabase.auth.getUser();

      if (!authUser?.user) {
        navigate("/vendor/login");
        return;
      }

      const uid = authUser.user.id;

      const { data: vendorData } = await supabase
        .from("vendors")
        .select("id")
        .eq("auth_id", uid)
        .single();

      if (!vendorData) {
        alert("Vendor not found.");
        navigate("/vendor/dashboard");
      } else {
        setVendorId(vendorData.id);
      }
    }

    load();
  }, [navigate]);


  // Submit New Menu Item
  async function addMenuItem(e) {
    e.preventDefault();

    if (!name || !price) {
      alert("Name and price are required.");
      return;
    }

    const { error } = await supabase.from("menu_items").insert({
      vendor_id: vendorId,
      name,
      price,
      description,
    });

    if (error) {
      console.log(error);
      alert("Error adding menu item");
    } else {
      alert("Menu item added!");
      navigate("/vendor/dashboard");
    }
  }

  return (
    <div style={styles.container}>
      <h1>Add Menu Item</h1>

      <form onSubmit={addMenuItem} style={styles.form}>
        {/* Name */}
        <label style={styles.label}>Item Name</label>
        <input
          style={styles.input}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        {/* Price */}
        <label style={styles.label}>Price (Example: 8.99)</label>
        <input
          style={styles.input}
          type="number"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />

        {/* Description */}
        <label style={styles.label}>Description</label>
        <textarea
          style={styles.textarea}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button type="submit" style={styles.button}>
          ➕ Add Item
        </button>
      </form>

      <button
        style={styles.cancelBtn}
        onClick={() => navigate("/vendor/dashboard")}
      >
        ⬅ Back to Dashboard
      </button>
    </div>
  );
}

const styles = {
  container: {
    padding: 30,
    maxWidth: 600,
    margin: "0 auto",
  },
  form: {
    display: "flex",
    flexDirection: "column",
  },
  label: {
    fontWeight: "bold",
    marginTop: 15,
  },
  input: {
    padding: 10,
    borderRadius: 6,
    border: "1px solid #ccc",
    marginTop: 5,
  },
  textarea: {
    padding: 10,
    borderRadius: 6,
    border: "1px solid #ccc",
    marginTop: 5,
    minHeight: 90,
  },
  button: {
    marginTop: 20,
    padding: "12px 16px",
    background: "#007bff",
    color: "white",
    borderRadius: 8,
    fontSize: 16,
    cursor: "pointer",
    border: "none",
  },
  cancelBtn: {
    marginTop: 20,
    padding: "10px 16px",
    background: "#555",
    color: "white",
    borderRadius: 8,
    cursor: "pointer",
    border: "none",
  },
};
