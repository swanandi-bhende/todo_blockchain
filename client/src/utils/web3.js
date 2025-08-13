import { ethers } from 'ethers';

export const connectWallet = async () => {
  if (!window.ethereum) {
    alert("Please install MetaMask to use this app.");
    return {};
  }

  // ethers v6 uses BrowserProvider instead of Web3Provider
  const provider = new ethers.BrowserProvider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  const account = await signer.getAddress();

  return { account, provider, signer };
};
