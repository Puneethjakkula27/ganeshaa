import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(phone, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Could not connect to the server");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-orange-50 p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow p-6">
        <h1 className="text-2xl font-bold text-center text-orange-600">Ganeshaa</h1>
        <p className="text-center text-gray-500 mb-6">Log in to continue</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="tel"
            inputMode="numeric"
            placeholder="Phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border rounded-xl p-3 text-lg"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded-xl p-3 text-lg"
            required
          />

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-orange-600 text-white rounded-xl p-3 text-lg font-semibold disabled:opacity-50"
          >
            {busy ? "Logging in..." : "Log in"}
          </button>
        </form>
      </div>
    </div>
  );
}