import { jsPDF } from "jspdf";
import type { Order } from "@/types";
import { formatDate } from "./utils";

export function downloadOrderReceipt(order: Order) {
  const doc = new jsPDF();

  doc.setFillColor(13, 92, 70);
  doc.rect(0, 0, 210, 34, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text("Bechedaw.com", 16, 17);
  doc.setFontSize(10);
  doc.text("Official Marketplace Payment Receipt", 16, 25);

  doc.setTextColor(23, 25, 24);
  doc.setFontSize(12);
  doc.text(`Receipt / Order ID: #${order._id.slice(-8).toUpperCase()}`, 16, 48);
  doc.setFontSize(10);
  doc.setTextColor(90, 95, 92);
  doc.text(`Issued Date: ${formatDate(order.payment?.createdAt || order.createdAt)}`, 16, 55);
  doc.text(`Transaction ID: ${order.payment?.transactionId || "Pending"}`, 16, 61);
  doc.text(`Payment Method: ${(order.payment?.method || "Stripe").toUpperCase()}`, 16, 67);
  doc.text(`Payment Status: ${order.paymentStatus.toUpperCase()}`, 16, 73);

  doc.setDrawColor(226, 223, 213);
  doc.line(16, 80, 194, 80);

  doc.setTextColor(23, 25, 24);
  doc.setFontSize(11);
  doc.text("Buyer Details", 16, 90);
  doc.setFontSize(10);
  doc.setTextColor(78, 83, 79);
  doc.text(`Name: ${order.shippingAddress?.fullName || order.buyer?.name || "Buyer"}`, 16, 97);
  doc.text(`Phone: ${order.shippingAddress?.phone || "—"}`, 16, 103);
  doc.text(
    `Address: ${order.shippingAddress?.address || ""}, ${order.shippingAddress?.city || ""}`,
    16,
    109
  );

  doc.setTextColor(23, 25, 24);
  doc.setFontSize(11);
  doc.text("Seller Details", 112, 90);
  doc.setFontSize(10);
  doc.setTextColor(78, 83, 79);
  doc.text(`Seller: ${order.seller?.businessName || order.seller?.name || "Verified Seller"}`, 112, 97);
  doc.text(`Email: ${order.seller?.email || "—"}`, 112, 103);

  doc.line(16, 118, 194, 118);

  doc.setFillColor(246, 245, 240);
  doc.rect(16, 124, 178, 10, "F");
  doc.setTextColor(23, 25, 24);
  doc.setFontSize(10);
  doc.text("Item", 20, 130.5);
  doc.text("Condition", 122, 130.5);
  doc.text("Amount", 166, 130.5);

  doc.setTextColor(60, 64, 61);
  const title = (order.listing?.title || "Marketplace Item").slice(0, 52);
  doc.text(title, 20, 142);
  doc.text((order.listing?.condition || "used").toUpperCase(), 122, 142);
  doc.text(`BDT ${Number(order.amount).toLocaleString()}`, 166, 142);

  doc.line(16, 152, 194, 152);
  doc.setFontSize(12);
  doc.setTextColor(13, 92, 70);
  doc.text(`Total Paid: BDT ${Number(order.amount).toLocaleString()}`, 132, 164);

  doc.setFontSize(9);
  doc.setTextColor(120, 125, 122);
  doc.text(
    "Thank you for trading safely on Bechedaw.com — Community Buy & Sell Marketplace.",
    16,
    275
  );

  doc.save(`Bechedaw-Receipt-${order._id.slice(-8).toUpperCase()}.pdf`);
}
