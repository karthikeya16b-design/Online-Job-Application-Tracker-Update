import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../features/auth/authSlice';
import { useGetApplicationsQuery } from '../services/jobApi';

export default function ProfilePage() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data: applications = [] } = useGetApplicationsQuery();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const statusBreakdown = {
    Saved: applications.filter((a) => a.status === 'Saved').length,
    Applied: applications.filter((a) => a.status === 'Applied').length,
    Shortlisted: applications.filter((a) => a.status === 'Shortlisted').length,
    Interview: applications.filter((a) => a.status === 'Interview').length,
    Selected: applications.filter((a) => a.status === 'Selected').length,
    Rejected: applications.filter((a) => a.status === 'Rejected').length,
  };

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-avatar-circle">
          {(user?.name ? user.name[0] : 'U').toUpperCase()}
        </div>

        <h2>{user?.name || 'JobTrack User'}</h2>
        <p className="profile-email">{user?.email || 'No email provided'}</p>

        <div className="profile-meta-grid">
          <div className="meta-item">
            <span>Account Status</span>
            <strong>Active (JWT Verified)</strong>
          </div>
          <div className="meta-item">
            <span>Total Tracked</span>
            <strong>{applications.length} Applications</strong>
          </div>
          <div className="meta-item">
            <span>Interviews</span>
            <strong>{statusBreakdown.Interview} Scheduled</strong>
          </div>
          <div className="meta-item">
            <span>Offers / Selected</span>
            <strong className="text-success">{statusBreakdown.Selected} Offers</strong>
          </div>
        </div>

        <div className="profile-breakdown-section">
          <h3>Application Pipeline Breakdown</h3>
          <div className="breakdown-chips">
            {Object.entries(statusBreakdown).map(([status, count]) => (
              <span key={status} className={`status-chip ${status.toLowerCase()}`}>
                {status}: {count}
              </span>
            ))}
          </div>
        </div>

        <div className="profile-actions">
          <button className="logout-button-large" onClick={handleLogout}>
            Sign Out of JobTrack
          </button>
        </div>
      </div>
    </div>
  );
}
