import React, { useState, useEffect } from 'react';
import './FollowupList.css';

const FollowupList = ({ onBack, collectorName }) => {
  const [revisitReminders, setRevisitReminders] = useState([]);
  const [pendingFollowups, setPendingFollowups] = useState([]);
  const [activeTab, setActiveTab] = useState('revisit');
  const [timers, setTimers] = useState({});

  useEffect(() => {
    loadFollowupData();
    const timerInterval = setInterval(updateTimers, 1000);
    return () => clearInterval(timerInterval);
  }, []);

  const loadFollowupData = () => {
    const reminders = JSON.parse(localStorage.getItem('reminders') || '[]');
    const followups = JSON.parse(localStorage.getItem('followups') || '[]');
    const donations = JSON.parse(localStorage.getItem('donations') || '[]');

    const activeReminders = reminders.map(r => ({...r, donation: donations.find(d => d.id === r.donationId)})).filter(r => r.donation);
    const activePending = followups.filter(f => f.status === 'Active').map(f => ({...f, donation: donations.find(d => d.id === f.donationId)})).filter(f => f.donation).sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate));

    setRevisitReminders(activeReminders);
    setPendingFollowups(activePending);
  };

  const updateTimers = () => {
    const newTimers = {};
    revisitReminders.forEach(reminder => {
      const elapsedMs = Date.now() - reminder.startTime;
      const durationMs = reminder.minutes * 60 * 1000;
      const remainingMs = Math.max(0, durationMs - elapsedMs);
      newTimers[reminder.id] = Math.ceil(remainingMs / 60000);
    });
    setTimers(newTimers);
  };

  const handleDismissReminder = (reminderId) => {
    const reminders = JSON.parse(localStorage.getItem('reminders') || '[]');
    const updated = reminders.filter(r => r.id !== reminderId);
    localStorage.setItem('reminders', JSON.stringify(updated));
    loadFollowupData();
  };

  const handleMarkPaid = (followupId) => {
    const followups = JSON.parse(localStorage.getItem('followups') || '[]');
    const updated = followups.map(f => f.id === followupId ? {...f, status: 'Completed', lastUpdatedBy: collectorName} : f);
    localStorage.setItem('followups', JSON.stringify(updated));
    loadFollowupData();
  };

  const getDonorDisplay = (donation) => {
    if (donation.category === 'house') return `${donation.area} - ${donation.building}${donation.wing ? ` Wing-${donation.wing}` : ''} #${donation.houseNumber}`;
    if (donation.category === 'shop') return `${donation.area} - ${donation.shopName} #${donation.shopNumber}`;
    return `${donation.donorName}`;
  };

  const getDaysOverdue = (followupDate) => {
    const due = new Date(followupDate);
    const now = new Date();
    return Math.floor((now - due) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="followup-container">
      <div className="followup-tabs">
        <button className={`tab ${activeTab === 'revisit' ? 'active' : ''}`} onClick={() => setActiveTab('revisit")}>⏰ पुनः भेट करें | Revisit ({revisitReminders.length})</button>
        <button className={`tab ${activeTab === 'pending' ? 'active' : ''}`} onClick={() => setActiveTab('pending')}>📋 प्रलंबित | Pending ({pendingFollowups.length})</button>
      </div>

      <div className="followup-content">
        {activeTab === 'revisit' && (
          <div className="revisit-section">
            {revisitReminders.length === 0 ? (
              <div className="empty-state"><p>कोई सक्रिय पुनः भेट अनुस्मारक नहीं | No active revisit reminders</p></div>
            ) : (
              revisitReminders.map(reminder => {
                const timeRemaining = timers[reminder.id] || 0;
                const isExpired = timeRemaining === 0;
                return (
                  <div key={reminder.id} className={`reminder-card ${isExpired ? 'expired' : ''}`}>
                    <div className="reminder-timer">
                      <span className="timer-badge">{isExpired ? '⏱️ EXPIRED' : `⏱️ ${timeRemaining} min`}</span>
                    </div>
                    <div className="reminder-details">
                      <p className="location">{getDonorDisplay(reminder.donation)}</p>
                      <p className="amount">₹{reminder.donation.amount.toLocaleString()} {reminder.donation.status}</p>
                    </div>
                    <div className="reminder-actions">
                      <button className="action-btn dismiss" onClick={() => handleDismissReminder(reminder.id)}>खारिज | Dismiss</button>
                      <button className="action-btn go">जाओ | Go</button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'pending' && (
          <div className="pending-section">
            {pendingFollowups.length === 0 ? (
              <div className="empty-state"><p>कोई प्रलंबित अनुवर्ती नहीं | No pending follow-ups</p></div>
            ) : (
              pendingFollowups.map((followup, idx) => {
                const daysOverdue = getDaysOverdue(followup.followUpDate);
                const statusColor = daysOverdue > 0 ? 'overdue' : daysOverdue === 0 ? 'due-today' : 'upcoming';
                return (
                  <div key={idx} className="pending-card">
                    <div className="pending-header">
                      <span className={`status-badge ${statusColor}`}>{daysOverdue > 0 ? `🔴 ${daysOverdue} दिन देरी से | days overdue` : daysOverdue === 0 ? '🟡 आज | Today' : '🟢 आने वाले | Upcoming'}</span>
                      <span className="date">📅 {new Date(followup.followUpDate).toLocaleDateString('en-IN')}</span>
                    </div>
                    <div className="pending-details">
                      <p className="donor-location">{getDonorDisplay(followup.donation)}</p>
                      <p className="amount-pending">₹{followup.donation.amountRemaining || followup.donation.amount} प्रलंबित | Pending</p>
                      <p className="visit-info">👤 सृष्टि: {followup.createdBy} | 📝 अंतिम अपडेट: {followup.lastUpdatedBy}</p>
                      {followup.donation.reference && <p className="reference">📌 {followup.donation.reference}</p>}
                    </div>
                    <div className="pending-actions">
                      <button className="action-btn paid" onClick={() => handleMarkPaid(followup.id)}>भरली | Mark Paid</button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FollowupList;