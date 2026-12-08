function DoctorPanel() {
  return (
    <section className="page-container">
      <div className="page-header">
        <span className="section-pill">Doctor Workspace</span>
        <h1>Doctor Panel</h1>
        <p className="subtitle">Manage patient queue and appointment status updates.</p>
      </div>

      <div className="card">
        <h3>Appointment Status Workflow</h3>
        <p className="panel-note">
          Live appointment status controls will be connected to the backend API in upcoming tasks.
        </p>

        <div className="workflow-steps">
          <div className="workflow-chip" style={{ borderColor: '#2563eb', color: '#2563eb' }}>
            1. Booked
          </div>
          <div className="workflow-chip" style={{ borderColor: '#0d9488', color: '#0d9488' }}>
            2. Checked-In
          </div>
          <div className="workflow-chip" style={{ borderColor: '#ea580c', color: '#ea580c' }}>
            3. In-Consultation
          </div>
          <div className="workflow-chip" style={{ borderColor: '#16a34a', color: '#16a34a' }}>
            4. Completed
          </div>
        </div>
      </div>
    </section>
  );
}

export default DoctorPanel;
