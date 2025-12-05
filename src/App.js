import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";

import AddMenu from "./pages/AddMenu";
import Welcome from "./pages/Welcome";

import CustomerHome from "./pages/CustomerHome";
import CustomerSignup from "./pages/CustomerSignup";
import CustomerLogin from "./pages/CustomerLogin";
import CustomerDashboard from "./pages/CustomerDashboard";
import FavoritesPage from "./pages/FavoritesPage";

import VendorSignup from "./pages/VendorSignup";
import VendorLogin from "./pages/VendorLogin";
import VendorDashboard from "./pages/VendorDashboard";
import VendorPage from "./pages/VendorPage";

function AppWrapper() {
  const location = useLocation();

  return (
    <>
     
      {location.pathname !== "/" && <Navbar />}

      <Routes>
        {/* Welcome */}
        <Route path="/" element={<Welcome />} />

        {/* Customer */}
        <Route path="/customer/signup" element={<CustomerSignup />} />
        <Route path="/customer/login" element={<CustomerLogin />} />
        <Route path="/customer/dashboard" element={<CustomerDashboard />} />
        <Route path="/customer/home" element={<CustomerHome />} />
        <Route path="/customer/favorites" element={<FavoritesPage />} />

        {/* Vendor */}
        <Route path="/vendor/signup" element={<VendorSignup />} />
        <Route path="/vendor/login" element={<VendorLogin />} />
        <Route path="/vendor/dashboard" element={<VendorDashboard />} />
        <Route path="/vendor/add-menu" element={<AddMenu />} />
        <Route path="/vendor/:id" element={<VendorPage />} />

 
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AppWrapper />
    </Router>
  );
}
