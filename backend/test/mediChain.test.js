const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MediChain", function () {
  let MediChain, medi, admin, patient, doctor;

  beforeEach(async function () {
    [admin, patient, doctor] = await ethers.getSigners();
    MediChain = await ethers.getContractFactory("MediChain");
    medi = await MediChain.deploy(admin.address);
    await medi.deployed();
  });

  it("patient can add record and grant access", async function () {
    const ipfs = "QmSampleHash";
    await medi.connect(patient).addRecord(ipfs, "lab", "blood test");
    const ids = await medi.connect(patient).getMyRecords();
    expect(ids.length).to.equal(1);

    const recordId = ids[0];
    await medi.connect(patient).grantAccess(recordId, doctor.address);
    const record = await medi.connect(doctor).getRecord(recordId);
    expect(record[2]).to.equal(ipfs); // ipfsHash
  });
});
