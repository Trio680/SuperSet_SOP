function HomePage({ user }) {
  return (
    <div className="page-container">
      <div className="welcome-card">
        <h2>Welcome to your Dashboard!</h2>
        <p>You are logged in as <strong>{user.role}</strong></p>
        
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-info">
              <h3>Reports</h3>
              <p>Access your reports from the sidebar</p>
            </div>
          </div>
          
          {user.role === 'admin' && (
            <>
              <div className="stat-card">
                <div className="stat-icon">👥</div>
                <div className="stat-info">
                  <h3>Users</h3>
                  <p>Manage system users</p>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon">🔐</div>
                <div className="stat-info">
                  <h3>Roles</h3>
                  <p>Create and manage roles</p>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="user-info-section">
          <h3>Your Information</h3>
          <div className="info-grid">
            <div className="info-item">
              <strong>Name:</strong> {user.name}
            </div>
            <div className="info-item">
              <strong>Email:</strong> {user.email}
            </div>
            <div className="info-item">
              <strong>Role:</strong> {user.role}
            </div>
            <div className="info-item">
              <strong>User ID:</strong> {user.user_id}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;