const hre = require("hardhat");

async function main() {
  console.log("Compiling and grabbing the AgriChain contract...");

  // This fetches the compiled bytecode and ABI we generated in Phase 1
  const AgriChain = await hre.ethers.getContractFactory("AgriChain");
  
  console.log("Deploying to Ganache...");
  // This pushes the contract to the blockchain
  const agriChain = await AgriChain.deploy();

  // We wait for the blockchain to mine the block containing our contract
  await agriChain.waitForDeployment();

  // We fetch the final address where the contract lives
  const address = await agriChain.getAddress();
  console.log(`\nSUCCESS! AgriChain deployed to: ${address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});