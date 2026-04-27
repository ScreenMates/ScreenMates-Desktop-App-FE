import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../services/ToastContext';
import './SafetyPanel.css';

const categoryLabel = {
  spam: 'Spam',
  harassment: 'Harassment',
  inappropriate: 'Inappropriate',
  fake: 'Fake profile',
  other: 'Other',
};

const SafetyPanel = () => {
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const [blocksRes, reportsRes] = await Promise.all([
        api.get('/profile/blocks'),
        api.get('/profile/reports'),
      ]);
      setBlockedUsers(blocksRes || []);
      setReports(reportsRes || []);
    } catch (error) {
      console.error('Safety panel load failed', error);
      toast?.error(error.message || 'Could not load trust and safety data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUnblock = async (userId) => {
    try {
      await api.delete(`/profile/blocks/${userId}`);
      setBlockedUsers((prev) => prev.filter((entry) => entry.blocked_id !== userId));
      toast?.success('User unblocked.');
    } catch (error) {
      console.error('Unblock failed', error);
      toast?.error(error.message || 'Could not unblock user.');
    }
  };

  if (loading) {
    return <div className="panel-loading">Loading Trust & Safety...</div>;
  }

  return (
    <div className="safety-container fade-in">
      <div className="safety-header">
        <h2>Trust & Safety</h2>
        <button type="button" className="safety-refresh" onClick={loadData}>Refresh</button>
      </div>

      <section className="safety-section">
        <h3>Blocked Users</h3>
        {!blockedUsers.length ? (
          <p className="safety-empty">No blocked users.</p>
        ) : (
          <div className="safety-list">
            {blockedUsers.map((entry) => (
              <div key={entry.id} className="safety-item">
                <div className="safety-item-main">
                  <strong>{entry.Blocked?.name || 'Unknown user'}</strong>
                  <span className="safety-meta">{entry.reason || 'No reason added'}</span>
                </div>
                <button
                  type="button"
                  className="safety-btn"
                  onClick={() => handleUnblock(entry.blocked_id)}
                >
                  Unblock
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="safety-section">
        <h3>My Reports</h3>
        {!reports.length ? (
          <p className="safety-empty">No reports submitted yet.</p>
        ) : (
          <div className="safety-list">
            {reports.map((report) => (
              <div key={report.id} className="safety-item report-item">
                <div className="safety-item-main">
                  <strong>{report.Reported?.name || 'Unknown user'}</strong>
                  <span className="safety-meta">
                    {categoryLabel[report.category] || 'Other'} | {report.status} | {new Date(report.createdAt).toLocaleString()}
                  </span>
                  {report.details ? <p className="safety-details">{report.details}</p> : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default SafetyPanel;
