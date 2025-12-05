import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

export default function VendorDashboard() {
  const navigate = useNavigate();

  const [vendor, setVendor] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Editable fields
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);

      const { data: authUser } = await supabase.auth.getUser();
      if (!authUser?.user) {
        navigate("/vendor/login");
        return;
      }

      const uid = authUser.user.id;

      const { data: vendorData } = await supabase
        .from("vendors")
        .select("*")
        .eq("auth_id", uid)
        .single();

      if (!vendorData) {
        alert("Vendor profile not found.");
        navigate("/vendor/login");
        return;
      }

      setVendor(vendorData);

      // preload editable fields
      setEditName(vendorData.name);
      setEditCategory(vendorData.category);
      setEditLocation(vendorData.location);
      setEditDescription(vendorData.description);

      // Menu
      const { data: items } = await supabase
        .from("menu_items")
        .select("*")
        .eq("vendor_id", vendorData.id);

      setMenuItems(items || []);

      // Reviews
      const { data: rev } = await supabase
        .from("reviews")
        .select("*")
        .eq("vendor_id", vendorData.id);

      setReviews(rev || []);

      setLoading(false);
    }

    load();
  }, [navigate]);

  // Toggle Open/Close
 
  async function toggleStatus() {
    const newStatus = !vendor.is_open;

    await supabase
      .from("vendors")
      .update({ is_open: newStatus })
      .eq("id", vendor.id);

    setVendor({ ...vendor, is_open: newStatus });
  }

  // Upload Vendor Image

  async function uploadImage(file) {
    if (!file || !vendor) return;

    const fileExt = file.name.split(".").pop();
    const fileName = `vendor-${vendor.id}-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("vendor-images")
      .upload(fileName, file);

    if (uploadError) {
      alert("Image upload failed");
      return;
    }

    const { data: urlData } = supabase.storage
      .from("vendor-images")
      .getPublicUrl(fileName);

    const imageUrl = urlData.publicUrl;

    await supabase
      .from("vendors")
      .update({ image_url: imageUrl })
      .eq("id", vendor.id);

    setVendor({ ...vendor, image_url: imageUrl });
  }


  // GPS Update 
 
  async function updateGPS() {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;

        await supabase
          .from("vendors")
          .update({ latitude: lat, longitude: lon })
          .eq("id", vendor.id);

        setMsg("GPS Location updated successfully! (Textbox unchanged)");
        setTimeout(() => setMsg(""), 3000);
      },
      () => alert("Please allow GPS permission.")
    );
  }

 
  // Save Vendor Info

  async function saveVendorInfo() {
    const updates = {
      name: editName,
      category: editCategory,
      location: editLocation,
      description: editDescription,
    };

    await supabase.from("vendors").update(updates).eq("id", vendor.id);

    setVendor({ ...vendor, ...updates });
    alert("Vendor information updated successfully!");

    setMsg("Vendor info updated!");
    setTimeout(() => setMsg(""), 3000);
  }

 
  // Delete Menu Item

  async function deleteMenuItem(id) {
    if (!window.confirm("Delete this menu item?")) return;

    await supabase.from("menu_items").delete().eq("id", id);
    setMenuItems(menuItems.filter((item) => item.id !== id));
  }

  
  // Delete Vendor Account
 
  async function deleteVendorAccount() {
    if (!window.confirm("This will permanently delete your vendor account. Continue?")) return;

    const { data: auth } = await supabase.auth.getUser();
    const uid = auth?.user.id;

    await supabase.from("menu_items").delete().eq("vendor_id", vendor.id);
    await supabase.from("reviews").delete().eq("vendor_id", vendor.id);
    await supabase.from("vendors").delete().eq("auth_id", uid);

    await supabase.auth.signOut();
    navigate("/");
  }

  async function logout() {
    await supabase.auth.signOut();
    navigate("/");
  }

  if (loading || !vendor) return <p>Loading...</p>;

  return (
    <div style={{ padding: 30, maxWidth: 800, margin: "auto" }}>
      <h1>{vendor.name}</h1>

      <p style={{ fontSize: 24 }}>
        ⭐ My Rating:{" "}
        <b>{vendor.rating ? Number(vendor.rating).toFixed(1) : "No ratings yet"}</b>
      </p>

      {msg && (
        <p style={{ background: "#eaffea", padding: 10, borderRadius: 6, color: "green" }}>
          {msg}
        </p>
      )}

      <button onClick={logout} style={styles.logoutBtn}>Logout</button>

      {/* STATUS */}
      <h2>Status: {vendor.is_open ? "🟢 OPEN" : "🔴 CLOSED"}</h2>

      <button
        onClick={toggleStatus}
        style={{
          padding: "10px 20px",
          background: vendor.is_open ? "#d9534f" : "#28a745",
          color: "white",
          borderRadius: 8,
          cursor: "pointer",
          marginBottom: 20,
        }}
      >
        {vendor.is_open ? "Close Shop" : "Open Shop"}
      </button>

      {/* IMAGE UPLOAD */}
      <h3>Vendor Image</h3>
      {vendor.image_url && (
        <img
          src={vendor.image_url}
          alt="Vendor"
          style={{
            width: 220,
            height: 150,
            objectFit: "cover",
            borderRadius: 12,
            marginBottom: 10,
          }}
        />
      )}
      <input type="file" onChange={(e) => uploadImage(e.target.files[0])} />

      <hr />

      {/* UPDATE INFO HEADER WITH GPS BUTTON */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Update Vendor Information</h2>

        <button style={styles.gpsBtn} onClick={updateGPS}>
          📍 Get My Location
        </button>
      </div>

      {/* TEXT INPUT FIELDS */}
      <label>Name</label>
      <input style={styles.input} value={editName} onChange={(e) => setEditName(e.target.value)} />

      <label>Category</label>
      <input style={styles.input} value={editCategory} onChange={(e) => setEditCategory(e.target.value)} />

      <label>Location</label>
      <input style={styles.input} value={editLocation} onChange={(e) => setEditLocation(e.target.value)} />

      <label>Description</label>
      <textarea
        style={styles.input}
        value={editDescription}
        onChange={(e) => setEditDescription(e.target.value)}
      />

      <button style={styles.button} onClick={saveVendorInfo}>
        💾 Save Updated Info
      </button>

      <hr />

      {/* MENU */}
      <h2>Menu Items</h2>

      {menuItems.length === 0 && <p>No menu items yet.</p>}

      {menuItems.map((item) => (
        <div key={item.id} style={styles.menuBox}>
          <div>
            <p style={{ fontSize: 18, margin: 0 }}>
              <b>{item.name}</b> — <span style={{ color: "green" }}>${item.price}</span>
            </p>
            <p style={{ margin: "5px 0", color: "#444" }}>{item.description}</p>
          </div>

          <button style={styles.deleteSmall} onClick={() => deleteMenuItem(item.id)}>
            Delete
          </button>
        </div>
      ))}

      <button onClick={() => navigate("/vendor/add-menu")} style={styles.button}>
        ➕ Add Menu Item
      </button>

      <hr />

      {/* REVIEWS */}
      <h2>Customer Reviews</h2>
      {reviews.length === 0 && <p>No reviews yet.</p>}

      {reviews.map((r) => (
        <div key={r.id} style={styles.reviewBox}>
          ⭐ {r.rating} — {r.review_text}
        </div>
      ))}

      <hr />

      <button style={styles.deleteBtn} onClick={deleteVendorAccount}>
        Delete My Account
      </button>
    </div>
  );
}

const styles = {
  input: {
    width: "100%",
    padding: 10,
    marginTop: 5,
    borderRadius: 6,
    border: "1px solid #ccc",
    marginBottom: 10,
  },
  button: {
    padding: "10px 16px",
    background: "#007bff",
    color: "white",
    borderRadius: 8,
    cursor: "pointer",
    border: "none",
    marginTop: 10,
  },
  gpsBtn: {
    background: "#ff9800",
    color: "white",
    padding: "10px 14px",
    borderRadius: 8,
    border: "none",
    cursor: "pointer",
    fontWeight: "bold",
  },
  logoutBtn: {
    float: "right",
    padding: "8px 14px",
    background: "#555",
    color: "white",
    borderRadius: 6,
    cursor: "pointer",
    border: "none",
  },
  menuBox: {
    padding: 12,
    background: "#eef",
    borderRadius: 8,
    marginBottom: 12,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deleteSmall: {
    background: "red",
    color: "white",
    padding: "6px 12px",
    borderRadius: 6,
    border: "none",
    cursor: "pointer",
  },
  reviewBox: {
    padding: 10,
    background: "#f2f2f2",
    borderRadius: 6,
    marginBottom: 6,
  },
  deleteBtn: {
    background: "red",
    color: "white",
    padding: "12px 16px",
    borderRadius: 8,
    border: "none",
    cursor: "pointer",
    fontWeight: "bold",
  },
};
