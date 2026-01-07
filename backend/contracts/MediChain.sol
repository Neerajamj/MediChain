// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/*
 MediChain.sol
 - Role-based access using OpenZeppelin AccessControl
 - Patients own records; they grant and revoke access to doctors/hospitals
 - Stores metadata and IPFS hash on-chain (no raw files)
*/

import "@openzeppelin/contracts/access/AccessControl.sol";

contract MediChain is AccessControl {
    uint256 private recordCounter;

    bytes32 public constant DOCTOR_ROLE = keccak256("DOCTOR_ROLE");
    bytes32 public constant HOSPITAL_ROLE = keccak256("HOSPITAL_ROLE");

    struct Record {
        uint256 id;
        address patient;
        string ipfsHash;       // IPFS content identifier (CID)
        string docType;        // e.g., "lab", "scan", "prescription"
        string description;
        uint256 timestamp;
        bool exists;
    }

    // recordId => Record
    mapping(uint256 => Record) private records;

    // patient => recordIds[]
    mapping(address => uint256[]) private patientRecords;

    // recordId => address => bool (has been granted)
    mapping(uint256 => mapping(address => bool)) private accessGranted;

    // Events
    event RecordAdded(uint256 indexed recordId, address indexed patient, string ipfsHash);
    event AccessGranted(uint256 indexed recordId, address indexed grantee);
    event AccessRevoked(uint256 indexed recordId, address indexed grantee);

    constructor(address admin) {
    address adminAddr = admin == address(0) ? msg.sender : admin;
    _grantRole(DEFAULT_ADMIN_ROLE, adminAddr);
}


    // Modifier: only patient of given record
    modifier onlyRecordOwner(uint256 recordId) {
        require(records[recordId].exists, "Record does not exist");
        require(records[recordId].patient == msg.sender, "Not record owner");
        _;
    }

    // Add a new medical record (called by patient)
    function addRecord(string calldata ipfsHash, string calldata docType, string calldata description) external returns (uint256) {
        require(bytes(ipfsHash).length > 0, "IPFS hash required");

        recordCounter++;
        uint256 newId = recordCounter;


        records[newId] = Record({
            id: newId,
            patient: msg.sender,
            ipfsHash: ipfsHash,
            docType: docType,
            description: description,
            timestamp: block.timestamp,
            exists: true
        });

        patientRecords[msg.sender].push(newId);

        emit RecordAdded(newId, msg.sender, ipfsHash);
        return newId;
    }

    // Patient grants access to a doctor/hospital for a record
    function grantAccess(uint256 recordId, address grantee) external onlyRecordOwner(recordId) {
        require(grantee != address(0), "Invalid grantee");
        accessGranted[recordId][grantee] = true;
        emit AccessGranted(recordId, grantee);
    }

    // Patient revokes access
    function revokeAccess(uint256 recordId, address grantee) external onlyRecordOwner(recordId) {
        require(accessGranted[recordId][grantee], "Grantee has no access");
        accessGranted[recordId][grantee] = false;
        emit AccessRevoked(recordId, grantee);
    }

    // Check if an address has access - either owner or explicitly granted
    function hasAccess(uint256 recordId, address viewer) public view returns (bool) {
        if (!records[recordId].exists) return false;
        if (records[recordId].patient == viewer) return true;
        return accessGranted[recordId][viewer];
    }

    // Get record metadata (only if viewer has access)
    function getRecord(uint256 recordId) external view returns (
        uint256 id,
        address patient,
        string memory ipfsHash,
        string memory docType,
        string memory description,
        uint256 timestamp
    ) {
        require(hasAccess(recordId, msg.sender), "Access denied");
        Record storage r = records[recordId];
        return (r.id, r.patient, r.ipfsHash, r.docType, r.description, r.timestamp);
    }

    // Admin functions to grant DOCTOR / HOSPITAL roles
    function addDoctor(address doctor) external onlyRole(DEFAULT_ADMIN_ROLE) {
        grantRole(DOCTOR_ROLE, doctor);
    }
    function removeDoctor(address doctor) external onlyRole(DEFAULT_ADMIN_ROLE) {
        revokeRole(DOCTOR_ROLE, doctor);
    }
    function addHospital(address hospital) external onlyRole(DEFAULT_ADMIN_ROLE) {
        grantRole(HOSPITAL_ROLE, hospital);
    }
    function removeHospital(address hospital) external onlyRole(DEFAULT_ADMIN_ROLE) {
        revokeRole(HOSPITAL_ROLE, hospital);
    }

    // Utility: get records owned by patient
    function getMyRecords() external view returns (uint256[] memory) {
        return patientRecords[msg.sender];
    }

    // For public verification: returns ipfsHash if exists (no access check)
    // This is a verification endpoint: given recordId returns ipfsHash and patient (but only hash; you might choose to restrict more)
    function verifyRecord(uint256 recordId) external view returns (string memory ipfsHash, address patient) {
        require(records[recordId].exists, "Record does not exist");
        Record storage r = records[recordId];
        return (r.ipfsHash, r.patient);
    }
}
