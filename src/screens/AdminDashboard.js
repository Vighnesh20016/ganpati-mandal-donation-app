import React, { useState, useEffect } from 'react';
import NewCollectionEntry from './NewCollectionEntry';
import FollowupList from './FollowupList';
import './AdminDashboard.css';

const AdminDashboard = ({ collectorName, onLogout }) => {
  const [donations, setDonations] = useState([]);
  const [todayTotal, setTodayTotal] = useState(0);
  const [overallTotal, setOverallTotal] = useState(0);
  const [categoryBreakdown, setCategoryBreakdown] = useState({});
  const [activeTab, setActiveTab] = useState('dashboard');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 5000); // Refresh every 5 seconds for real-time
    return () => clearInterval(interval);
  }, [refreshKey]);

  const loadDashboardData = () => {
    const savedDonations = localStorage.getItem('donations');
    if (savedDonations) {
      const allDonations = JSON.parse(savedDonations);
      setDonations(allDonations);
      calculateTotals(allDonations);
    }
  };

  const calculateTotals = (donations) => {
    const today = new Date().toDateString();
    let todayAmount = 0;
    let overallAmount = 0;
    const categoryMap = {};

    donations.forEach(donation => {
      const donationDate = new Date(donation.date).toDateString();
      if (donationDate === today) {
        todayAmount += donation.amount;
      }
      overallAmount += donation.amount;
      
      if (!categoryMap[donation.category]) {
        categoryMap[donation.category] = { cash: 0, upi: 0, total: 0 };
      }
      if (donation.paymentMode === 'Cash') {
        categoryMap[donation.category].cash += donation.amount;
      } else {
        categoryMap[donation.category].upi += donation.amount;
      }
      categoryMap[donation.category].total += donation.amount;
    });

    setTodayTotal(todayAmount);
    setOverallTotal(overallAmount);
    setCategoryBreakdown(categoryMap);
  };

  const getCategoryLabel = (cat) => {
    const labels = {
      house: '🏠 House | घर',
      shop: '🏪 Shop | दुकान',
      sabhasad: '👤 Sabhasad Vargani | सभासद वर्गणी',
      hotel: '🏨 Hotel | होटेल',
      bar: '🍷 Bar | बार',
      politician: '👨‍💼 Politicians | राजकारणी'
    };
    return labels[cat] || cat;
  };

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1>Ganpati Bappa Morya</h1>
        <div className="user-info">
          <span>👤 {collectorName}</span>
          <button className="logout-btn" onClick={onLogout}>बाहेर पडा | Logout</button>
        </div>
      </div>

      <div className="navigation-tabs">
        <button
          className={`tab ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          🏠 Dashboard
        </button>
        <button
          className={`tab ${activeTab === 'collections' ? 'active' : ''}`}
          onClick={() => setActiveTab('collections')}
        >
          ➕ नवीन संग्रह | New Entry
        </button>
        <button
          className={`tab ${activeTab === 'followup' ? 'active' : ''}`}
          onClick={() => setActiveTab('followup')}
        >
          📋 Follow-up
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'dashboard' && (
          <div className="dashboard-content">
            <h2 className="section-title">आजचे संग्रह | Today's Collection</h2>
            <div className="summary-card today">
              <h3 className="total-amount">₹{todayTotal.toLocaleString()}</h3>
              <p>एकूण संग्रह | Total Collected</p>
            </div>

            {Object.keys(categoryBreakdown).length > 0 && todayTotal > 0 && (
              <div className="breakdown-today">
                <h4>श्रेणी अनुसार | By Category</h4>
                <div className="breakdown-grid">
                  {Object.entries(categoryBreakdown).map(([cat, data]) => 
                    todayTotal > 0 && data.total > 0 && (
                      <div key={cat} className="breakdown-item">
                        <p className="category">{getCategoryLabel(cat)}</p>
                        <p className="amount">₹{data.total.toLocaleString()}</p>
                        {data.cash > 0 && <p className="payment-mode">💵 ₹{data.cash.toLocaleString()}</p>}
                        {data.upi > 0 && <p className="payment-mode">📱 ₹{data.upi.toLocaleString()}</p>}
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            <h2 className="section-title" style={{ marginTop: '30px' }}>एकूण संग्रह | Overall Collection (All Time)</h2>
            <div className="summary-card overall">
              <h3 className="total-amount">₹{overallTotal.toLocaleString()}</h3>
              <p>सर्व काळ | All Time Total</p>
            </div>

            {Object.keys(categoryBreakdown).length > 0 && overallTotal > 0 && (
              <div className="breakdown-overall">
                <h4>श्रेणी अनुसार | By Category</h4>
                <div className="breakdown-grid">
                  {Object.entries(categoryBreakdown).map(([cat, data]) => 
                    data.total > 0 && (
                      <div key={cat} className="breakdown-item">
                        <p className="category">{getCategoryLabel(cat)}</p>
                        <p className="amount">₹{data.total.toLocaleString()}</p>
                        {data.cash > 0 && <p className="payment-mode">💵 ₹{data.cash.toLocaleString()}</p>}
                        {data.upi > 0 && <p className="payment-mode">📱 ₹{data.upi.toLocaleString()}</p>}
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'collections' && (
          <NewCollectionEntry 
            collectorName={collectorName}
            onBack={() => setActiveTab('dashboard')}
          />
        )}

        {activeTab === 'followup' && (
          <FollowupList 
            onBack={() => setActiveTab('dashboard')}
            collectorName={collectorName}
          />
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;