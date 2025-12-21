import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function SelectRole() {
  const [role, setRole] = useState("");
  const navigate = useNavigate();

  const submit = async () => {
  try {
    const idToken = localStorage.getItem("google_id_token");
    console.log("STEP 1 token:", idToken);
  console.log("STEP 2 role:", role);

  alert("Check console now"); // ⛔ force pause


    if (!idToken) {
      alert("Google token missing. Please login again.");
      return;
    }

    if (!role) {
      alert("Please select a role");
      return;
    }

    const res = await axios.post(
      "http://localhost:3000/api/auth/google",
      {
        idToken,
        role,
      }
    );

    localStorage.setItem("token", res.data.token);
    navigate("/admin");

  } catch (err) {
    console.error(err);
    alert("Signup failed. Please try again.");
  }
};


  return (
    <div>
      <h3>Select Role</h3>
      <select onChange={(e) => setRole(e.target.value)}>
        <option value="">Choose</option>
        <option value="Admin">Admin</option>
          <option value="Security Officer">Security Officer</option>
          <option value="Gate Operator">Gate Operator</option>
          <option value="Employee">Employee</option>
          <option value="Visitor">Visitor</option>
          <option value="Supervisor">Supervisor</option>
      </select>
      <button onClick={submit}>Continue</button>
    </div>
  );
}
