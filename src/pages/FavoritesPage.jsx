import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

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
  return (R * c * 0.621371).toFixed(1);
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

export default function FavoritesPage() {
  const navigate = useNavigate();

  const [favorites, setFavorites] = useState([]);
  const [customerLocation, setCustomerLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  const DEFAULT_LOCATION = { latitude: 33.749, longitude: -84.388 };

  //Load Favorite Vendors 
  useEffect(() => {
    loadFavorites();
    getCustomerLocation();
  }, []);

  async function loadFavorites() {
    setLoading(true);

    const { data: auth } = await supabase.auth.getUser();
    const user = auth?.user;
    if (!user) return navigate("/customer/login");

    const { data: favData } = await supabase
      .from("favorites")
      .select("vendor_id")
      .eq("customer_id", user.id);

    const vendorIds = favData?.map((f) => f.vendor_id) || [];

    if (vendorIds.length === 0) {
      setFavorites([]);
      setLoading(false);
      return;
    }

    const { data: vendors } = await supabase
      .from("vendors")
      .select("*")
      .in("id", vendorIds);

    setFavorites(vendors);
    setLoading(false);
  }

  //  Get Location
  function getCustomerLocation() {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCustomerLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      () => {
        setCustomerLocation(DEFAULT_LOCATION);
      }
    );
  }

  //Remove Favorite
  async function removeFavorite(vendorId) {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth?.user;

    await supabase
      .from("favorites")
      .delete()
      .eq("customer_id", user.id)
      .eq("vendor_id", vendorId);

    loadFavorites();
  }

  const mapCenter = customerLocation || DEFAULT_LOCATION;

  // UI 
  return (
    <div style={{ padding: 20 }}>
      <h1>⭐ My Favorite Food Trucks</h1>

      {/* Top Buttons */}
      <div style={{ marginBottom: 20, display: "flex", gap: 10 }}>
        <button onClick={() => navigate("/customer/dashboard")} style={btnStyle}>
          ← Back to Dashboard
        </button>

        <button
          onClick={async () => {
            await supabase.auth.signOut();
            navigate("/");
          }}
          style={{ ...btnStyle, background: "red" }}
        >
          Logout
        </button>
      </div>

      {/* MAP */}
      <MapContainer
        center={[mapCenter.latitude, mapCenter.longitude]}
        zoom={12}
        style={{
          height: "380px",
          width: "100%",
          borderRadius: 12,
          marginBottom: 30,
        }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {/* Customer Marker */}
        {customerLocation && (
          <Marker
            position={[customerLocation.latitude, customerLocation.longitude]}
            icon={customerIcon}
          >
            <Popup>You are here 😃</Popup>
          </Marker>
        )}

        {/* Favorite Vendor Pins */}
        {favorites.map((v) =>
          v.latitude && v.longitude ? (
            <Marker
              key={v.id}
              position={[v.latitude, v.longitude]}
              icon={vendorIcon}
            >
              <Popup>
                <b>{v.name}</b> <br />
                {v.is_open ? "🟢 OPEN" : "🔴 CLOSED"} <br />
                ⭐ {v.rating ?? "N/A"} <br />
                <a href={`/vendor/${v.id}`}>View Details</a>
              </Popup>
            </Marker>
          ) : null
        )}
      </MapContainer>

      {/* Vendor List */}
      {loading && <p>Loading favorites...</p>}

      {!loading && favorites.length === 0 && (
        <p>You haven't favorited any vendors yet.</p>
      )}

      {!loading &&
        favorites.map((v) => (
          <div
            key={v.id}
            style={{
              display: "flex",
              gap: 20,
              padding: 20,
              background: "#fff",
              borderRadius: 12,
              marginBottom: 20,
              boxShadow: "0px 2px 6px rgba(0,0,0,0.1)",
            }}
          >
            {/* Vendor Image */}
            <img
              src={v.image_url || "https://via.placeholder.com/120"}
              alt={v.name}
              style={{
                width: 120,
                height: 120,
                borderRadius: 12,
                objectFit: "cover",
              }}
            />

            <div>
              <h2>
                {v.name} {v.is_open ? "🟢" : "🔴"}
              </h2>

              <p>{v.location}</p>
              <p>⭐ Rating: {v.rating ?? "N/A"}</p>

              {customerLocation && v.latitude && v.longitude && (
                <p>
                  📍{" "}
                  {getDistance(
                    customerLocation.latitude,
                    customerLocation.longitude,
                    v.latitude,
                    v.longitude
                  )}{" "}
                  miles away
                </p>
              )}

              {/* Unfavorite Button */}
              <button
                onClick={() => removeFavorite(v.id)}
                style={{
                  padding: "6px 12px",
                  background: "gold",
                  borderRadius: 8,
                  marginRight: 10,
                }}
              >
                ★ Unfavorite
              </button>

              <a
                href={`/vendor/${v.id}`}
                style={{ color: "#007bff", textDecoration: "underline" }}
              >
                View Details
              </a>
            </div>
          </div>
        ))}
    </div>
  );
}

const btnStyle = {
  padding: "10px 18px",
  borderRadius: 8,
  background: "#007bff",
  color: "white",
  border: "none",
  cursor: "pointer",
  fontWeight: "bold",
};
