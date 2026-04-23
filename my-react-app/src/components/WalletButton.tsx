import React from "react";
import { useWallet } from "../context/WalletContext";

const WalletButton: React.FC = () => {
  const { account, connectWallet, disconnectWallet, isConnecting } = useWallet();

  const shortAddress = (addr: string) =>
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  if (account) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <span style={{ fontSize: "14px", color: "#22c55e" }}>● {shortAddress(account)}</span>
        <button onClick={disconnectWallet} style={btnStyle("#ef4444")}>
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <button onClick={connectWallet} disabled={isConnecting} style={btnStyle("#6366f1")}>
      {isConnecting ? "Connecting..." : "Connect Wallet"}
    </button>
  );
};

const btnStyle = (bg: string): React.CSSProperties => ({
  background: bg,
  color: "#fff",
  border: "none",
  borderRadius: "8px",
  padding: "8px 16px",
  cursor: "pointer",
  fontWeight: 600,
  fontSize: "14px",
});

export default WalletButton;