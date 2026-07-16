import React, { useState, useEffect } from 'react';
import './NewCollectionEntry.css';

const NewCollectionEntry = ({ collectorName, onBack }) => {
  const [formData, setFormData] = useState({
    category: '',
    mobileNumber: '',
    donorName: '',
    area: '',
    building: '',
    wing: '',
    shopNumber: '',
    shopName: '',
    houseNumber: '',
    amount: '',
    paymentMode: 'Cash',
    status: 'Paid',
    amountPaid: '',
    amountRemaining: '',
    followUpDate: '',
    doorClosed: false,
    revisitMinutes: '',
    reference: ''
  });

  const [searchResults, setSearchResults] = useState(null);
  const [categories] = useState([
    { id: 'house', label: 'House | घर', icon: '🏠' },
    { id: 'shop', label: 'Shop | दुकान', icon: '🏪' },
    { id: 'sabhasad', label: 'Sabhasad Vargani | सभासद वर्गणी', icon: '👤' },
    { id: 'hotel', label: 'Hotel | होटेल', icon: '🏨' },
    { id: 'bar', label: 'Bar | बार', icon: '🍷' },
    { id: 'politician', label: 'Politicians | राजकारणी', icon: '👨‍💼' }
  ]);

  const [areas, setAreas] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [shops, setShops] = useState([]);
  const [wings, setWings] = useState([]);
  const [buildingHasWing, setBuildingHasWing] = useState({});
  const [donationHistory, setDonationHistory] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const savedAreas = JSON.parse(localStorage.getItem('areas') || '[]');
    const savedBuildings = JSON.parse(localStorage.getItem('buildings') || '[]');
    const savedShops = JSON.parse(localStorage.getItem('shops') || '[]');
    const savedWings = JSON.parse(localStorage.getItem('wings') || '[]');
    const savedBuildingWings = JSON.parse(localStorage.getItem('buildingHasWing') || '{}');

    setAreas(savedAreas);
    setBuildings(savedBuildings);
    setShops(savedShops);
    setWings(savedWings);
    setBuildingHasWing(savedBuildingWings);
  }, []);

  const handleCategorySelect = (categoryId) => {
    setFormData({ ...formData, category: categoryId });
    setErrors({});
  };

  const handleSearchByMobile = () => {
    if (!formData.mobileNumber) {
      setErrors({ mobileNumber: 'Please enter mobile number' });
      return;
    }

    const donations = JSON.parse(localStorage.getItem('donations') || '[]');
    const history = donations.filter(d => d.mobileNumber === formData.mobileNumber);

    if (history.length > 0) {
      const latestDonor = history[history.length - 1];
      setFormData(prev => ({
        ...prev,
        donorName: latestDonor.donorName,
        mobileNumber: latestDonor.mobileNumber,
        area: latestDonor.area,
        building: latestDonor.building,
        wing: latestDonor.wing,
        shopNumber: latestDonor.shopNumber,
        shopName: latestDonor.shopName,
        houseNumber: latestDonor.houseNumber,
        category: latestDonor.category,
        reference: ''
      }));
      setDonationHistory(history);
      setSearchResults({ found: true, count: history.length });
    } else {
      setSearchResults({ found: false });
    }
  };

  const handleFieldChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (field === 'area' && value && !areas.includes(value)) {
      const updatedAreas = [...areas, value];
      setAreas(updatedAreas);
      localStorage.setItem('areas', JSON.stringify(updatedAreas));
    }
    if (field === 'building' && value && !buildings.includes(value)) {
      const updatedBuildings = [...buildings, value];
      setBuildings(updatedBuildings);
      localStorage.setItem('buildings', JSON.stringify(updatedBuildings));
    }
    if (field === 'shopName' && value && !shops.includes(value)) {
      const updatedShops = [...shops, value];
      setShops(updatedShops);
      localStorage.setItem('shops', JSON.stringify(updatedShops));
    }
    if (field === 'wing' && value && !wings.includes(value)) {
      const updatedWings = [...wings, value];
      setWings(updatedWings);
      localStorage.setItem('wings', JSON.stringify(updatedWings));
    }
  };

  const handleBuildingWingQuestion = (building, hasWing) => {
    const updated = { ...buildingHasWing, [building]: hasWing };
    setBuildingHasWing(updated);
    localStorage.setItem('buildingHasWing', JSON.stringify(updated));
    if (!hasWing) {
      setFormData(prev => ({ ...prev, wing: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.category) newErrors.category = 'Please select category';
    if (!formData.mobileNumber) newErrors.mobileNumber = 'Mobile number required';
    if (!formData.donorName) newErrors.donorName = 'Donor name required';
    if (!formData.area && formData.category !== 'politician' && formData.category !== 'sabhasad' && formData.category !== 'hotel' && formData.category !== 'bar') newErrors.area = 'Area required';
    if (!formData.amount) newErrors.amount = 'Amount required';
    if (formData.status !== 'Paid' && !formData.followUpDate) newErrors.followUpDate = 'Follow-up date required';
    if (formData.category === 'house') {
      if (!formData.building) newErrors.building = 'Building name required';
      if (!formData.houseNumber) newErrors.houseNumber = 'House number required';
    }
    if (formData.category === 'shop') {
      if (!formData.shopNumber) newErrors.shopNumber = 'Shop number required';
      if (!formData.shopName) newErrors.shopName = 'Shop name required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveDonation = () => {
    if (!validateForm()) return;

    const newDonation = {
      id: Date.now(),
      date: new Date().toISOString(),
      category: formData.category,
      mobileNumber: formData.mobileNumber,
      donorName: formData.donorName,
      area: formData.area,
      building: formData.building,
      wing: formData.wing,
      shopNumber: formData.shopNumber,
      shopName: formData.shopName,
      houseNumber: formData.houseNumber,
      amount: parseInt(formData.amount),
      paymentMode: formData.paymentMode,
      status: formData.status,
      amountPaid: formData.status === 'Paid' ? parseInt(formData.amount) : parseInt(formData.amountPaid || 0),
      amountRemaining: formData.status === 'Partial' ? parseInt(formData.amountRemaining) : 0,
      followUpDate: formData.followUpDate,
      doorClosed: formData.doorClosed,
      revisitMinutes: formData.revisitMinutes,
      reference: formData.reference,
      collectorName: collectorName,
      year: new Date().getFullYear()
    };

    const donations = JSON.parse(localStorage.getItem('donations') || '[]');
    donations.push(newDonation);
    localStorage.setItem('donations', JSON.stringify(donations));

    if (formData.status !== 'Paid') {
      const followUps = JSON.parse(localStorage.getItem('followups') || '[]');
      followUps.push({
        id: newDonation.id,
        donationId: newDonation.id,
        type: formData.status,
        followUpDate: formData.followUpDate,
        createdBy: collectorName,
        lastUpdatedBy: collectorName,
        status: 'Active'
      });
      localStorage.setItem('followups', JSON.stringify(followUps));
    }

    if (formData.revisitMinutes) {
      const reminders = JSON.parse(localStorage.getItem('reminders') || '[]');
      reminders.push({
        id: newDonation.id,
        donationId: newDonation.id,
        minutes: parseInt(formData.revisitMinutes),
        startTime: Date.now(),
        location: formData.donorName,
        createdBy: collectorName
      });
      localStorage.setItem('reminders', JSON.stringify(reminders));
    }

    setShowSuccess(true);
    setTimeout(() => {
      setFormData({
        category: '',
        mobileNumber: '',
        donorName: '',
        area: '',
        building: '',
        wing: '',
        shopNumber: '',
        shopName: '',
        houseNumber: '',
        amount: '',
        paymentMode: 'Cash',
        status: 'Paid',
        amountPaid: '',
        amountRemaining: '',
        followUpDate: '',
        doorClosed: false,
        revisitMinutes: '',
        reference: ''
      });
      setShowSuccess(false);
      setDonationHistory(null);
      setSearchResults(null);
    }, 2000);
  };

  const renderCategoryForm = () => {
    if (!formData.category) return null;

    if (formData.category === 'house') {
      return (
        <div className="category-form">
          <div className="form-row">
            <div className="form-group half">
              <label className="label-bilingual"><span className="english">Area</span><span className="marathi">क्षेत्र</span></label>
              <input type="text" list="areasList" value={formData.area} onChange={(e) => handleFieldChange('area', e.target.value)} placeholder="Select or type area" className={`form-control ${errors.area ? 'error' : ''}`} />
              <datalist id="areasList">{areas.map(a => <option key={a} value={a} />)}</datalist>
              {errors.area && <span className="error-text">{errors.area}</span>}
            </div>
            <div className="form-group half">
              <label className="label-bilingual"><span className="english">Building Name</span><span className="marathi">इमारत का नाम</span></label>
              <input type="text" list="buildingsList" value={formData.building} onChange={(e) => handleFieldChange('building', e.target.value)} placeholder="Select or type building" className={`form-control ${errors.building ? 'error' : ''}`} />
              <datalist id="buildingsList">{buildings.map(b => <option key={b} value={b} />)}</datalist>
              {errors.building && <span className="error-text">{errors.building}</span>}
            </div>
          </div>
          {formData.building && !buildingHasWing.hasOwnProperty(formData.building) && (
            <div className="form-group"><label className="label-bilingual"><span className="english">Does this building have wings?</span><span className="marathi">या इमारती मध्ये पंख आहेत का?</span></label><div className="button-group"><button className="option-btn" onClick={() => handleBuildingWingQuestion(formData.building, true)}>हां | Yes</button><button className="option-btn" onClick={() => handleBuildingWingQuestion(formData.building, false)}>नहीं | No</button></div></div>
          )}
          {buildingHasWing[formData.building] && (
            <div className="form-row"><div className="form-group half"><label className="label-bilingual"><span className="english">Wing</span><span className="marathi">विंग</span></label><input type="text" list="wingsList" value={formData.wing} onChange={(e) => handleFieldChange('wing', e.target.value)} placeholder="Select or type wing" className="form-control" /><datalist id="wingsList">{wings.map(w => <option key={w} value={w} />)}</datalist></div><div className="form-group half"><label className="label-bilingual"><span className="english">House Number</span><span className="marathi">घर संख्या</span></label><input type="text" value={formData.houseNumber} onChange={(e) => handleFieldChange('houseNumber', e.target.value)} placeholder="Enter house number" className={`form-control ${errors.houseNumber ? 'error' : ''}`} />{errors.houseNumber && <span className="error-text">{errors.houseNumber}</span>}</div></div>
          )}
          {!buildingHasWing[formData.building] && formData.building && (
            <div className="form-group"><label className="label-bilingual"><span className="english">House Number</span><span className="marathi">घर संख्या</span></label><input type="text" value={formData.houseNumber} onChange={(e) => handleFieldChange('houseNumber', e.target.value)} placeholder="Enter house number" className={`form-control ${errors.houseNumber ? 'error' : ''}`} />{errors.houseNumber && <span className="error-text">{errors.houseNumber}</span>}</div>
          )}
        </div>
      );
    }

    if (formData.category === 'shop') {
      return (
        <div className="category-form">
          <div className="form-row">
            <div className="form-group half">
              <label className="label-bilingual"><span className="english">Area</span><span className="marathi">क्षेत्र</span></label>
              <input type="text" list="areasList" value={formData.area} onChange={(e) => handleFieldChange('area', e.target.value)} placeholder="Select or type area" className={`form-control ${errors.area ? 'error' : ''}`} />
              <datalist id="areasList">{areas.map(a => <option key={a} value={a} />)}</datalist>
              {errors.area && <span className="error-text">{errors.area}</span>}
            </div>
            <div className="form-group half">
              <label className="label-bilingual"><span className="english">Shop Number</span><span className="marathi">दुकान संख्या</span></label>
              <input type="text" value={formData.shopNumber} onChange={(e) => handleFieldChange('shopNumber', e.target.value)} placeholder="Enter shop number" className={`form-control ${errors.shopNumber ? 'error' : ''}`} />
              {errors.shopNumber && <span className="error-text">{errors.shopNumber}</span>}
            </div>
          </div>
          <div className="form-group">
            <label className="label-bilingual"><span className="english">Shop Name</span><span className="marathi">दुकान का नाम</span></label>
            <input type="text" list="shopsList" value={formData.shopName} onChange={(e) => handleFieldChange('shopName', e.target.value)} placeholder="Select or type shop name" className={`form-control ${errors.shopName ? 'error' : ''}`} />
            <datalist id="shopsList">{shops.map(s => <option key={s} value={s} />)}</datalist>
            {errors.shopName && <span className="error-text">{errors.shopName}</span>}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="new-collection-container">
      {showSuccess && <div className="success-message">✓ दान सफलतापूर्वक सहेजा गया | Donation Saved Successfully!<br /><span className="hindi-text">Ganpati Bappa Morya! 🙏</span></div>}
      <div className="collection-form">
        <div className="form-section search-section">
          <h3 className="section-title">खोज (वैकल्पिक) | Search (Optional)</h3>
          <div className="form-row"><div className="form-group two-third"><label className="label-bilingual"><span className="english">Mobile Number</span><span className="marathi">मोबाइल नंबर</span></label><input type="tel" value={formData.mobileNumber} onChange={(e) => handleFieldChange('mobileNumber', e.target.value)} placeholder="Enter mobile number" className={`form-control ${errors.mobileNumber ? 'error' : ''}`} />{errors.mobileNumber && <span className="error-text">{errors.mobileNumber}</span>}</div><div className="form-group one-third"><button onClick={handleSearchByMobile} className="search-button">खोज | Search</button></div></div>
          {searchResults && <div className={`search-result ${searchResults.found ? 'found' : 'not-found'}`}>{searchResults.found ? `✓ पूर्व दाता खोजा गया | Previous donor found - ${searchResults.count} entries` : '✗ नया दाता | New Donor'}</div>}
        </div>

        <div className="form-section">
          <h3 className="section-title">श्रेणी चुनें | Select Category</h3>
          <div className="category-buttons">{categories.map(cat => <button key={cat.id} className={`category-btn ${formData.category === cat.id ? 'active' : ''}`} onClick={() => handleCategorySelect(cat.id)}><div className="cat-icon">{cat.icon}</div><div className="cat-label">{cat.label}</div></button>)}</div>
        </div>

        {formData.category && renderCategoryForm()}

        {formData.category && (
          <>
            <div className="form-section">
              <h3 className="section-title">दाता विवरण | Donor Details</h3>
              <div className="form-row"><div className="form-group half"><label className="label-bilingual"><span className="english">Donor Name</span><span className="marathi">दाता का नाम</span></label><input type="text" value={formData.donorName} onChange={(e) => handleFieldChange('donorName', e.target.value)} placeholder="Enter donor name" className={`form-control ${errors.donorName ? 'error' : ''}`} />{errors.donorName && <span className="error-text">{errors.donorName}</span>}</div><div className="form-group half"><label className="label-bilingual"><span className="english">Mobile Number</span><span className="marathi">मोबाइल नंबर</span></label><input type="tel" value={formData.mobileNumber} onChange={(e) => handleFieldChange('mobileNumber', e.target.value)} placeholder="Enter mobile number" className={`form-control ${errors.mobileNumber ? 'error' : ''}`} />{errors.mobileNumber && <span className="error-text">{errors.mobileNumber}</span>}</div></div>
              <div className="form-group"><label className="label-bilingual"><span className="english">Reference (Optional)</span><span className="marathi">संदर्भ (वैकल्पिक)</span></label><input type="text" value={formData.reference} onChange={(e) => handleFieldChange('reference', e.target.value)} placeholder="Enter reference notes if any" className="form-control" /></div>
            </div>

            {donationHistory && donationHistory.length > 0 && (
              <div className="form-section donation-history">
                <h3 className="section-title">दान का इतिहास | Donation History (Last 3 Years)</h3>
                {donationHistory.slice(-3).reverse().map((donation, idx) => <div key={idx} className="history-item"><span className="year">{donation.year}:</span><span className="amount">₹{donation.amount.toLocaleString()}</span>{donation.reference && <span className="reference">Ref: {donation.reference}</span>}</div>)}
              </div>
            )}

            <div className="form-section">
              <h3 className="section-title">दान विवरण | Donation Details</h3>
              <div className="form-row"><div className="form-group half"><label className="label-bilingual"><span className="english">Amount</span><span className="marathi">रक्कम</span></label><input type="number" value={formData.amount} onChange={(e) => handleFieldChange('amount', e.target.value)} placeholder="Enter amount" className={`form-control ${errors.amount ? 'error' : ''}`} />{errors.amount && <span className="error-text">{errors.amount}</span>}</div><div className="form-group half"><label className="label-bilingual"><span className="english">Payment Mode</span><span className="marathi">भुगतान विधि</span></label><select value={formData.paymentMode} onChange={(e) => handleFieldChange('paymentMode', e.target.value)} className="form-control"><option value="Cash">रोख | Cash</option><option value="UPI">यूपीआई | UPI</option></select></div></div>
              <div className="form-group"><label className="label-bilingual"><span className="english">Status</span><span className="marathi">स्थिति</span></label><div className="status-buttons"><button className={`status-btn ${formData.status === 'Paid' ? 'active' : ''}`} onClick={() => setFormData({...formData, status: 'Paid'})}>भरली | Paid</button><button className={`status-btn ${formData.status === 'Partial' ? 'active' : ''}`} onClick={() => setFormData({...formData, status: 'Partial'})}>अंशतः | Partial</button><button className={`status-btn ${formData.status === 'Pending' ? 'active' : ''}`} onClick={() => setFormData({...formData, status: 'Pending'})}>प्रलंबित | Pending</button></div></div>
              {formData.status === 'Partial' && (<div className="form-row"><div className="form-group half"><label className="label-bilingual"><span className="english">Amount Paid Now</span><span className="marathi">अभी दी गई रक्कम</span></label><input type="number" value={formData.amountPaid} onChange={(e) => {handleFieldChange('amountPaid', e.target.value); const rem = parseInt(formData.amount) - parseInt(e.target.value); setFormData(p => ({...p, amountRemaining: rem.toString()}));}} placeholder="Enter amount paid" className="form-control" /></div><div className="form-group half"><label className="label-bilingual"><span className="english">Amount Remaining</span><span className="marathi">बाकी रक्कम</span></label><input type="number" value={formData.amountRemaining} disabled className="form-control disabled" /></div></div>)}
              {(formData.status === 'Pending' || formData.status === 'Partial') && (<div className="form-group"><label className="label-bilingual"><span className="english">Follow-up Date</span><span className="marathi">अनुवर्ती तारीख</span></label><input type="date" value={formData.followUpDate} onChange={(e) => handleFieldChange('followUpDate', e.target.value)} className={`form-control ${errors.followUpDate ? 'error' : ''}`} />{errors.followUpDate && <span className="error-text">{errors.followUpDate}</span>}</div>)}
            </div>

            <div className="form-section">
              <h3 className="section-title">अतिरिक्त विकल्प | Additional Options</h3>
              <div className="checkbox-group"><label className="checkbox-label"><input type="checkbox" checked={formData.doorClosed} onChange={(e) => handleFieldChange('doorClosed', e.target.checked)} /><span className="label-text">🚪 दरवाजा बंद | Door was Closed</span></label></div>
              <div className="form-group"><label className="label-bilingual"><span className="english">Revisit Later?</span><span className="marathi">बाद में फिर से जाएं?</span></label><select value={formData.revisitMinutes} onChange={(e) => handleFieldChange('revisitMinutes', e.target.value)} className="form-control"><option value="">नहीं | No</option><option value="15">15 मिनट | Minutes</option><option value="30">30 मिनट | Minutes</option><option value="45">45 मिनट | Minutes</option><option value="60">60 मिनट | Minutes</option></select></div>
            </div>

            <div className="form-section button-section">
              <button onClick={handleSaveDonation} className="save-button">दान बचाई | Save Donation</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default NewCollectionEntry;