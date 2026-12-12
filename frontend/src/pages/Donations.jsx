import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { formatRupees, formatDateTime } from "../utils/format";

export default function Donations() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [method, setMethod] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchPage = async (pageNum, append) => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/donations", {
        params: { search, method, page: pageNum, limit: 20 },
      });
      setItems((prev) => (append ? [...prev, ...res.data.donations] : res.data.donations));
      setPage(res.data.page);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load donations");
    } finally {
      setLoading(false);
    }
  };

  // Wait 0.4 seconds after the last change, then load the first page
  useEffect(() => {
    const timer = setTimeout(() => fetchPage(1, false), 400);
    return () => clearTimeout(timer);
  }, [search, method]);

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-2xl shadow p-4 space-y-3">
        <input
          placeholder="Search name, phone or receipt"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border rounded-xl p-3"
        />
        <select
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          className="w-full border rounded-xl p-3 bg-white"
        >
          <option value="">All payment methods</option>
          <option value="cash">Cash only</option>
          <option value="upi">UPI only</option>
        </select>
        <p className="text-sm text-gray-500">{total} donations found</p>
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      {items.map((d) => (
        <div key={d._id} className="bg-white rounded-2xl shadow p-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-semibold">{d.donorName}</p>
              <p className="text-sm text-gray-500">{d.donorPhone}</p>
            </div>
            <p className="text-lg font-bold">{formatRupees(d.amount)}</p>
          </div>
            <Link to={"/receipt/" + d._id} className="text-sm font-mono mt-1 text-orange-600 underline block">
            {d.receiptNumber}
          </Link>
          <p className="text-xs text-gray-500 mt-1">
            {d.paymentMethod.toUpperCase()} · {formatDateTime(d.createdAt)} · by{" "}
            {d.collectedBy?.name}
          </p>
        </div>
      ))}

      {!loading && items.length === 0 && !error && (
        <p className="text-center text-gray-500 py-6">
          No donations yet. <Link to="/donations/new" className="text-orange-600">Add one</Link>
        </p>
      )}

      {page < pages && (
        <button
          onClick={() => fetchPage(page + 1, true)}
          disabled={loading}
          className="w-full bg-white border rounded-xl p-3 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Load more"}
        </button>
      )}
    </div>
  );
}