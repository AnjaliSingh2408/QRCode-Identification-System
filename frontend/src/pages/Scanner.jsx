import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Scanner = () => {
  const [status, setStatus] = useState('IDLE'); 
  const [serverData, setServerData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [timeLeft, setTimeLeft] = useState(120);
  const [previewUrl, setPreviewUrl] = useState(null); // NEW: preview Cloudinary or local
  const [uploading, setUploading] = useState(false);   // NEW: upload indicator

  useEffect(() => {
    let timer;
    if (status === 'IDLE' && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0) {
      setStatus('TIMEOUT');
    }
    return () => clearInterval(timer);
  }, [status, timeLeft]);

  // NEW: handle file -> upload to backend as form-data
  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    setStatus('SCANNING');
    setErrorMsg('');
    setServerData(null);
    setPreviewUrl(null);

    try {
      // Build form data
      const formData = new FormData();
      formData.append('qrImage', file);

      // Optionally include geolocation
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            formData.append('geoLat', position.coords.latitude);
            formData.append('geoLong', position.coords.longitude);

            await sendImageToServer(formData);
          },
          async () => {
            formData.append('geoLat', '');
            formData.append('geoLong', '');
            await sendImageToServer(formData);
          }
        );
      } else {
        formData.append('geoLat', '');
        formData.append('geoLong', '');
        await sendImageToServer(formData);
      }
    } catch (err) {
      setErrorMsg('Upload failed');
      setStatus('DENIED');
      setUploading(false);
    }
  };

  // NEW: actual upload call
  const sendImageToServer = async (formData) => {
    try {
      const res = await axios.post('http://localhost:3000/api/verify/qr-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // res.data contains { status, imageUrl, userData }
      setServerData(res.data.userData || null);
      setPreviewUrl(res.data.imageUrl || null); // NEW: show stored image link
      setStatus('GRANTED');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.response?.data?.reason || 'UNKNOWN ERROR');
      setStatus('DENIED');
    } finally {
      setUploading(false);
    }
  };

  const resetScanner = () => {
    setStatus('IDLE');
    setServerData(null);
    setErrorMsg('');
    setTimeLeft(120);
    setPreviewUrl(null);
    setUploading(false);
  };

  if (status === 'TIMEOUT') {
    return (
      <div style={{ textAlign: 'center', padding: '50px', backgroundColor: '#f0f0f0', border: '2px solid #333' }}>
        <h1 style={{ color: 'gray', fontSize: '24px' }}>SCANNER SLEEPING (2 MIN TIMEOUT)</h1>
        <p style={{ marginBottom: '20px' }}>System inactive for too long.</p>
        <button onClick={resetScanner} style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', cursor: 'pointer' }}>
          WAKE UP SCANNER
        </button>
      </div>
    );
  }

  const statusColor = status === 'GRANTED' ? 'green' : status === 'DENIED' ? 'red' : 'gray';

  return (
    <div style={{ padding: '20px', textAlign: 'center', maxWidth: '600px', margin: '50px auto', border: `2px solid ${statusColor}` }}>
      <h2 style={{ color: statusColor, marginBottom: '20px' }}>GATE SECURITY CHECKPOINT</h2>

      {status === 'IDLE' && (
        <p style={{ fontSize: '12px', color: 'gray' }}>Auto-Off In: {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</p>
      )}

      {/* NEW: Upload box */}
      {(status === 'IDLE' || status === 'SCANNING') && (
        <div style={{ margin: '20px auto' }}>
          <input type="file" accept="image/*" onChange={handleImageUpload} style={{ padding: '10px', border: '1px solid #333' }} />
          <p style={{ fontSize: '13px', marginTop: '8px' }}>{uploading ? 'Uploading & scanning...' : 'Upload QR code image (JPG/PNG)'}</p>
        </div>
      )}

      {/* Show Cloudinary preview if available */}
      {previewUrl && (
        <div style={{ marginTop: '10px' }}>
          <p style={{ fontSize: '12px', color: '#fff' }}>Stored Image:</p>
          <img src={previewUrl} alt="uploaded-qr" style={{ maxWidth: '200px', border: '1px solid #ccc' }} />
        </div>
      )}

      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: statusColor, color: 'white', borderRadius: '5px' }}>
        {status === 'IDLE' && <p>Awaiting QR Image...</p>}
        {status === 'SCANNING' && <p>Processing image...</p>}

        {status === 'GRANTED' && serverData && (
          <div>
            <h3 style={{ fontSize: '24px', margin: '0 0 10px 0' }}>✅ ACCESS GRANTED</h3>
            <div style={{ backgroundColor: 'white', color: '#333', padding: '15px', borderRadius: '5px', textAlign: 'left' }}>
              <p><strong>Name:</strong> {serverData.name}</p>
              <p><strong>Designation:</strong> {serverData.role}</p>
              <p><strong>Email:</strong> {serverData.email}</p>
            </div>
            <button onClick={resetScanner} style={{ padding: '8px 15px', marginTop: '10px', backgroundColor: '#0056b3', color: 'white', border: 'none', cursor: 'pointer' }}>
              SCAN NEXT
            </button>
          </div>
        )}

        {status === 'DENIED' && (
          <div>
            <h3 style={{ fontSize: '24px', margin: '0 0 10px 0' }}>❌ ACCESS DENIED</h3>
            <p style={{ backgroundColor: 'white', color: 'red', padding: '10px', borderRadius: '5px', fontWeight: 'bold' }}>Reason: {errorMsg}</p>
            <button onClick={resetScanner} style={{ padding: '8px 15px', marginTop: '10px', backgroundColor: '#8b0000', color: 'white', border: 'none', cursor: 'pointer' }}>
              RETRY
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Scanner;
