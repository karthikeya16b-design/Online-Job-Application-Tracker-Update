import { useState, useMemo } from 'react';
import {
  useGetApplicationsQuery,
  useAddApplicationMutation,
  useUpdateApplicationMutation,
  useDeleteApplicationMutation,
} from '../services/jobApi';

const STATUS_OPTIONS = ['Saved', 'Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];

const initialForm = {
  company: '',
  position: '',
  location: '',
  status: 'Saved',
  date: '',
  interview: '',
  notes: '',
  salary: '',
};

export default function DashboardPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [editingApp, setEditingApp] = useState(null);
  const [toast, setToast] = useState('');

  // Fetch applications using RTK Query
  const { data: applications = [], isLoading, error } = useGetApplicationsQuery({
    search: searchTerm,
    status: statusFilter,
  });

  const [addApplication, { isLoading: isAdding }] = useAddApplicationMutation();
  const [updateApplication] = useUpdateApplicationMutation();
  const [deleteApplication] = useDeleteApplicationMutation();

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 4000);
  };

  const handleFormChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.position.trim()) {
      alert('Please enter company name and job position.');
      return;
    }

    try {
      await addApplication(form).unwrap();
      setForm(initialForm);
      setShowAddForm(false);
      showToast('✓ Job application added successfully!');
    } catch (err) {
      alert(err?.data?.message || 'Failed to save application');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateApplication({ id, status: newStatus }).unwrap();
      showToast(`✓ Status updated to ${newStatus}`);
    } catch (err) {
      alert(err?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job application?')) return;
    try {
      await deleteApplication(id).unwrap();
      showToast('✓ Application removed.');
    } catch (err) {
      alert(err?.data?.message || 'Failed to delete application');
    }
  };

  const handleEditOpen = (app) => {
    setEditingApp({ ...app });
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    try {
      await updateApplication({
        id: editingApp._id,
        company: editingApp.company,
        position: editingApp.position,
        location: editingApp.location,
        status: editingApp.status,
        date: editingApp.date,
        interview: editingApp.interview,
        notes: editingApp.notes,
        salary: editingApp.salary,
      }).unwrap();
      setEditingApp(null);
      showToast('✓ Application updated successfully!');
    } catch (err) {
      alert(err?.data?.message || 'Failed to update application');
    }
  };

  // Calculate statistics (unfiltered total overview)
  const stats = useMemo(() => {
    const total = applications.length;
    const applied = applications.filter((app) => app.status === 'Applied').length;
    const shortlisted = applications.filter((app) => app.status === 'Shortlisted').length;
    const interviews = applications.filter((app) => app.status === 'Interview').length;
    const selected = applications.filter((app) => app.status === 'Selected').length;
    const rejected = applications.filter((app) => app.status === 'Rejected').length;

    return { total, applied, shortlisted, interviews, selected, rejected };
  }, [applications]);

  return (
    <div className="dashboard-page">
      {/* Toast Notification */}
      {toast && <div className="toast-notification">{toast}</div>}

      {/* Dashboard Metrics */}
      <section className="dashboard">
        <div className="stat-card">
          <h3>Total Applications</h3>
          <p>{stats.total}</p>
        </div>
        <div className="stat-card">
          <h3>Applied</h3>
          <p>{stats.applied}</p>
        </div>
        <div className="stat-card">
          <h3>Shortlisted</h3>
          <p>{stats.shortlisted}</p>
        </div>
        <div className="stat-card">
          <h3>Interviews</h3>
          <p>{stats.interviews}</p>
        </div>
        <div className="stat-card">
          <h3>Selected</h3>
          <p>{stats.selected}</p>
        </div>
      </section>

      {/* Controls Bar: Search, Filter, and Add Toggle */}
      <section className="controls-section">
        <div className="search-filter-bar">
          <input
            type="text"
            className="filter-search-input"
            placeholder="🔍 Search company, position or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            className="filter-status-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <button
          className="add-button"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          {showAddForm ? '✕ Close Form' : '+ Add Application'}
        </button>
      </section>

      {/* Add Application Form */}
      {showAddForm && (
        <section className="form-section">
          <h2>Add Job Application</h2>
          <form onSubmit={handleAddSubmit}>
            <input
              type="text"
              name="company"
              placeholder="Company Name *"
              required
              value={form.company}
              onChange={handleFormChange}
            />
            <input
              type="text"
              name="position"
              placeholder="Job Position *"
              required
              value={form.position}
              onChange={handleFormChange}
            />
            <input
              type="text"
              name="location"
              placeholder="Location (e.g. Bangalore, Remote)"
              value={form.location}
              onChange={handleFormChange}
            />
            <select name="status" value={form.status} onChange={handleFormChange}>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <label>Application Date</label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleFormChange}
            />

            <label>Interview Date</label>
            <input
              type="date"
              name="interview"
              value={form.interview}
              onChange={handleFormChange}
            />

            <input
              type="text"
              name="salary"
              placeholder="Salary / CTC Offer (Optional)"
              value={form.salary}
              onChange={handleFormChange}
            />

            <input
              type="text"
              name="notes"
              placeholder="Application Notes (Optional)"
              value={form.notes}
              onChange={handleFormChange}
            />

            <button type="submit" className="save-button" disabled={isAdding}>
              {isAdding ? 'Saving Application...' : 'Save Application'}
            </button>
          </form>
        </section>
      )}

      {/* Applications Grid */}
      <section className="applications">
        <div className="section-header-row">
          <h2>My Job Applications ({applications.length})</h2>
          {(searchTerm || statusFilter !== 'All') && (
            <button
              className="clear-filters-btn"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('All');
              }}
            >
              Reset Filters
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="loading-state">
            <p>Loading your applications from database...</p>
          </div>
        ) : error ? (
          <div className="empty alert-error">
            <p>Could not connect to database or backend. Ensure server is running.</p>
          </div>
        ) : applications.length === 0 ? (
          <p className="empty">
            {searchTerm || statusFilter !== 'All'
              ? 'No applications match your search or filter.'
              : 'No job applications added yet. Click "+ Add Application" or explore "Find Vacancies" to save jobs!'}
          </p>
        ) : (
          <div className="application-grid">
            {applications.map((application) => (
              <div className="application-card" key={application._id}>
                <div className="card-top">
                  <div>
                    <h3>{application.position}</h3>
                    <p className="company">{application.company}</p>
                  </div>
                  <span
                    className={`status ${application.status
                      .toLowerCase()
                      .replace(' ', '-')}`}
                  >
                    {application.status}
                  </span>
                </div>

                <p>📍 {application.location || 'Location not provided'}</p>
                <p>📅 Applied: {application.date || 'Not specified'}</p>
                <p>🎯 Interview: {application.interview || 'Not Scheduled'}</p>
                {application.salary && <p>💰 Salary: {application.salary}</p>}
                {application.notes && <p className="card-notes">📝 {application.notes}</p>}

                <div className="card-actions">
                  <select
                    value={application.status}
                    onChange={(e) =>
                      handleStatusChange(application._id, e.target.value)
                    }
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <button
                    className="edit-button"
                    onClick={() => handleEditOpen(application)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-button"
                    onClick={() => handleDelete(application._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Edit Application Modal */}
      {editingApp && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Edit Job Application</h3>
            <form onSubmit={handleEditSave} className="modal-form">
              <label>Company Name</label>
              <input
                required
                value={editingApp.company}
                onChange={(e) =>
                  setEditingApp({ ...editingApp, company: e.target.value })
                }
              />

              <label>Job Position</label>
              <input
                required
                value={editingApp.position}
                onChange={(e) =>
                  setEditingApp({ ...editingApp, position: e.target.value })
                }
              />

              <label>Location</label>
              <input
                value={editingApp.location || ''}
                onChange={(e) =>
                  setEditingApp({ ...editingApp, location: e.target.value })
                }
              />

              <label>Status</label>
              <select
                value={editingApp.status}
                onChange={(e) =>
                  setEditingApp({ ...editingApp, status: e.target.value })
                }
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <label>Application Date</label>
              <input
                type="date"
                value={editingApp.date || ''}
                onChange={(e) =>
                  setEditingApp({ ...editingApp, date: e.target.value })
                }
              />

              <label>Interview Date</label>
              <input
                type="date"
                value={editingApp.interview || ''}
                onChange={(e) =>
                  setEditingApp({ ...editingApp, interview: e.target.value })
                }
              />

              <label>Salary</label>
              <input
                value={editingApp.salary || ''}
                onChange={(e) =>
                  setEditingApp({ ...editingApp, salary: e.target.value })
                }
              />

              <label>Notes</label>
              <input
                value={editingApp.notes || ''}
                onChange={(e) =>
                  setEditingApp({ ...editingApp, notes: e.target.value })
                }
              />

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setEditingApp(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="save-button">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
