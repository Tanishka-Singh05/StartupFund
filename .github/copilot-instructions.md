## Repo snapshot — what matters

- Top-level contains a Hardhat/solidity workspace and a Vite React app in `my-react-app/`.
- Smart contracts: `contracts/Counter.sol` (example) and `my-react-app/contracts/CrowdfundFactory.sol` (app contract).
- Frontend source: `my-react-app/src/` — key files: `context/WalletContext.tsx`, `hooks/useContract.ts`, `components/WalletButton.tsx`, and pages `CreateProject.tsx` / `Explore.tsx`.
- ABI used by the frontend: `my-react-app/src/abi/CrowdfundFactory.json`.

## Big-picture architecture (quick)

- Solidity contracts are compiled/deployed with Hardhat (root) and the app interacts with contracts via Ethers (frontend).
- The React app provides a WalletContext (BrowserProvider, ethers v6) that exposes signer/provider and auto-reconnect logic — see `src/context/WalletContext.tsx`.
- Contract access is encapsulated in `src/hooks/useContract.ts`: the hook imports the CrowdfundFactory ABI and exposes getAllProjects, createProject, invest, withdraw, refund.
- Dataflow: UI (pages/components) → useContract hook → ethers.Contract → chain. Example: `CreateProject.tsx` calls `createProject()` in the hook which sends a tx and awaits confirmation.

## Key conventions and gotchas for an AI agent

- Ethers version: code uses ethers v6 APIs (e.g. `ethers.parseEther` and `BrowserProvider`). Use v6 semantics when editing frontend code.
- CONTRACT address is hard-coded placeholder in `useContract.ts` as `0xYourDeployedContractAddress`. Any contract deploy/change requires updating this constant or wiring a runtime config/.env.
- ABI location: update `my-react-app/src/abi/CrowdfundFactory.json` after contract compilation to keep frontend/contract in sync.
- Time units & types: Solidity uses uint256 timestamps and wei; frontend converts ETH to wei using `ethers.parseEther`. Project struct fields are typed as `bigint` in the hook — preserve those types.
- Wallet handling: `WalletContext` uses `window.ethereum` and auto-reconnect via `eth_accounts`. Keep UI flows defensive: many pages assume wallet connection (`if (!account) alert("Connect your wallet first")`).

## Developer workflows & commands (concrete)

- Run frontend dev server:
  - cd my-react-app && npm install && npm run dev
- Build frontend:
  - cd my-react-app && npm run build
- Hardhat tests and tools (root):
  - Run all tests: `npx hardhat test`
  - Run only solidity tests: `npx hardhat test solidity`
  - Run nodejs tests (node:test): `npx hardhat test nodejs`
  - Run Ignition deploy module (example): `npx hardhat ignition deploy ignition/modules/Counter.ts`
  - Deploy to sepolia (you must set SEPOLIA_PRIVATE_KEY and SEPOLIA_RPC_URL via hardhat-keystore or env):
    `npx hardhat ignition deploy --network sepolia ignition/modules/Counter.ts`

## Integration & CI notes for edits

- When changing contract ABI or function signatures:
  1. Recompile contracts (Hardhat) so `CrowdfundFactory.json` ABI is updated.
  2. Update `CONTRACT_ADDRESS` in `my-react-app/src/hooks/useContract.ts` (or add env wiring).
  3. Run frontend locally and test flows: create project, invest, withdraw/refund via `CreateProject` and `Explore` pages.

## Files to inspect when troubleshooting

- Hardhat config (TS): `hardhat.config.ts` — networks include `hardhatMainnet`, `hardhatOp`, and `sepolia` using configVariable for secrets.
- Frontend wiring: `my-react-app/src/context/WalletContext.tsx` and `my-react-app/src/hooks/useContract.ts`.
- ABI: `my-react-app/src/abi/CrowdfundFactory.json` (source-of-truth for frontend contract interface).

## Concrete examples an AI agent can use

- Fix broken contract call in frontend: check `useContract.ts` uses `signer ?? provider` when constructing ethers.Contract. If signer-specific txs fail, ensure signer is present (see `createProject` usage).
- Add env support: move `CONTRACT_ADDRESS` into `import.meta.env.VITE_CONTRACT_ADDRESS` and document `.env` in `my-react-app/README.md`.

## What I did and next steps

- This file captures discoverable patterns and commands from the repo. If you want I can:
  - Add a tiny CONTRIBUTING section with exact env variables and example `.env`.
  - Wire `CONTRACT_ADDRESS` to Vite env and add a small script to copy ABI to frontend after compile.

Please tell me which of the optional changes above you want next or point to other files you want included.
