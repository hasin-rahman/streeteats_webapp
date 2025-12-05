import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

const vendorIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/1046/1046786.png",
  iconSize: [32, 32],
});

export default function VendorMap({ vendors, customerLocation }) {
  const defaultPosition = customerLocation
    ? [customerLocation.latitude, customerLocation.longitude]
    : [33.749, -84.388]; // Atlanta center

  return (
    <div style={{ marginTop: 30 }}>
      <h2>📍 Vendors Near You</h2>

      <MapContainer
        center={defaultPosition}
        zoom={12}
        scrollWheelZoom={true}
        style={{ height: "500px", width: "100%", borderRadius: "10px" }}
      >
        {/* Map background tiles */}
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Customer Marker */}
        {customerLocation && (
          <Marker
            position={[customerLocation.latitude, customerLocation.longitude]}
            icon={
              new L.Icon({
                iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
                iconSize: [28, 28],
              })
            }
          >
            <Popup>You are here</Popup>
          </Marker>
        )}

        {/* Vendor Markers */}
        {vendors.map((v) =>
          v.latitude && v.longitude ? (
            <Marker
              key={v.id}
              position={[v.latitude, v.longitude]}
              icon={vendorIcon}
            >
              <Popup>
                <b>{v.name}</b> <br />
                ⭐ Rating: {v.avgRating ?? "N/A"} <br />
                💲 Avg Price: {v.avgPrice ?? "N/A"} <br />
                📍 <a href={`/vendor/${v.id}`}>View Menu</a>
              </Popup>
            </Marker>
          ) : null
        )}
      </MapContainer>
    </div>
  );
}
