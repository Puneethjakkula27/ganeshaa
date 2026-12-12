import { jsPDF } from "jspdf";
import { COMMITTEE_NAME, FESTIVAL_NAME } from "../config";
import { formatDateTime } from "./format";

export function makeReceiptPdf(d) {
  const doc = new jsPDF({ unit: "mm", format: "a5" });
  const width = doc.internal.pageSize.getWidth();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(COMMITTEE_NAME, width / 2, 20, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text(FESTIVAL_NAME, width / 2, 28, { align: "center" });
  doc.text("DONATION RECEIPT", width / 2, 35, { align: "center" });
  doc.line(10, 39, width - 10, 39);

  const rows = [
    ["Receipt no", d.receiptNumber],
    ["Date", formatDateTime(d.createdAt)],
    ["Donor", d.donorName],
    ["Amount", "Rs. " + Number(d.amount).toLocaleString("en-IN")],
    ["Payment", d.paymentMethod === "upi" ? "UPI" : "Cash"],
    ["Collected by", d.collectedBy?.name || ""],
  ];

  doc.setFontSize(11);
  let y = 50;
  rows.forEach(([label, value]) => {
    doc.setFont("helvetica", "bold");
    doc.text(label + ":", 15, y);
    doc.setFont("helvetica", "normal");
    doc.text(String(value), 52, y);
    y += 10;
  });

  doc.line(10, y, width - 10, y);
  doc.setFontSize(12);
  doc.text("Thank you for your generous donation!", width / 2, y + 10, { align: "center" });

  return doc;
}