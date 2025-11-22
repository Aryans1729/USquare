import hre from "hardhat";

const ethers = hre.ethers;

async function main() {
  const [deployer] = await ethers.getSigners();
  const balance = await ethers.provider.getBalance(deployer.address);
  
  if (balance === 0n) {
    throw new Error("Account has no balance. Please fund your account with testnet ETH.");
  }
  
  const contractName = "IdeaRegistry";
  const IdeaRegistry = await ethers.getContractFactory(contractName);
  const contract = await IdeaRegistry.deploy();
  await contract.waitForDeployment();
  const address = await contract.getAddress();
  
  console.log(`Contract deployed to: ${address}`);
}

main().catch((error) => {
  if (error.code === "UND_ERR_HEADERS_TIMEOUT" || error.code === "ECONNREFUSED" || error.code === "ETIMEDOUT") {
    console.error("Network Error: Unable to connect to RPC endpoint");
  } else if (error.message?.includes("insufficient funds")) {
    console.error("Error: Insufficient funds for deployment");
  } else {
    console.error(error);
  }
  process.exitCode = 1;
});

