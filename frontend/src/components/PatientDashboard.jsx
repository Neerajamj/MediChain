import { ethers } from "ethers";
import { useState } from "react";

const CONTRACT_ADDRESS = import.meta.env.VITE_MEDICHAIN_ADDRESS;

const ABI = [
  "function addRecord(string,string,string)",
  "function grantAccess(uint256,address)",
  "function revokeAccess(uint256,address)"
];

export default function PatientDashboard() {
  const [doctorAddress, setDoctorAddress] = useState("");
  const recordId = 1; // demo purpose

  async function connectSigner() {
    if (!window.ethereum) {
      alert("Install MetaMask");
      return;
    }

    const provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    return await provider.getSigner();
  }

  async function addRecord() {
    const signer = await connectSigner();
    const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);

    const tx = await contract.addRecord(
      "QmDummyHash",
      "Lab Report",
      "Blood Test"
    );
    await tx.wait();

    alert("Medical record added!");
  }

  async function grantAccess() {
    const signer = await connectSigner();
    const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);

    const tx = await contract.grantAccess(recordId, doctorAddress);
    await tx.wait();

    alert("Access granted to doctor!");
  }

  async function revokeAccess() {
    const signer = await connectSigner();
    const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);

    const tx = await contract.revokeAccess(recordId, doctorAddress);
    await tx.wait();

    alert("Access revoked!");
  }

  return (
    <div>
      <h2>👤 Patient Dashboard</h2>

      <button onClick={addRecord}>Add Medical Record</button>

      <div style={{ marginTop: "15px" }}>
        <input
          type="text"
          placeholder="Doctor Address"
          value={doctorAddress}
          onChange={(e) => setDoctorAddress(e.target.value)}
          style={{ width: "420px" }}
        />
      </div>

      <div style={{ marginTop: "10px" }}>
        <button onClick={grantAccess}>Grant Access</button>
<button className="secondary" onClick={revokeAccess}>Revoke Access</button>

      </div>
    </div>
  );
}
