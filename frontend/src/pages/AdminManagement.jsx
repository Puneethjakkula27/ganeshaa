import { useEffect, useState } from "react";
import api from "../services/api";

export default function AdminManagement() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const loadUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load accounts");
    }
  };

  // Load the list once, when the page opens
  useEffect(() => {
    loadUsers();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    try {
      await api.post("/users", form);
      setForm({ name: "", phone: "", password: "" });
      setMessage("Admin created");
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create Admin");
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (user) => {
    setError("");
    setMessage("");
    try {
      await api.patch("/users/" + user._id + "/active", { isActive: !user.isActive });
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Could not change this account");
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleCreate} className="bg-white rounded-2xl shadow p-4 space-y-3">
        <h2 className="font-bold text-lg">Add a new Admin</h2>
        <input
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          className="w-full border rounded-xl p-3"
          required
        />
        <input
          name="phone"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          placeholder="Phone (10 digits)"
          value={form.phone}
          onChange={handleChange}
          className="w-full border rounded-xl p-3"
          required
        />
        <input
          name="password"
          type="password"
          placeholder="Password (at least 6 characters)"
          value={form.password}
          onChange={handleChange}
          className="w-full border rounded-xl p-3"
          required
        />

        {error && <p className="text-red-600 text-sm">{error}</p>}
        {message && <p className="text-green-700 text-sm">{message}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full bg-orange-600 text-white rounded-xl p-3 font-semibold disabled:opacity-50"
        >
          {busy ? "Saving..." : "Create Admin"}
        </button>
      </form>

      <div className="bg-white rounded-2xl shadow p-4">
        <h2 className="font-bold text-lg mb-2">All accounts</h2>
        <ul className="divide-y">
          {users.map((u) => (
            <li key={u._id} className="py-3 flex items-center justify-between">
              <div>
                <p className="font-medium">{u.name}</p>
                <p className="text-sm text-gray-500">
                  {u.phone} · {u.role} · {u.isActive ? "Active" : "Turned off"}
                </p>
              </div>
              {u.role !== "superadmin" && (
                <button
                  onClick={() => toggleActive(u)}
                  className="text-sm border rounded-lg px-3 py-1.5"
                >
                  {u.isActive ? "Turn off" : "Turn on"}
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}