import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

export default function Reviews({ vendorId }) {
  const [reviews, setReviews] = useState([]);
  const [user, setUser] = useState(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");

 
  function timeAgo(dateString) {
    const date = new Date(dateString + " UTC");
    const seconds = Math.floor((new Date() - date) / 1000);

    const intervals = {
      year: 31536000,
      month: 2592000,
      week: 604800,
      day: 86400,
      hour: 3600,
      minute: 60,
      second: 1,
    };

    if (seconds < 5) return "just now";

    for (let key in intervals) {
      const interval = Math.floor(seconds / intervals[key]);
      if (interval >= 1) {
        if (interval === 1) {
          if (key === "day") return "yesterday";
          return `1 ${key} ago`;
        }
        return `${interval} ${key}s ago`;
      }
    }
  }

  
  function formatDateOnly(dateString) {
    const date = new Date(dateString + " UTC");
    return date.toLocaleDateString("en-US"); // → "12/5/2025"
  }


  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
      loadReviews();
    }

    load();

    // Real-time updates
    const channel = supabase
      .channel("review-updates")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reviews" },
        loadReviews
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, []);

  async function loadReviews() {
    const { data } = await supabase
      .from("reviews")
      .select("*")
      .eq("vendor_id", vendorId)
      .order("created_at", { ascending: false });

    setReviews(data || []);
  }

  // ----------------------------------------------------
  // SUBMIT REVIEW
  // ----------------------------------------------------
  async function submitReview() {
    if (!user) return alert("Please log in first.");
    if (!reviewText.trim()) return alert("Please write a review.");

    const { error } = await supabase.from("reviews").insert({
      vendor_id: vendorId,
      rating,
      review_text: reviewText,
      customer_id: user.id,
      name: user.email,
    });

    if (error) {
      alert(error.message);
    } else {
      setRating(5);
      setReviewText("");
      loadReviews();
      alert("Review submitted!");
    }
  }

  return (
    <div style={{ marginTop: 30 }}>
      {/* ------------------------------------------------ */}
      {/* REVIEW FORM */}
      {/* ------------------------------------------------ */}

      <h2>Leave a Review</h2>

      {!user && (
        <p style={{ color: "red" }}>
          You must <a href="/customer/login">log in</a> to post a review.
        </p>
      )}

      <div style={{ marginBottom: 20 }}>
        <label>Rating </label>
        <select
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
          style={{ marginLeft: 10 }}
        >
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>

        <textarea
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          placeholder="Write your review..."
          style={{
            display: "block",
            width: "100%",
            height: 80,
            marginTop: 10,
            padding: 10,
            borderRadius: 6,
            border: "1px solid #ccc",
          }}
        />

        <button
          onClick={submitReview}
          disabled={!user}
          style={{
            padding: "10px 15px",
            background: "black",
            color: "white",
            border: "none",
            borderRadius: 6,
            cursor: "pointer",
            marginTop: 10,
          }}
        >
          Submit Review
        </button>
      </div>

      {/* ------------------------------------------------ */}
      {/* REVIEW LIST */}
      {/* ------------------------------------------------ */}

      <h2>Customer Reviews</h2>

      {reviews.length === 0 && <p>No reviews yet.</p>}

      {reviews.map((r) => (
        <div
          key={r.id}
          style={{
            background: "#eee",
            padding: 20,
            borderRadius: 12,
            marginBottom: 15,
          }}
        >
          <p>
            <b>{r.name}</b> — ⭐ {r.rating}
          </p>

          <p style={{ marginTop: 10 }}>{r.review_text}</p>

          {/* DATE ONLY + TIME AGO */}
          <p style={{ marginTop: 10, color: "gray", fontSize: 14 }}>
            {formatDateOnly(r.created_at)} — {timeAgo(r.created_at)}
          </p>
        </div>
      ))}
    </div>
  );
}
