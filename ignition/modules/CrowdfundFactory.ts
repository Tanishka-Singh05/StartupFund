import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("CrowdfundFactoryModule", (m) => {
  const factory = m.contract("CrowdfundFactory");

  return { factory };
});
