import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { supabase } from "../supabaseClient";

//Distance Calculator
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c * 0.621371).toFixed(1); // miles
}

//Icons
const vendorIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [35, 35],
  iconAnchor: [17, 35],
});

const customerIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/742/742751.png",
  iconSize: [38, 38],
  iconAnchor: [19, 38],
});

export default function CustomerHome() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customerLocation, setCustomerLocation] = useState(null);
  const [sortOption, setSortOption] = useState("distance");
  const [favorites, setFavorites] = useState([]);

  const DEFAULT_LOCATION = { latitude: 33.749, longitude: -84.388 }; // Atlanta

  // ------------------ Load All ------------------
  useEffect(() => {
    loadAll();

    // REAL-TIME STATUS UPDATES
    const channel = supabase
      .channel("vendor-status")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "vendors" },
        () => {
          loadAll(); // Refresh automatically
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, []);

  async function loadAll() {
    setLoading(true);

    const { data: auth } = await supabase.auth.getUser();
    const user = auth?.user;

    // Load vendors (includes is_open)
    const { data: vendorData } = await supabase.from("vendors").select("*");

    // Load menu items (for avg price)
    const { data: menuData } = await supabase
      .from("menu_items")
      .select("vendor_id, price");

    // Load favorites
    let favList = [];
    if (user) {
      const { data: favData } = await supabase
        .from("favorites")
        .select("vendor_id")
        .eq("customer_id", user.id);
      favList = favData?.map((f) => Number(f.vendor_id)) || [];
    }

    // Merge Vendor Data
    const final = vendorData.map((v) => {
      const vid = Number(v.id);

      // Avg price
      const items = menuData.filter((m) => Number(m.vendor_id) === vid);
      const avgPrice =
        items.length > 0
          ? (items.reduce((s, i) => s + Number(i.price), 0) / items.length).toFixed(2)
          : null;

      return {
        ...v,
        avgPrice,
        avgRating: v.rating ? Number(v.rating).toFixed(1) : null,
        isFav: favList.includes(vid),
      };
    });

    setVendors(final);
    setFavorites(favList);
    setLoading(false);
  }

  //Favorite Toggle 
  async function toggleFavorite(vendorId) {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth?.user;
    if (!user) return alert("Please log in.");

    if (favorites.includes(vendorId)) {
      await supabase
        .from("favorites")
        .delete()
        .eq("customer_id", user.id)
        .eq("vendor_id", vendorId);

      setFavorites(favorites.filter((v) => v !== vendorId));
    } else {
      await supabase.from("favorites").insert({
        customer_id: user.id,
        vendor_id: vendorId,
      });

      setFavorites([...favorites, vendorId]);
    }

    loadAll();
  }

  // Get GPS 
  const handleGetLocation = () =>
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setCustomerLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        }),
      () => alert("Please allow location access.")
    );

  // Sorting
  let sorted = vendors.map((v) => {
    if (customerLocation && v.latitude && v.longitude) {
      v.distance = getDistance(
        customerLocation.latitude,
        customerLocation.longitude,
        Number(v.latitude),
        Number(v.longitude)
      );
    }
    return v;
  });

  if (sortOption === "rating")
    sorted.sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0));

  if (sortOption === "priceLow")
    sorted.sort((a, b) => (a.avgPrice || 9999) - (b.avgPrice || 9999));

  if (sortOption === "priceHigh")
    sorted.sort((a, b) => (b.avgPrice || 0) - (a.avgPrice || 0));

  if (sortOption === "distance" && customerLocation)
    sorted.sort((a, b) => (a.distance || 9999) - (b.distance || 9999));

  // NEW FILTER: OPEN NOW
  if (sortOption === "openNow") {
    sorted = sorted.filter((v) => v.is_open === true);
  }

  //UI
  return (
    <div style={{ padding: 20 }}>
      <h1>🍔 Nearby Food Trucks</h1>

      {/* Top Buttons */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 25 }}>
        <button
          onClick={() => (window.location.href = "/customer/dashboard")}
          style={{ padding: "10px 16px", background: "#6c757d", color: "white", borderRadius: 8 }}
        >
          ⬅ Back to Dashboard
        </button>

        <button
          onClick={() => (window.location.href = "/customer/favorites")}
          style={{ padding: "10px 16px", background: "#ff0707", color: "black", borderRadius: 8 }}
        >
          ⭐ Favorites List
        </button>

        <button
          onClick={async () => {
            await supabase.auth.signOut();
            window.location.href = "/";
          }}
          style={{ padding: "10px 16px", background: "black", color: "white", borderRadius: 8 }}
        >
          🔒 Logout
        </button>

        <button
          onClick={handleGetLocation}
          style={{ padding: "10px 20px", background: "#007bff", color: "white", borderRadius: 8, marginLeft: "auto" }}
        >
          📍 Get My Location
        </button>

        {/* Sorting Filter */}
        <select
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
          style={{ padding: 10, borderRadius: 8 }}
        >
          <option value="distance">Distance</option>
          <option value="rating">Rating</option>
          <option value="priceLow">Price (Low → High)</option>
          <option value="priceHigh">Price (High → Low)</option>
          <option value="openNow">Open Now</option> {/* NEW */}
        </select>
      </div>

      {/* Map */}
      <MapContainer
        center={[
          customerLocation?.latitude || DEFAULT_LOCATION.latitude,
          customerLocation?.longitude || DEFAULT_LOCATION.longitude,
        ]}
        zoom={12}
        style={{ height: "400px", borderRadius: 12, marginBottom: 30 }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {customerLocation && (
          <Marker position={[customerLocation.latitude, customerLocation.longitude]} icon={customerIcon}>
            <Popup>You are here 😃</Popup>
          </Marker>
        )}

        {vendors.map(
          (v) =>
            v.latitude &&
            v.longitude && (
              <Marker key={v.id} position={[v.latitude, v.longitude]} icon={vendorIcon}>
                <Popup>
                  <b>{v.name}</b> <br />
                  {v.is_open ? "🟢 OPEN" : "🔴 CLOSED"} <br />
                  ⭐ {v.avgRating ?? "N/A"} <br />
                  {v.distance && `${v.distance} miles away`} <br />
                  <a href={`/vendor/${v.id}`}>View Details</a>
                </Popup>
              </Marker>
            )
        )}
      </MapContainer>

      {/* Vendor List */}
      {loading ? (
        <p>Loading vendors...</p>
      ) : (
        sorted.map((v) => (
          <div
            key={v.id}
            style={{
              display: "flex",
              gap: 20,
              padding: 20,
              background: "#fff",
              borderRadius: 12,
              marginBottom: 20,
            }}
          >
            <img
              src={v.image_url}
              alt={v.name}
              style={{
                width: 120,
                height: 120,
                borderRadius: 12,
                objectFit: "cover",
                background: "#eee",
              }}
            />

            <div>
              <h2>
                {v.name} {v.is_open ? "🟢" : "🔴"}
              </h2>

              <p>{v.location}</p>
              <p>⭐ Rating: {v.avgRating ?? "N/A"}</p>
              <p>💲 Avg Price: {v.avgPrice ? `$${v.avgPrice}` : "N/A"}</p>
              {v.distance && <p>📍 {v.distance} miles away</p>}

              {/* Favorite Button */}
              <button
                onClick={() => toggleFavorite(Number(v.id))}
                style={{
                  padding: "6px 12px",
                  borderRadius: 8,
                  background: v.isFav ? "red" : "black",
                  color: "white",
                  marginRight: 10,
                }}
              >
                {v.isFav ? "★ Favorited" : "☆ Favorite"}
              </button>

              <a
                href={`/vendor/${v.id}`}
                style={{ color: "#007bff", textDecoration: "underline" }}
              >
                View Menu & Reviews
              </a>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
