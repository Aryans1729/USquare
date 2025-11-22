import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env" });

const {
  PRIVATE_KEY = "",
  CHAIN_RPC_URL = "",
  CHAIN_ID = "11155111",
} = process.env;

const config: HardhatUserConfig = {
  solidity: "0.8.24",
  defaultNetwork: "hardhat",
  networks: {
    hardhat: {},
    sepolia: {
      url: CHAIN_RPC_URL || "https://rpc.sepolia.org",
      chainId: Number(CHAIN_ID) || 11155111,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : undefined,
      timeout: 120000,
      gas: "auto",
      gasPrice: "auto",
    },
  },
  paths: {
    sources: "contracts",
    tests: "test",
    cache: "cache",
    artifacts: "artifacts",
  },
};

export default config;

