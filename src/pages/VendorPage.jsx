import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";  
import { supabase } from "../supabaseClient";

export default function VendorPage() {
  const { id } = useParams(); //vendor id from URL
  const navigate = useNavigate(); 

  const [vendor, setVendor] = useState(null);
  const [menu, setMenu] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [name, setName] = useState("");

  //Load vendor details
  useEffect(() => {
    loadVendor();
    loadMenu();
    loadReviews();
  }, [id]);

  async function loadVendor() {
    const { data } = await supabase
      .from("vendors")
      .select("*")
      .eq("id", id)
      .single();

    setVendor(data);
  }

  async function loadMenu() {
    const { data } = await supabase
      .from("menu_items")
      .select("*")
      .eq("vendor_id", id);

    setMenu(data || []);
  }

  async function loadReviews() {
    const { data } = await supabase
      .from("reviews")
      .select("*")
      .eq("vendor_id", id)
      .order("created_at", { ascending: false });

    setReviews(data || []);
  }

  // Submit review
  async function submitReview() {
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();

    if (userErr || !user) {
      alert("You must be logged in as a customer to write a review.");
      return;
    }

    const { error } = await supabase.from("reviews").insert({
      vendor_id: Number(id),
      customer_id: user.id,
      rating: Number(rating),
      review_text: reviewText,
      name: name || "Anonymous",
      created_at: new Date(),
    });

    if (error) {
      console.log(error);
      alert("Failed to submit review.");
      return;
    }

    setRating(5);
    setReviewText("");
    setName("");

    loadReviews();
    loadVendor();

    alert("Review submitted!");
  }

  if (!vendor) return <p>Loading...</p>;

  return (
    <div style={{ padding: 40 }}>

      {/* 🔙 BACK BUTTON */}
      <button
        onClick={() => navigate(-1)}
        style={{
          padding: "8px 14px",
          background: "#555",
          color: "white",
          borderRadius: 6,
          border: "none",
          cursor: "pointer",
          marginBottom: 20,
        }}
      >
        ← Back
      </button>

      <h1>{vendor.name}</h1>
      <p>{vendor.location}</p>

      <p>
        ⭐ Rating:{" "}
        <b>{vendor.rating ? Number(vendor.rating).toFixed(1) : "N/A"}</b>
      </p>

      <hr />

      {/* MENU LIST */}
      <h2>Menu</h2>
      {menu.length === 0 && <p>No menu items found.</p>}
      {menu.map((item) => (
        <div
          key={item.id}
          style={{
            background: "#f5f5f5",
            padding: 15,
            borderRadius: 8,
            marginTop: 15,
          }}
        >
          <h3>{item.name}</h3>
          <p>💲 ${item.price}</p>
          <p>{item.description}</p>
        </div>
      ))}

      <hr style={{ margin: "40px 0" }} />

      {/* WRITE REVIEW */}
      <h2>Write a Review</h2>

      <div style={{ marginTop: 15 }}>
        <label>⭐ Rating</label>
        <select
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          style={{ display: "block", marginTop: 5, padding: 8 }}
        >
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={r}>
              {r} Stars
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginTop: 15 }}>
        <label>Your Name (optional)</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ width: "100%", padding: 8, borderRadius: 6, marginTop: 5 }}
          placeholder="Your name"
        />
      </div>

      <div style={{ marginTop: 15 }}>
        <label>Your Review</label>
        <textarea
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          style={{
            width: "100%",
            padding: 8,
            borderRadius: 6,
            height: 100,
            marginTop: 5,
          }}
          placeholder="Write your review here"
        />
      </div>

      <button
        onClick={submitReview}
        style={{
          marginTop: 20,
          padding: "10px 20px",
          background: "#007bff",
          color: "white",
          border: "none",
          borderRadius: 8,
          cursor: "pointer",
        }}
      >
        Submit Review
      </button>

      <hr style={{ margin: "40px 0" }} />

      {/* REVIEW LIST */}
      <h2>Customer Reviews</h2>

      {reviews.length === 0 && <p>No reviews yet.</p>}

      {reviews.map((r) => (
        <div
          key={r.id}
          style={{
            background: "#eee",
            padding: 15,
            borderRadius: 8,
            marginTop: 15,
          }}
        >
          <p>
            <b>{r.name}</b> — ⭐ {r.rating}
          </p>
          <p>{r.review_text}</p>

          {/* DATE ONLY */}
          <small>{new Date(r.created_at).toLocaleDateString()}</small>
        </div>
      ))}
    </div>
  );
}
