import { network } from "hardhat";

const { viem } = await network.connect();

console.log("Deploying CrowdfundFactory...");

const factory = await viem.deployContract("CrowdfundFactory");

console.log("Deployed to:", factory.address);
