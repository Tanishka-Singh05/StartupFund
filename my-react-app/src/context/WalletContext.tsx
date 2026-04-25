import { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { ReactNode } from "react";
import { ethers, BrowserProvider } from "ethers";
import type { Eip1193Provider } from "ethers";

declare global {
  interface Window {
    ethereum?: Eip1193Provider & {
      on: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener: (event: string, handler: (...args: unknown[]) => void) => void;
    };
  }
}

interface WalletContextType {
  account: string | null;
  provider: BrowserProvider | null;
  signer: ethers.Signer | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  isConnecting: boolean;
  chainId: number | null;
}

const WalletContext = createContext<WalletContextType | null>(null);

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const [account, setAccount] = useState<string | null>(null);
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.Signer | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [chainId, setChainId] = useState<number | null>(null);

  const connectWallet = useCallback(async () => {
    console.log("[wallet] connectWallet() called");
    if (!window.ethereum) {
      alert("MetaMask (or another EIP-1193 wallet) was not detected in window.ethereum. Install MetaMask or unlock it, then reload.");
      return;
    }
    setIsConnecting(true);
    try {
      console.log("[wallet] requesting accounts via eth_requestAccounts…");
      const accounts = (await window.ethereum.request({
        method: "eth_requestAccounts",
      })) as string[];
      console.log("[wallet] accounts returned:", accounts);
      if (!accounts || accounts.length === 0) {
        alert("MetaMask returned no accounts. Is it unlocked?");
        return;
      }

      const _provider = new BrowserProvider(window.ethereum);
      const _signer = await _provider.getSigner();
      const _account = await _signer.getAddress();
      const network = await _provider.getNetwork();
      console.log("[wallet] connected", { account: _account, chainId: Number(network.chainId) });

      setProvider(_provider);
      setSigner(_signer);
      setAccount(_account);
      setChainId(Number(network.chainId));
    } catch (err) {
      const e = err as { code?: number; message?: string };
      console.error("[wallet] connection failed:", err);
      if (e.code === -32002) {
        alert(
          "MetaMask already has a pending connection request. Open the MetaMask extension (toolbar icon) and approve or reject the existing prompt, then try again.",
        );
      } else if (e.code === 4001) {
        alert("Connection request was rejected in MetaMask.");
      } else {
        alert(`Wallet connection failed: ${e.message ?? String(err)}`);
      }
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnectWallet = useCallback(() => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setChainId(null);
  }, []);

  // Silent reconnect on mount: only read already-authorized accounts via
  // eth_accounts. Never trigger a prompt until the user clicks Connect.
  const hydrateFromAuthorized = useCallback(async () => {
    const eth = window.ethereum;
    if (!eth) return;
    try {
      const accounts = (await eth.request({ method: "eth_accounts" })) as string[];
      if (!accounts || accounts.length === 0) return;
      const _provider = new BrowserProvider(eth);
      const _signer = await _provider.getSigner();
      const _account = await _signer.getAddress();
      const network = await _provider.getNetwork();
      setProvider(_provider);
      setSigner(_signer);
      setAccount(_account);
      setChainId(Number(network.chainId));
    } catch (err) {
      console.warn("[wallet] silent reconnect failed:", err);
    }
  }, []);

  useEffect(() => {
    const eth = window.ethereum;
    if (!eth) return;

    hydrateFromAuthorized();

    const handleAccountsChanged = (...args: unknown[]) => {
      const accounts = args[0] as string[];
      if (!accounts || accounts.length === 0) disconnectWallet();
      else hydrateFromAuthorized();
    };
    const handleChainChanged = () => hydrateFromAuthorized();

    eth.on("accountsChanged", handleAccountsChanged);
    eth.on("chainChanged", handleChainChanged);

    return () => {
      eth.removeListener("accountsChanged", handleAccountsChanged);
      eth.removeListener("chainChanged", handleChainChanged);
    };
  }, [hydrateFromAuthorized, disconnectWallet]);

  return (
    <WalletContext.Provider value={{ account, provider, signer, connectWallet, disconnectWallet, isConnecting, chainId }}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be inside WalletProvider");
  return ctx;
};
