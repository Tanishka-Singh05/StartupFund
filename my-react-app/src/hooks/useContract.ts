import { useMemo } from "react";
import { ethers } from "ethers";
import { useWallet } from "../context/WalletContext";
import CrowdfundFactoryABI from "../abi/CrowdfundFactory.json";

// Replace with your deployed contract address
const CONTRACT_ADDRESS = "0xYourDeployedContractAddress";

export interface Project {
  id: bigint;
  creator: string;
  title: string;
  description: string;
  goalAmount: bigint;
  deadline: bigint;
  amountRaised: bigint;
  withdrawn: boolean;
}

export const useContract = () => {
  const { signer, provider } = useWallet();

  const contract = useMemo(() => {
    if (!signer && !provider) return null;
    return new ethers.Contract(
      CONTRACT_ADDRESS,
      CrowdfundFactoryABI,
      signer ?? provider
    );
  }, [signer, provider]);

  const getAllProjects = async (): Promise<Project[]> => {
    if (!contract) return [];
    return await contract.getAllProjects();
  };

  const createProject = async (
    title: string,
    description: string,
    goalInEth: string,
    durationDays: number
  ) => {
    if (!contract || !signer) throw new Error("Wallet not connected");
    const goalWei = ethers.parseEther(goalInEth);
    const tx = await contract.createProject(title, description, goalWei, durationDays);
    await tx.wait();
    return tx;
  };

  const invest = async (projectId: number, amountInEth: string) => {
    if (!contract || !signer) throw new Error("Wallet not connected");
    const tx = await contract.invest(projectId, {
      value: ethers.parseEther(amountInEth),
    });
    await tx.wait();
    return tx;
  };

  const withdraw = async (projectId: number) => {
    if (!contract || !signer) throw new Error("Wallet not connected");
    const tx = await contract.withdraw(projectId);
    await tx.wait();
    return tx;
  };

  const refund = async (projectId: number) => {
    if (!contract || !signer) throw new Error("Wallet not connected");
    const tx = await contract.refund(projectId);
    await tx.wait();
    return tx;
  };

  return { contract, getAllProjects, createProject, invest, withdraw, refund };
};