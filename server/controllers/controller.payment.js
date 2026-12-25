import Payment from "../models/model.payment.js";

export async function listPayments(req, res, next) {
  try {
    const filter = {};
    if (req.query.type && req.query.type !== "All") filter.type = req.query.type;
    if (req.query.clientId) filter.clientId = req.query.clientId;
    const payments = await Payment.find(filter).sort({ date: -1, createdAt: -1 }).lean();
    res.json({ payments });
  } catch (err) {
    next(err);
  }
}

export async function createPayment(req, res, next) {
  try {
    const b = req.body;
    const amount = Number(b.amount || 0);
    if (!b.type || amount <= 0) {
      return res.status(400).json({ error: "Valid payment type and positive amount are required." });
    }
    const payment = await Payment.create({
      clientId: b.clientId || "",
      clientName: b.clientName || "",
      businessName: b.businessName || "",
      type: b.type,
      amount,
      date: b.date || new Date().toISOString().slice(0, 10),
      billingMonth: b.billingMonth || "",
      method: b.method || "UPI",
      partnerName: b.partnerName || "",
      notes: b.notes || "",
      reference: b.reference || "",
    });
    res.status(201).json({ payment });
  } catch (err) {
    next(err);
  }
}

export async function deletePayment(req, res, next) {
  try {
    const removed = await Payment.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: "Payment record not found." });
    res.json({ message: "Payment entry deleted." });
  } catch (err) {
    next(err);
  }
}

export async function exportPaymentsCsv(_req, res, next) {
  try {
    const payments = await Payment.find().sort({ date: -1 }).lean();
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const headers = [
      "Date",
      "Type",
      "Business",
      "Client",
      "Amount (INR)",
      "Billing Month",
      "Method",
      "Partner",
      "Notes",
    ];
    const rows = payments.map((p) =>
      [
        p.date,
        p.type,
        p.businessName,
        p.clientName,
        p.amount,
        p.billingMonth,
        p.method,
        p.partnerName,
        p.notes,
      ]
        .map(esc)
        .join(",")
    );
    const csv = [headers.map(esc).join(","), ...rows].join("\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="aditya-agency-ledger.csv"`);
    res.send(csv);
  } catch (err) {
    next(err);
  }
}
