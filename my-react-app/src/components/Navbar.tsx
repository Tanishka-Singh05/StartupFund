import React from "react";
import { Link } from "react-router-dom";
import WalletButton from "./WalletButton";

const Navbar: React.FC = () => (
  <nav style={{
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "16px 32px", background: "#0f0f0f", borderBottom: "1px solid #222",
    position: "sticky", top: 0, zIndex: 100,
  }}>
    <Link to="/" style={{ color: "#fff", textDecoration: "none", fontSize: "20px", fontWeight: 700 }}>
      ⛓ ChainFund
    </Link>
    <div style={{ display: "flex", gap: "24px", alignItems: "center" }}>
      <Link to="/explore" style={navLink}>Explore</Link>
      <Link to="/create" style={navLink}>Create Project</Link>
      <WalletButton />
    </div>
  </nav>
);

const navLink: React.CSSProperties = {
  color: "#aaa", textDecoration: "none", fontSize: "15px",
};

export default Navbar;