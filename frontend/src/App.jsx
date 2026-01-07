import PatientDashboard from "./components/PatientDashboard";
import DoctorDashboard from "./components/DoctorDashboard";
import VerifyRecord from "./components/VerifyRecord";

export default function App() {
  return (
    <div className="app">
      <div className="header">
        <h1>MediChain</h1>
        <p>Blockchain-based secure medical record management</p>
      </div>

      <div className="card">
        <PatientDashboard />
      </div>

      <div className="card">
        <DoctorDashboard />
      </div>

      <div className="card">
        <VerifyRecord />
      </div>
    </div>
  );
}
