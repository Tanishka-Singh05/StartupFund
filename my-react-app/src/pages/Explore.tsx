import React, { useCallback, useEffect, useState } from "react";
import { useContract } from "../hooks/useContract";
import type { Project } from "../hooks/useContract";
import ProjectCard from "../components/ProjectCard";
import { useWallet } from "../context/WalletContext";

const Explore: React.FC = () => {
  const { contract, getAllProjects, invest } = useContract();
  const { account } = useWallet();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllProjects();
      setProjects([...data].reverse());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [contract]);

  useEffect(() => { load(); }, [load]);

  const handleInvest = async (id: number) => {
    if (!account) { alert("Connect your wallet first"); return; }
    const amount = prompt("Enter ETH amount to invest:");
    if (!amount) return;
    try {
      await invest(id, amount);
      alert("Investment successful!");
      load();
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  };

  return (
    <div style={{ padding: "40px 32px" }}>
      <h2 style={{ color: "#fff", marginBottom: "24px" }}>All Projects</h2>
      {loading ? (
        <p style={{ color: "#888" }}>Loading projects from blockchain...</p>
      ) : projects.length === 0 ? (
        <p style={{ color: "#888" }}>No projects yet. Be the first to create one!</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
          {projects.map((p) => (
            <ProjectCard key={p.id.toString()} project={p} onInvest={handleInvest} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Explore;