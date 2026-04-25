import { JsonRpcProvider, Wallet, formatEther } from "ethers";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const env = Object.fromEntries(
  readFileSync(resolve(__dirname, "../.env"), "utf8")
    .split("\n")
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    }),
);

const provider = new JsonRpcProvider(env.BASE_SEPOLIA_RPC_URL);
const wallet = new Wallet(env.BASE_SEPOLIA_PRIVATE_KEY, provider);
const bal = await provider.getBalance(wallet.address);
const net = await provider.getNetwork();
console.log("Network chainId :", Number(net.chainId));
console.log("Deployer address:", wallet.address);
console.log("Balance         :", formatEther(bal), "ETH");
