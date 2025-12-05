import { Link } from "react-router-dom";
import logo from "../assets/streeteats_logo.jpeg";
import "./Navbar.css";

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-center">
        <Link to="/">
          <img src={logo} alt="Street Eats" className="navbar-logo" />
        </Link>
      </div>
    </nav>
  );
}
