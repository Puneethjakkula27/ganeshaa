export const formatRupees = (n) => "₹" + Number(n).toLocaleString("en-IN");

export const formatDateTime = (d) =>
  new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });