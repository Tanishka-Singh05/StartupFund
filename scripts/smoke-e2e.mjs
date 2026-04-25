// End-to-end smoke test that mirrors what the frontend does:
// 1. Connect to the local Hardhat RPC
// 2. Load the SAME ABI JSON file the frontend loads (src/abi/CrowdfundFactory.json)
// 3. Create a project, invest, read back via getAllProjects — same path as the UI

import { JsonRpcProvider, Wallet, Contract, parseEther, formatEther } from "ethers";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const RPC = "http://127.0.0.1:8545";

// Hardhat account #0 and #1 default private keys
const CREATOR_KEY = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const INVESTOR_KEY = "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d";

const artifact = JSON.parse(
  readFileSync(
    resolve(__dirname, "../my-react-app/src/abi/CrowdfundFactory.json"),
    "utf8",
  ),
);
const abi = artifact.abi;

const provider = new JsonRpcProvider(RPC);
const creator = new Wallet(CREATOR_KEY, provider);
const investor = new Wallet(INVESTOR_KEY, provider);

const asCreator = new Contract(ADDRESS, abi, creator);
const asInvestor = new Contract(ADDRESS, abi, investor);
const readOnly = new Contract(ADDRESS, abi, provider);

console.log("[1] createProject(...)");
const tx1 = await asCreator.createProject(
  "Smoke Test Project",
  "This project is created by the smoke test",
  parseEther("2"),
  30,
);
await tx1.wait();

console.log("[2] invest(0, 0.5 ETH)");
const tx2 = await asInvestor.invest(0, { value: parseEther("0.5") });
await tx2.wait();

console.log("[3] getAllProjects() via read-only provider (frontend path)");
const all = await readOnly.getAllProjects();
console.log(`    -> ${all.length} project(s)`);
for (const p of all) {
  console.log(
    `       id=${p.id} title="${p.title}" raised=${formatEther(p.amountRaised)}/${formatEther(p.goalAmount)} ETH creator=${p.creator}`,
  );
}

console.log("\nOK");
