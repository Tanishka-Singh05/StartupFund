import React, { useState } from "react";
import { useContract } from "../hooks/useContract";
import { useWallet } from "../context/WalletContext";
import { useNavigate } from "react-router-dom";

const CreateProject: React.FC = () => {
  const { createProject } = useContract();
  const { account } = useWallet();
  const navigate = useNavigate();

  const [form, setForm] = useState({ title: "", description: "", goal: "", duration: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account) { setError("Connect your wallet first"); return; }
    setLoading(true);
    setError("");
    try {
      await createProject(form.title, form.description, form.goal, Number(form.duration));
      navigate("/explore");
    } catch (err: any) {
      setError(err.message || "Transaction failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "560px", margin: "60px auto", padding: "0 24px" }}>
      <h2 style={{ color: "#fff", marginBottom: "28px" }}>Create a Project</h2>
      {error && <p style={{ color: "#ef4444", marginBottom: "16px" }}>{error}</p>}
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {[
          { label: "Project Title", name: "title", type: "text", placeholder: "My awesome startup" },
          { label: "Goal (ETH)", name: "goal", type: "number", placeholder: "1.5" },
          { label: "Duration (days)", name: "duration", type: "number", placeholder: "30" },
        ].map(f => (
          <div key={f.name}>
            <label style={labelStyle}>{f.label}</label>
            <input
              name={f.name} type={f.type} placeholder={f.placeholder}
              value={form[f.name as keyof typeof form]}
              onChange={handleChange} required style={inputStyle}
            />
          </div>
        ))}
        <div>
          <label style={labelStyle}>Description</label>
          <textarea
            name="description" rows={4} placeholder="Describe your project..."
            value={form.description} onChange={handleChange} required style={{ ...inputStyle, resize: "vertical" }}
          />
        </div>
        <button type="submit" disabled={loading} style={{ background: "#6366f1", color: "#fff", border: "none", borderRadius: "10px", padding: "14px", fontWeight: 700, fontSize: "16px", cursor: "pointer" }}>
          {loading ? "Submitting to blockchain..." : "Create Project"}
        </button>
      </form>
    </div>
  );
};

const labelStyle: React.CSSProperties = { display: "block", color: "#aaa", fontSize: "13px", marginBottom: "6px" };
const inputStyle: React.CSSProperties = { width: "100%", background: "#141414", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "12px", color: "#fff", fontSize: "15px", boxSizing: "border-box" };

export default CreateProject;