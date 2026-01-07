import { ethers } from "ethers";
import { useState } from "react";

const CONTRACT_ADDRESS = import.meta.env.VITE_MEDICHAIN_ADDRESS;

const ABI = [
  "function verifyRecord(uint256) view returns(string,address)"
];

export default function VerifyRecord() {
  const [recordId, setRecordId] = useState("");
  const [result, setResult] = useState("");

  async function verify() {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);

      const res = await contract.verifyRecord(recordId);

      setResult(
        `✔ Record Exists
Patient Address: ${res[1]}
IPFS Hash: ${res[0]}`
      );
    } catch {
      setResult("❌ Record not found");
    }
  }

  return (
    <div>
      <h2>🔍 Public Record Verification</h2>

      <input
        type="number"
        placeholder="Enter Record ID"
        value={recordId}
        onChange={(e) => setRecordId(e.target.value)}
      />

      <br /><br />

      <button onClick={verify}>Verify</button>

      <p style={{ marginTop: "10px", whiteSpace: "pre-line" }}>
        {result}
      </p>
    </div>
  );
}
