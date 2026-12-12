import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import { formatRupees, formatDateTime } from "../utils/format";
import { makeReceiptPdf } from "../utils/receiptPdf";
import { COMMITTEE_NAME, FESTIVAL_NAME } from "../config";

export default function Receipt() {
  const { id } = useParams();
  const [d, setD] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/donations/" + id)
      .then((res) => setD(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load the receipt"));
  }, [id]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!d) return <p className="text-center text-gray-500">Loading...</p>;

  const download = () => makeReceiptPdf(d).save(d.receiptNumber + ".pdf");

  const whatsapp = () => {
    const text =
      "Namaste " + d.donorName + ", thank you for your donation of " +
      formatRupees(d.amount) + " to " + COMMITTEE_NAME + " - " + FESTIVAL_NAME +
      ". Receipt no: " + d.receiptNumber + ".";
    const url = "https://wa.me/91" + d.donorPhone + "?text=" + encodeURIComponent(text);
    window.open(url, "_blank");
  };

  const canShareFiles = typeof navigator !== "undefined" && !!navigator.canShare;

  const sharePdf = async () => {
    const blob = makeReceiptPdf(d).output("blob");
    const file = new File([blob], d.receiptNumber + ".pdf", { type: "application/pdf" });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Receipt " + d.receiptNumber });
      } catch (e) {
        // the person closed the share menu, nothing to do
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-2xl shadow p-6 space-y-2 text-center">
        <p className="text-xl font-bold text-orange-600">{COMMITTEE_NAME}</p>
        <p className="text-gray-600">{FESTIVAL_NAME}</p>
        <p className="text-sm tracking-widest text-gray-400">DONATION RECEIPT</p>
        <hr />
        <p className="font-mono text-lg">{d.receiptNumber}</p>
        <p className="text-3xl font-bold">{formatRupees(d.amount)}</p>
        <p className="font-medium">{d.donorName}</p>
        <p className="text-sm text-gray-500">
          {d.paymentMethod.toUpperCase()} · {formatDateTime(d.createdAt)}
        </p>
        <p className="text-sm text-gray-500">Collected by {d.collectedBy?.name}</p>
        <hr />
        <p className="text-gray-700">Thank you for your generous donation!</p>
      </div>

      <div className="space-y-2 print:hidden">
        <button onClick={whatsapp} className="w-full bg-green-600 text-white rounded-xl p-3 font-semibold">
          Send on WhatsApp
        </button>
        {canShareFiles && (
          <button onClick={sharePdf} className="w-full bg-white border rounded-xl p-3">
            Share PDF file
          </button>
        )}
        <button onClick={download} className="w-full bg-white border rounded-xl p-3">
          Download PDF
        </button>
        <button onClick={() => window.print()} className="w-full bg-white border rounded-xl p-3">
          Print
        </button>
        <Link to="/donations" className="block text-center text-orange-600 py-2">
          Back to donations
        </Link>
      </div>
    </div>
  );
}
