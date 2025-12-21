import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  return (
    <div>
      <h2>Login</h2>
      <GoogleLogin
        onSuccess={(credentialResponse) => {
          localStorage.setItem(
            "google_id_token",
            credentialResponse.credential
          );
          navigate("/select-role");
        }}

        onError={() => alert("Login failed")}
      />
    </div>
  );
}
