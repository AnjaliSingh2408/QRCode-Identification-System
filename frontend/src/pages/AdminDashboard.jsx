import React, { useState } from 'react';
import axios from 'axios';

const AdminDashboard = () => {
  const [formData, setFormData] = useState({ name: '', role: '', email: '' });
  const [qrUrl, setQrUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setQrUrl(null);
    setMessage('');

    try {
      const res = await axios.post('http://localhost:3000/api/identity/create', formData);

      setQrUrl(res.data.qrUrl);  
      setMessage(`Success: Identity Secured for ${res.data.user.name}`);

    } catch (err) {
      setMessage("Error: Could not generate pass. Check Backend Connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '5px', backgroundColor: '#f9f9f9' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px', color: '#007bff' }}>HQ Identity Generator</h2>

      <form onSubmit={handleGenerate}>
        
        <input 
          type="text"
          name="name"
          onChange={handleChange}
          required
          placeholder="Ex: Tommy Oliver"
          className="w-full mt-1 bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-cyan-400"
        />

        <input 
          type="email"
          name="email"
          onChange={handleChange}
          required
          placeholder="ranger@hq.com"
          className="w-full mt-1 bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-cyan-400"
        />

        <select 
          name="role"
          onChange={handleChange}
          required
          className="w-full mt-1 bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-cyan-400"
        >
          <option value="">Select Clearance Level</option>
          <option value="Red Ranger">🔴 Red Ranger</option>
          <option value="Blue Ranger">🔵 Blue Ranger</option>
          <option value="Black Ranger">⚫ Black Ranger</option>
          <option value="Pink Ranger">🩷 Pink Ranger</option>
          <option value="Yellow Ranger">🟡 Yellow Ranger</option>
          <option value="Green Ranger">🟢 Green Ranger</option>
          <option value="Security Chief">🛡️ Security Chief</option>
          <option value="Medical Staff">⚕️ Medical Staff</option>
        </select>

        <button type="submit" disabled={loading} className="w-full bg-red-600 text-white py-3 mt-4 rounded-lg">
          {loading ? "Generating..." : "Generate Secure Pass"}
        </button>
      </form>

      {message && <p style={{ color: message.includes('Error') ? 'red' : 'green', marginTop: '15px' }}>{message}</p>}

      {qrUrl && (
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <h3>Scan This Pass:</h3>
          <div style={{ padding: '10px', border: '1px solid #333', display: 'inline-block', backgroundColor: 'white' }}>
            <img src={qrUrl} alt="QR Code" style={{ width: '180px' }} />
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
