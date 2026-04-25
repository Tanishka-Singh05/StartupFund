import { JsonRpcProvider, Contract } from "ethers";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ADDRESS = "0xF8DDc78336E93a5f8594B117175159F4aBa0d3C1";
const RPC = "https://sepolia.base.org";

const artifact = JSON.parse(
  readFileSync(resolve(__dirname, "../my-react-app/src/abi/CrowdfundFactory.json"), "utf8"),
);

const provider = new JsonRpcProvider(RPC);
const code = await provider.getCode(ADDRESS);
console.log("Code at address length:", code.length, "(>2 means deployed)");

const contract = new Contract(ADDRESS, artifact.abi, provider);
const count = await contract.projectCount();
console.log("projectCount:", count.toString());

const all = await contract.getAllProjects();
console.log("getAllProjects returned", all.length, "project(s)");
