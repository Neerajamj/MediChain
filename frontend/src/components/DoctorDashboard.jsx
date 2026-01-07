import { ethers } from "ethers";
import { useState } from "react";

const CONTRACT_ADDRESS = import.meta.env.VITE_MEDICHAIN_ADDRESS;

const ABI = [
  "function getRecord(uint256) view returns(uint256,address,string,string,string,uint256)"
];

export default function DoctorDashboard() {
  const [recordId, setRecordId] = useState("");
  const [message, setMessage] = useState("");

  async function viewRecord() {
    try {
      if (!window.ethereum) {
        alert("Install MetaMask");
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);

      setMessage("Checking access...");

      const record = await contract.getRecord(recordId);

      setMessage(
        `Access granted ✅ 
IPFS Hash: ${record[2]}
Description: ${record[4]}`
      );
    } catch (err) {
      setMessage("❌ Access denied or record does not exist");
    }
  }

  return (
    <div>
      <h2>🩺 Doctor Dashboard</h2>

      <input
        type="number"
        placeholder="Enter Record ID"
        value={recordId}
        onChange={(e) => setRecordId(e.target.value)}
      />

      <br /><br />

      <button onClick={viewRecord}>View Record</button>

      <p className="status">{message}</p>

    </div>
  );
}
