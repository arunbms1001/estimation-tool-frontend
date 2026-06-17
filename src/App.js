import React, { useState } from 'react';
import './App.css';

function App() {
  const [page, setPage] = useState('home');
  const [requirements, setRequirements] = useState('');
  const [hourlyRate, setHourlyRate] = useState(50);
  const [currency, setCurrency] = useState('USD');
  const [estimation, setEstimation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [inputMode, setInputMode] = useState('text');

  const handleEstimate = async () => {
    if (!requirements.trim()) {
      setError('Please enter your project requirements');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await fetch('https://estimation-tool-backend-production.up.railway.app/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requirements: requirements,
          hourly_rate: parseFloat(hourlyRate),
          currency: currency
        })
      });
      const data = await response.json();
      if (data.status === 'success') {
        setEstimation(data.estimation);
        setPage('results');
      } else {
        setError('Something went wrong. Please try again.');
      }
    } catch (err) {
      setError('Cannot connect to server. Make sure backend is running.');
    }
    setLoading(false);
  };

  const handleFileUpload = async () => {
    if (!uploadedFile) {
      setError('Please select a file first');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', uploadedFile);
      const response = await fetch(
        `https://estimation-tool-backend-production.up.railway.app/estimate/upload?hourly_rate=${hourlyRate}&currency=${currency}`,
        { method: 'POST', body: formData }
      );
      const data = await response.json();
      if (data.status === 'success') {
        setEstimation(data.estimation);
        setPage('results');
      } else {
        setError('Something went wrong. Please try again.');
      }
    } catch (err) {
      setError('Cannot connect to server. Make sure backend is running.');
    }
    setLoading(false);
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([estimation], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'estimation.txt';
    a.click();
  };

  const handleDownloadPdf = async () => {
    try {
      const response = await fetch('https://estimation-tool-backend-production.up.railway.app/export/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          estimation: estimation,
          project_name: 'Project Estimation'
        })
      });
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'estimation.pdf';
      a.click();
    } catch (err) {
      alert('PDF export failed. Make sure backend is running.');
    }
  };

  const formatEstimation = (text) => {
    return text.split('\n').map((line, index) => {
      if (line.startsWith('## ')) {
        return (
          <h2 key={index} style={{
            color: '#2563eb',
            fontSize: '18px',
            fontWeight: 'bold',
            marginTop: '24px',
            marginBottom: '8px',
            borderBottom: '2px solid #e5e7eb',
            paddingBottom: '4px'
          }}>
            {line.replace('## ', '')}
          </h2>
        );
      } else if (line.startsWith('- ') || line.startsWith('* ')) {
        return (
          <li key={index} style={{
            marginLeft: '20px',
            marginBottom: '4px',
            color: '#374151'
          }}>
            {line.replace('- ', '').replace('* ', '')}
          </li>
        );
      } else if (line.trim() === '') {
        return <br key={index} />;
      } else {
        return (
          <p key={index} style={{
            marginBottom: '6px',
            color: '#374151',
            lineHeight: '1.6'
          }}>
            {line}
          </p>
        );
      }
    });
  };

  // ─── HOME PAGE ───────────────────────────────────────────
  if (page === 'home') {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 50%, #0ea5e9 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Inter, system-ui, sans-serif'
      }}>
        <div style={{ textAlign: 'center', color: 'white', padding: '40px' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>⚡</div>
          <h1 style={{
            fontSize: '48px',
            fontWeight: 'bold',
            marginBottom: '16px',
            textShadow: '0 2px 4px rgba(0,0,0,0.3)'
          }}>
            EstimateAI
          </h1>
          <p style={{
            fontSize: '20px',
            marginBottom: '8px',
            opacity: 0.9
          }}>
            AI-Powered Project Estimation Engine
          </p>
          <p style={{
            fontSize: '16px',
            opacity: 0.7,
            maxWidth: '500px',
            margin: '0 auto 48px'
          }}>
            Paste your requirements or upload a document.
            Get a full professional estimation in seconds.
          </p>
          <button
            onClick={() => setPage('input')}
            style={{
              background: 'white',
              color: '#2563eb',
              border: 'none',
              padding: '16px 48px',
              fontSize: '18px',
              fontWeight: 'bold',
              borderRadius: '50px',
              cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
            }}
          >
            Start Estimating Free →
          </button>

          <div style={{
            marginTop: '64px',
            display: 'flex',
            gap: '40px',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            {[
              { icon: '🎯', text: 'Accurate WBS' },
              { icon: '⏱️', text: 'Effort in Hours' },
              { icon: '👥', text: 'Team Sizing' },
              { icon: '⚠️', text: 'Risk Analysis' },
              { icon: '💰', text: 'Cost Range' },
              { icon: '📄', text: 'PDF Export' }
            ].map((item, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px' }}>{item.icon}</div>
                <div style={{ fontSize: '14px', opacity: 0.8, marginTop: '4px' }}>
                  {item.text}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ─── INPUT PAGE ───────────────────────────────────────────
  if (page === 'input') {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#f8fafc',
        fontFamily: 'Inter, system-ui, sans-serif',
        padding: '40px 20px'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <button
            onClick={() => setPage('home')}
            style={{
              background: 'none',
              border: 'none',
              color: '#6b7280',
              cursor: 'pointer',
              fontSize: '16px',
              marginBottom: '24px',
              padding: '0'
            }}
          >
            ← Back
          </button>

          <h1 style={{
            fontSize: '32px',
            fontWeight: 'bold',
            color: '#111827',
            marginBottom: '8px'
          }}>
            Describe Your Project
          </h1>
          <p style={{ color: '#6b7280', marginBottom: '32px' }}>
            Paste requirements or upload a document — we handle the rest.
          </p>

          {/* Tab Switch */}
          <div style={{
            display: 'flex',
            marginBottom: '24px',
            background: '#e5e7eb',
            borderRadius: '8px',
            padding: '4px',
            width: 'fit-content'
          }}>
            {['text', 'file'].map(mode => (
              <button
                key={mode}
                onClick={() => setInputMode(mode)}
                style={{
                  padding: '8px 24px',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '14px',
                  background: inputMode === mode ? 'white' : 'transparent',
                  color: inputMode === mode ? '#2563eb' : '#6b7280',
                  boxShadow: inputMode === mode ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                }}
              >
                {mode === 'text' ? '📝 Paste Text' : '📁 Upload File'}
              </button>
            ))}
          </div>

          {/* Text Input */}
          {inputMode === 'text' && (
            <>
            <div style={{
              display: 'flex',
              gap: '8px',
              flexWrap: 'wrap',
              marginBottom: '12px'
            }}>
              {[
                { label: '🌐 Web App', text: 'Build a web application with user authentication, dashboard, data management, reporting, and REST API integration. Should support 1000 concurrent users.' },
                { label: '📱 Mobile App', text: 'Build a mobile app for iOS and Android with user login, push notifications, offline support, payment integration, and real-time updates.' },
                { label: '🏢 Enterprise System', text: 'Build an enterprise system with role-based access, workflow management, audit logs, reporting dashboard, and integration with existing ERP system for 5000 users.' },
                { label: '🛒 E-commerce', text: 'Build an e-commerce platform with product catalog, shopping cart, payment gateway, order management, inventory tracking, and seller dashboard.' },
                { label: '📊 Data Analytics', text: 'Build a data analytics platform with data ingestion, ETL pipeline, interactive dashboards, report generation, and real-time monitoring.' }
              ].map((template, i) => (
                <button
                  key={i}
                  onClick={() => setRequirements(template.text)}
                  style={{
                    padding: '8px 16px',
                    background: '#eff6ff',
                    color: '#2563eb',
                    border: '1px solid #bfdbfe',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: '600'
                  }}
                >
                  {template.label}
                </button>
              ))}
            </div>
            <textarea
              value={requirements}
              onChange={e => setRequirements(e.target.value)}
              placeholder="Describe your project requirements here...

Example: Build a web application for HR management with employee onboarding, leave management, payroll integration, and reporting dashboard. The system should support 500 concurrent users and integrate with existing SAP system."
              style={{
                width: '100%',
                height: '280px',
                padding: '16px',
                fontSize: '15px',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                resize: 'vertical',
                outline: 'none',
                fontFamily: 'inherit',
                lineHeight: '1.6',
                boxSizing: 'border-box'
              }}
            />
          )}

          {/* File Upload */}
          {inputMode === 'file' && (
            <div
              style={{
                border: '2px dashed #d1d5db',
                borderRadius: '12px',
                padding: '48px',
                textAlign: 'center',
                background: uploadedFile ? '#f0fdf4' : 'white',
                cursor: 'pointer'
              }}
              onClick={() => document.getElementById('fileInput').click()}
            >
              <input
                id="fileInput"
                type="file"
                accept=".pdf,.docx,.txt"
                style={{ display: 'none' }}
                onChange={e => setUploadedFile(e.target.files[0])}
              />
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>
                {uploadedFile ? '✅' : '📄'}
              </div>
              <p style={{ color: '#374151', fontWeight: '600', marginBottom: '8px' }}>
                {uploadedFile ? uploadedFile.name : 'Click to upload PDF, DOCX, or TXT'}
              </p>
              <p style={{ color: '#9ca3af', fontSize: '14px' }}>
                {uploadedFile ? 'Click to change file' : 'Maximum file size: 10MB'}
              </p>
            </div>
          )}

          {/* Settings Row */}
          <div style={{
            display: 'flex',
            gap: '16px',
            marginTop: '24px',
            flexWrap: 'wrap'
          }}>
            <div style={{ flex: 1, minWidth: '200px' }}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '8px'
              }}>
                Hourly Rate ($)
              </label>
              <input
                type="number"
                value={hourlyRate}
                onChange={e => setHourlyRate(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '15px',
                  boxSizing: 'border-box',
                  outline: 'none'
                }}
              />
            </div>
            <div style={{ flex: 1, minWidth: '200px' }}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '8px'
              }}>
                Currency
              </label>
              <select
                value={currency}
                onChange={e => setCurrency(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '15px',
                  boxSizing: 'border-box',
                  outline: 'none'
                }}
              >
                <option value="USD">USD — US Dollar</option>
                <option value="INR">INR — Indian Rupee</option>
                <option value="EUR">EUR — Euro</option>
                <option value="GBP">GBP — British Pound</option>
                <option value="AUD">AUD — Australian Dollar</option>
              </select>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              marginTop: '16px',
              padding: '12px 16px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              color: '#dc2626',
              fontSize: '14px'
            }}>
              ⚠️ {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            onClick={inputMode === 'text' ? handleEstimate : handleFileUpload}
            disabled={loading}
            style={{
              width: '100%',
              marginTop: '24px',
              padding: '16px',
              background: loading ? '#93c5fd' : '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? '⏳ Generating Estimation...' : '⚡ Generate Estimation'}
          </button>
        </div>
      </div>
    );
  }

  // ─── RESULTS PAGE ─────────────────────────────────────────
  if (page === 'results') {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#f8fafc',
        fontFamily: 'Inter, system-ui, sans-serif',
        padding: '40px 20px'
      }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>

          {/* Header Row */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '32px',
            flexWrap: 'wrap',
            gap: '16px'
          }}>
            <div>
              <h1 style={{
                fontSize: '32px',
                fontWeight: 'bold',
                color: '#111827',
                marginBottom: '4px'
              }}>
                ✅ Estimation Complete
              </h1>
              <p style={{ color: '#6b7280' }}>
                Your project estimation is ready
              </p>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  setPage('input');
                  setEstimation('');
                  setError('');
                }}
                style={{
                  padding: '10px 24px',
                  background: 'white',
                  color: '#374151',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '14px'
                }}
              >
                🔄 New Estimate
              </button>

              <button
                onClick={handleDownloadTxt}
                style={{
                  padding: '10px 24px',
                  background: '#059669',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '14px'
                }}
              >
                ⬇️ TXT
              </button>

              <button
                onClick={handleDownloadPdf}
                style={{
                  padding: '10px 24px',
                  background: '#dc2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '14px'
                }}
              >
                📄 PDF
              </button>
            </div>
          </div>

          {/* Estimation Content */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '40px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            border: '1px solid #e5e7eb'
          }}>
            {formatEstimation(estimation)}
          </div>

          {/* Upgrade Banner */}
          <div style={{
            marginTop: '24px',
            padding: '16px 24px',
            background: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
            borderRadius: '12px',
            textAlign: 'center',
            color: 'white',
            fontSize: '14px'
          }}>
💡 Like EstimateAI? <a href="https://arunbms.gumroad.com/l/estimateai" target="_blank" rel="noreferrer" style={{color:'white', fontWeight:'bold'}}>Get lifetime access for ₹2,736 →</a>          </div>

        </div>
      </div>
    );
  }
}

export default App;