import React from "react";
import { ethers } from "ethers";
import type { Project } from "../hooks/useContract";

interface Props {
  project: Project;
  onInvest: (id: number) => void;
}

const ProjectCard: React.FC<Props> = ({ project, onInvest }) => {
  const goal = ethers.formatEther(project.goalAmount);
  const raised = ethers.formatEther(project.amountRaised);
  const progress = Number(project.amountRaised) / Number(project.goalAmount) * 100;
  const deadline = new Date(Number(project.deadline) * 1000).toLocaleDateString();
  const isExpired = Date.now() > Number(project.deadline) * 1000;

  return (
    <div style={cardStyle}>
      <h3 style={{ margin: "0 0 8px", color: "#fff" }}>{project.title}</h3>
      <p style={{ color: "#aaa", fontSize: "14px", margin: "0 0 16px" }}>{project.description}</p>

      <div style={{ marginBottom: "12px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "#888", marginBottom: "6px" }}>
          <span>{raised} ETH raised</span>
          <span>Goal: {goal} ETH</span>
        </div>
        <div style={{ background: "#222", borderRadius: "4px", height: "6px", overflow: "hidden" }}>
          <div style={{ width: `${Math.min(progress, 100)}%`, background: "#6366f1", height: "100%", transition: "width 0.3s" }} />
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: "12px", color: isExpired ? "#ef4444" : "#22c55e" }}>
          {isExpired ? "Ended" : `Ends ${deadline}`}
        </span>
        {!isExpired && (
          <button onClick={() => onInvest(Number(project.id))} style={investBtn}>
            Invest
          </button>
        )}
      </div>
    </div>
  );
};

const cardStyle: React.CSSProperties = {
  background: "#141414", border: "1px solid #2a2a2a", borderRadius: "12px",
  padding: "20px", transition: "border-color 0.2s",
};

const investBtn: React.CSSProperties = {
  background: "#6366f1", color: "#fff", border: "none",
  borderRadius: "8px", padding: "8px 16px", cursor: "pointer", fontWeight: 600,
};

export default ProjectCard;