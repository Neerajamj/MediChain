async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with:", deployer.address);

  const MediChain = await ethers.getContractFactory("MediChain");
  const medi = await MediChain.deploy(deployer.address);

  await medi.waitForDeployment();

  console.log("MediChain deployed to:", await medi.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
