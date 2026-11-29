import { useState } from 'react';
import {
  useLazyGetJobVacanciesQuery,
  useAddApplicationMutation,
} from '../services/jobApi';

export default function JobsPage() {
  const [search, setSearch] = useState('react developer');
  const [location, setLocation] = useState('');
  const [savedJobIds, setSavedJobIds] = useState(new Set());
  const [toast, setToast] = useState('');

  const [triggerSearch, { data, isFetching, isError }] = useLazyGetJobVacanciesQuery();
  const [addApplication, { isLoading: isSaving }] = useAddApplicationMutation();

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    triggerSearch({ search, location, limit: 20 });
  };

  const handleSaveToTracker = async (job) => {
    try {
      await addApplication({
        company: job.company,
        position: job.title,
        location: job.location,
        status: 'Saved',
        date: new Date().toISOString().split('T')[0],
        interview: 'Not Scheduled',
        notes: `Imported from live vacancies. Job URL: ${job.url}`,
        jobUrl: job.url,
      }).unwrap();

      setSavedJobIds((prev) => new Set(prev).add(job.id));
      showToast(`✓ "${job.title}" saved to your applications tracker!`);
    } catch (err) {
      alert(err?.data?.message || 'Could not save job to tracker');
    }
  };

  const jobs = data?.jobs || [];

  return (
    <div className="jobs-page">
      {toast && <div className="toast-notification">{toast}</div>}

      <div className="page-intro">
        <h2>Live Job Vacancies</h2>
        <p>
          Search real open positions powered by the live Remotive Jobs API and save them straight to your tracker.
        </p>
      </div>

      {/* Vacancy Search Form */}
      <section className="vacancy-search-section">
        <form onSubmit={handleSearch} className="vacancy-search-form">
          <input
            type="text"
            required
            placeholder="Role, skill, or keyword (e.g. React, Node, Frontend)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <input
            type="text"
            placeholder="Location filter (e.g. Remote, Worldwide, USA)..."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />

          <button type="submit" className="search-vacancies-btn" disabled={isFetching}>
            {isFetching ? 'Searching...' : 'Search Jobs'}
          </button>
        </form>
      </section>

      {/* Vacancy Results */}
      <section className="vacancies-results">
        {isFetching && (
          <div className="loading-state">
            <p>Fetching latest vacancies from external job board...</p>
          </div>
        )}

        {isError && (
          <div className="empty alert-error">
            <p>Unable to fetch vacancies. Please check your internet connection and try again.</p>
          </div>
        )}

        {!isFetching && !isError && jobs.length === 0 && (
          <p className="empty">
            Enter a keyword and click &quot;Search Jobs&quot; to view live opportunities.
          </p>
        )}

        <div className="vacancies-grid">
          {jobs.map((job) => {
            const isSaved = savedJobIds.has(job.id);
            return (
              <div className="vacancy-card" key={job.id}>
                <div className="vacancy-header">
                  <div>
                    <h3>{job.title}</h3>
                    <p className="company-text">{job.company}</p>
                  </div>
                  <span className="badge-category">{job.category || 'Tech'}</span>
                </div>

                <div className="vacancy-meta">
                  <p>📍 {job.location}</p>
                  <p>💼 {job.type}</p>
                  {job.salary && <p>💵 {job.salary}</p>}
                </div>

                <div className="vacancy-actions">
                  {job.url && (
                    <a
                      href={job.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="view-listing-link"
                    >
                      View Details ↗
                    </a>
                  )}

                  <button
                    className={`save-tracker-btn ${isSaved ? 'already-saved' : ''}`}
                    onClick={() => handleSaveToTracker(job)}
                    disabled={isSaved || isSaving}
                  >
                    {isSaved ? '✓ Saved to Tracker' : '+ Save to Tracker'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
