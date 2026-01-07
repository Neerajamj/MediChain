Prereqs

Node.js >= 18

npm

MetaMask (for frontend)

(Optional) Infura or Alchemy account for IPFS and testnet RPC

Backend (Hardhat)

cd backend
npm install
npx hardhat compile
npx hardhat test
# Deploy locally:
npx hardhat run scripts/deploy.js --network hardhat


Frontend

cd frontend
npm install
# create .env file:
# VITE_MEDICHAIN_ADDRESS=0x... (address from deploy)
# VITE_INFURA_PROJECT_ID=...
# VITE_INFURA_PROJECT_SECRET=...
npm run start


IPFS

You can use Infura IPFS or web3.storage. Configure project id/secret or API token in .env and ipfs.js.