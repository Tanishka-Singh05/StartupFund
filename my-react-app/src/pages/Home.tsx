import React from "react";
import { Link } from "react-router-dom";

const Home: React.FC = () => (
  <div style={{ minHeight: "80vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px", textAlign: "center" }}>
    <h1 style={{ fontSize: "52px", fontWeight: 800, color: "#fff", margin: "0 0 16px", lineHeight: 1.1 }}>
      Fund the future,<br />
      <span style={{ color: "#6366f1" }}>on-chain.</span>
    </h1>
    <p style={{ color: "#888", fontSize: "18px", maxWidth: "500px", margin: "0 0 36px" }}>
      A decentralized crowdfunding platform powered by Ethereum smart contracts. Transparent, trustless, global.
    </p>
    <div style={{ display: "flex", gap: "16px" }}>
      <Link to="/explore" style={{ ...ctaBtn, background: "#6366f1" }}>Explore Projects</Link>
      <Link to="/create" style={{ ...ctaBtn, background: "transparent", border: "1px solid #333" }}>Create Project</Link>
    </div>
  </div>
);

const ctaBtn: React.CSSProperties = {
  color: "#fff", textDecoration: "none", padding: "14px 28px",
  borderRadius: "10px", fontWeight: 600, fontSize: "16px",
};

export default Home;