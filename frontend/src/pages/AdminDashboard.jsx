import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from "react-router-dom";


const AdminDashboard = () => {
  const [formData, setFormData] = useState({ name: '', role: '', email: '' });
  const [qrUrl, setQrUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const navigate = useNavigate();


  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGenerate = async (e) => {
  e.preventDefault();
  setLoading(true);
  setQrUrl(null);
  setMessage("");

  try {
    const token = localStorage.getItem("token");

    const res = await axios.post(
      "http://localhost:3000/api/identity/create",
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setQrUrl(res.data.qrUrl);
    const userName = res.data?.user?.name || "User";
    setMessage(`Success: Identity Secured for ${userName}`);

  } catch (err) {
    console.error(err);
    setMessage("Error: Could not generate pass. Check Backend Connection.");
  } finally {
    setLoading(false);
  }
};


  return (
    <div style={{ position: "relative", maxWidth: '600px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '5px', backgroundColor: '#f9f9f9' }}>

      <div style={{ textAlign: "center", color: '#007bff',marginBottom: "10px" }}>
        <button onClick={() => navigate("/login")}>
          Sign up with Google
        </button>
      </div>

      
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
          <option value="">Choose</option>
          <option value="Admin">Admin</option>
          <option value="Security Officer">Security Officer</option>
          <option value="Gate Operator">Gate Operator</option>
          <option value="Employee">Employee</option>
          <option value="Visitor">Visitor</option>
          <option value="Supervisor">Supervisor</option>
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
