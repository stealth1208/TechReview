import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const isAdmin = user?.email?.includes('admin');

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="dashboard-container">
          <div className="dashboard-brand">
            <h1>TechAssess</h1>
          </div>

          <div className="dashboard-user">
            <span>Welcome, {user?.firstName || user?.email}</span>
            {isAdmin && (
              <Link to="/admin" className="admin-link">
                Admin Panel
              </Link>
            )}
            <button onClick={handleLogout} className="logout-button">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-container">
          <div className="welcome-section">
            <h2>Welcome to TechAssess</h2>
            <p>Your technical assessment platform is ready!</p>

            <div className="dashboard-stats">
              <div className="stat-card">
                <h3>Total Assessments</h3>
                <span className="stat-value">{user?.assessmentStats?.totalAssessments || 0}</span>
              </div>

              <div className="stat-card">
                <h3>Average Score</h3>
                <span className="stat-value">{user?.assessmentStats?.averageScore || 0}%</span>
              </div>

              <div className="stat-card">
                <h3>Categories Completed</h3>
                <span className="stat-value">{user?.assessmentStats?.categoriesCompleted || 0}</span>
              </div>
            </div>
          </div>

          <div className="quick-actions">
            <h3>Quick Actions</h3>
            <div className="action-buttons">
              <button className="action-button primary">
                Start New Assessment
              </button>
              <button className="action-button secondary">
                View History
              </button>
              <button className="action-button secondary">
                Profile Settings
              </button>
              {isAdmin && (
                <Link to="/admin" className="action-button secondary">
                  Admin Panel
                </Link>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};