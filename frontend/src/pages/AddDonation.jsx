import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { formatRupees, formatDateTime } from "../utils/format";

const emptyForm = {
  donorName: "",
  donorPhone: "",
  amount: "",
  paymentMethod: "cash",
  upiReference: "",
};

export default function AddDonation() {
  const [form, setForm] = useState(emptyForm);
  const [saved, setSaved] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const setField = (name, value) => setForm({ ...form, [name]: value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const res = await api.post("/donations", form);
      setSaved(res.data);
      setForm(emptyForm);
    } catch (err) {
      if (err.response) {
        setError(err.response.data?.message || "Could not save the donation");
      } else {
        setError("No internet. The donation was NOT saved. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  if (saved) {
    return (
      <div className="bg-white rounded-2xl shadow p-6 text-center space-y-3">
        <p className="text-green-700 font-semibold">Donation saved</p>
        <p className="text-3xl font-bold">{formatRupees(saved.amount)}</p>
        <p className="text-lg font-mono">{saved.receiptNumber}</p>
        <p className="text-gray-600">{saved.donorName}</p>
        <p className="text-sm text-gray-500">
          {saved.paymentMethod.toUpperCase()} · {formatDateTime(saved.createdAt)}
        </p>
        <button
          onClick={() => setSaved(null)}
          className="w-full bg-orange-600 text-white rounded-xl p-3 text-lg font-semibold"
        >
                <Link to={"/receipt/" + saved._id} className="block bg-green-600 text-white rounded-xl p-3 text-lg font-semibold">
          View and share receipt
        </Link>
          Add another donation
        </button>
        <Link to="/donations" className="block text-orange-600 py-2">
          See all donations
        </Link>
      </div>
    );
  }

  const methodButton = (value, label) => (
    <button
      type="button"
      onClick={() => setField("paymentMethod", value)}
      className={
        "flex-1 rounded-xl p-3 text-lg font-semibold border " +
        (form.paymentMethod === value
          ? "bg-orange-600 text-white border-orange-600"
          : "bg-white text-gray-700")
      }
    >
      {label}
    </button>
  );

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow p-4 space-y-4">
      <h1 className="font-bold text-lg">New donation</h1>

      <input
        placeholder="Donor name"
        value={form.donorName}
        onChange={(e) => setField("donorName", e.target.value)}
        className="w-full border rounded-xl p-3 text-lg"
        required
      />

      <input
        type="tel"
        inputMode="numeric"
        maxLength={10}
        placeholder="Donor phone (10 digits)"
        value={form.donorPhone}
        onChange={(e) => setField("donorPhone", e.target.value.replace(/\D/g, ""))}
        className="w-full border rounded-xl p-3 text-lg"
        required
      />

      <input
        inputMode="numeric"
        placeholder="Amount in rupees"
        value={form.amount}
        onChange={(e) => setField("amount", e.target.value.replace(/\D/g, ""))}
        className="w-full border rounded-xl p-3 text-2xl font-semibold"
        required
      />

      <div className="flex gap-3">
        {methodButton("cash", "Cash")}
        {methodButton("upi", "UPI")}
      </div>

      {form.paymentMethod === "upi" && (
        <input
          placeholder="UPI reference number"
          value={form.upiReference}
          onChange={(e) => setField("upiReference", e.target.value)}
          className="w-full border rounded-xl p-3 text-lg"
          required
        />
      )}

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={busy}
        className="w-full bg-orange-600 text-white rounded-xl p-4 text-lg font-semibold disabled:opacity-50"
      >
        {busy ? "Saving..." : "Save donation"}
      </button>
    </form>
  );
} 