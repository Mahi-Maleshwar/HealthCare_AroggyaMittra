import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";

const SetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [disId, setDisId] = useState("");

  useEffect(() => {
    if (!token) {
      alert("Invalid verification link");
      navigate("/auth/login");
    }
  }, [token, navigate]);

  const validatePassword = (pwd) => {
    // At least 8 characters and at least one special character
    return pwd.length >= 8 && /[!@#$%^&*(),.?":{}|<>]/.test(pwd);
  };

  const handleSubmit = async () => {
    if (!password || !confirmPassword) {
      alert("Please fill all fields");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    if (!validatePassword(password)) {
      alert("Password must be at least 8 characters with at least one special character");
      return;
    }

    setLoading(true);

    try {
      await axios.post(
        `http://localhost:5000/api/auth/doctor/set-password?token=${token}`,
        { password }
      );

      alert("Password set successfully! You can now login.");
      navigate("/auth/login");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to set password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white shadow-md rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-4 text-center">Set Your Password</h1>
        
        {disId && (
          <div className="mb-4 p-3 bg-blue-50 rounded">
            <p className="text-sm text-gray-600">Your DIS ID:</p>
            <p className="text-lg font-bold text-blue-600">{disId}</p>
          </div>
        )}

        <input
          type="password"
          placeholder="Password (min 8 chars, 1 special char)"
          className="w-full p-2 border rounded mb-3"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <input
          type="password"
          placeholder="Confirm Password"
          className="w-full p-2 border rounded mb-3"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        <div className="mb-3 text-xs text-gray-500">
          <p>Password requirements:</p>
          <ul className="list-disc list-inside">
            <li>Minimum 8 characters</li>
            <li>At least one special character</li>
          </ul>
        </div>
        <button
          onClick={handleSubmit}
          disabled={loading || !password || !confirmPassword}
          className="w-full bg-blue-600 text-white py-2 rounded disabled:opacity-50"
        >
          {loading ? "Setting Password..." : "Set Password"}
        </button>
      </div>
    </div>
  );
};

export default SetPassword;
