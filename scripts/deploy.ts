import { ethers } from "hardhat";

async function main() {
  console.log("Deploying CrowdfundFactory...");

  const factory = await ethers.deployContract("CrowdfundFactory");

  await factory.waitForDeployment();

  console.log("Deployed to:", await factory.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});