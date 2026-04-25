import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseEther } from "viem";

import { network } from "hardhat";

describe("CrowdfundFactory", async function () {
  async function deploy() {
    const { viem } = await network.connect();
    const publicClient = await viem.getPublicClient();
    const [creator, investorA, investorB] = await viem.getWalletClients();
    const factory = await viem.deployContract("CrowdfundFactory");
    return { viem, publicClient, creator, investorA, investorB, factory };
  }

  it("creates a project and emits ProjectCreated", async () => {
    const { factory, creator } = await deploy();

    await viemAsClient(factory, creator).write.createProject([
      "Test",
      "A project",
      parseEther("1"),
      1n,
    ]);

    const count = await factory.read.projectCount();
    assert.equal(count, 1n);
    const p = await factory.read.projects([0n]);
    assert.equal(p[2], "Test"); // title
    assert.equal(p[4], parseEther("1")); // goalAmount
  });

  it("rejects createProject with zero goal or duration", async () => {
    const { factory, creator } = await deploy();
    const asCreator = viemAsClient(factory, creator);

    await assert.rejects(
      asCreator.write.createProject(["t", "d", 0n, 1n]),
      /Goal must be > 0/,
    );
    await assert.rejects(
      asCreator.write.createProject(["t", "d", parseEther("1"), 0n]),
      /Duration must be > 0/,
    );
  });

  it("accepts investments and records contributions", async () => {
    const { factory, creator, investorA, investorB } = await deploy();
    await viemAsClient(factory, creator).write.createProject([
      "Test",
      "d",
      parseEther("5"),
      1n,
    ]);

    await viemAsClient(factory, investorA).write.invest([0n], {
      value: parseEther("1"),
    });
    await viemAsClient(factory, investorB).write.invest([0n], {
      value: parseEther("2"),
    });

    const p = await factory.read.projects([0n]);
    assert.equal(p[6], parseEther("3")); // amountRaised

    const contribA = await factory.read.contributions([
      0n,
      investorA.account.address,
    ]);
    assert.equal(contribA, parseEther("1"));
  });

  it("rejects invest on non-existent project", async () => {
    const { factory, investorA } = await deploy();
    await assert.rejects(
      viemAsClient(factory, investorA).write.invest([99n], {
        value: parseEther("1"),
      }),
      /Project does not exist/,
    );
  });

  it("rejects invest after deadline", async () => {
    const { factory, creator, investorA, publicClient } = await deploy();
    await viemAsClient(factory, creator).write.createProject([
      "t",
      "d",
      parseEther("1"),
      1n,
    ]);

    // fast-forward ~2 days
    await publicClient.request({
      method: "evm_increaseTime" as never,
      params: [2 * 24 * 60 * 60] as never,
    });
    await publicClient.request({
      method: "evm_mine" as never,
      params: [] as never,
    });

    await assert.rejects(
      viemAsClient(factory, investorA).write.invest([0n], {
        value: parseEther("0.1"),
      }),
      /Funding period over/,
    );
  });

  it("creator withdraws after deadline when goal met", async () => {
    const { factory, creator, investorA, publicClient } = await deploy();
    await viemAsClient(factory, creator).write.createProject([
      "t",
      "d",
      parseEther("1"),
      1n,
    ]);
    await viemAsClient(factory, investorA).write.invest([0n], {
      value: parseEther("1"),
    });

    await publicClient.request({
      method: "evm_increaseTime" as never,
      params: [2 * 24 * 60 * 60] as never,
    });
    await publicClient.request({
      method: "evm_mine" as never,
      params: [] as never,
    });

    const balBefore = await publicClient.getBalance({
      address: creator.account.address,
    });
    await viemAsClient(factory, creator).write.withdraw([0n]);
    const balAfter = await publicClient.getBalance({
      address: creator.account.address,
    });
    assert.ok(balAfter > balBefore, "creator balance should increase");

    // cannot withdraw twice
    await assert.rejects(
      viemAsClient(factory, creator).write.withdraw([0n]),
      /Already withdrawn/,
    );
  });

  it("rejects invest after project withdrawn", async () => {
    const { factory, creator, investorA, investorB, publicClient } =
      await deploy();
    await viemAsClient(factory, creator).write.createProject([
      "t",
      "d",
      parseEther("1"),
      1n,
    ]);
    await viemAsClient(factory, investorA).write.invest([0n], {
      value: parseEther("1"),
    });
    await publicClient.request({
      method: "evm_increaseTime" as never,
      params: [2 * 24 * 60 * 60] as never,
    });
    await publicClient.request({
      method: "evm_mine" as never,
      params: [] as never,
    });
    await viemAsClient(factory, creator).write.withdraw([0n]);

    await assert.rejects(
      viemAsClient(factory, investorB).write.invest([0n], {
        value: parseEther("0.5"),
      }),
      /Project already withdrawn|Funding period over/,
    );
  });

  it("refunds investor when goal not met after deadline", async () => {
    const { factory, creator, investorA, publicClient } = await deploy();
    await viemAsClient(factory, creator).write.createProject([
      "t",
      "d",
      parseEther("5"),
      1n,
    ]);
    await viemAsClient(factory, investorA).write.invest([0n], {
      value: parseEther("1"),
    });

    await publicClient.request({
      method: "evm_increaseTime" as never,
      params: [2 * 24 * 60 * 60] as never,
    });
    await publicClient.request({
      method: "evm_mine" as never,
      params: [] as never,
    });

    await viemAsClient(factory, investorA).write.refund([0n]);
    const contrib = await factory.read.contributions([
      0n,
      investorA.account.address,
    ]);
    assert.equal(contrib, 0n);

    await assert.rejects(
      viemAsClient(factory, investorA).write.refund([0n]),
      /No contribution found/,
    );
  });

  it("refund rejected when goal reached", async () => {
    const { factory, creator, investorA, publicClient } = await deploy();
    await viemAsClient(factory, creator).write.createProject([
      "t",
      "d",
      parseEther("1"),
      1n,
    ]);
    await viemAsClient(factory, investorA).write.invest([0n], {
      value: parseEther("1"),
    });
    await publicClient.request({
      method: "evm_increaseTime" as never,
      params: [2 * 24 * 60 * 60] as never,
    });
    await publicClient.request({
      method: "evm_mine" as never,
      params: [] as never,
    });

    await assert.rejects(
      viemAsClient(factory, investorA).write.refund([0n]),
      /Goal was reached/,
    );
  });

  it("getAllProjects returns all created projects", async () => {
    const { factory, creator } = await deploy();
    const asCreator = viemAsClient(factory, creator);
    await asCreator.write.createProject(["p1", "d", parseEther("1"), 1n]);
    await asCreator.write.createProject(["p2", "d", parseEther("2"), 2n]);

    const all = await factory.read.getAllProjects();
    assert.equal(all.length, 2);
    assert.equal(all[0].title, "p1");
    assert.equal(all[1].title, "p2");
  });
});

// Helper: bind a viem deployed-contract handle to a specific wallet client so
// writes go out from that account. In Hardhat 3's viem integration, the
// contract handle returned by `viem.deployContract` is already bound to the
// first wallet; for other accounts we explicitly override.
function viemAsClient<T extends { address: `0x${string}`; abi: any }>(
  contract: T,
  walletClient: { writeContract: Function; account: { address: `0x${string}` } },
) {
  return {
    address: contract.address,
    abi: contract.abi,
    write: new Proxy(
      {},
      {
        get(_t, fn: string) {
          return async (args: unknown[] = [], opts: Record<string, unknown> = {}) =>
            walletClient.writeContract({
              address: contract.address,
              abi: contract.abi,
              functionName: fn,
              args,
              ...opts,
            });
        },
      },
    ) as any,
  };
}
