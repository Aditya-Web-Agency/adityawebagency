import { useEffect, useState, useRef, useCallback } from "react";
import QRCode from "qrcode";
import {
  X,
  Download,
  Copy,
  Check,
  MessageSquare,
  CheckCircle2,
  IndianRupee,
} from "lucide-react";
import { apiRequest, formatINR } from "../../services/api";

function normalizeWaPhone(raw = "") {
  const digits = String(raw || "").replace(/[^0-9]/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export default function UpiCollectModal({
  open,
  onClose,
  client,
  kind = "project",
  initialAmount,
  upiId = "adityaba.4403-1@oksbi",
  payeeName = "Aditya Web Agency",
  onCollected,
}) {
  const [amount, setAmount] = useState(0);
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [activeUpi, setActiveUpi] = useState(upiId || "adityaba.4403-1@oksbi");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [method, setMethod] = useState("UPI");
  const [recording, setRecording] = useState(false);

  const canvasRef = useRef(null);

  useEffect(() => {
    if (!open || !client) return;
    const defaultAmt =
      initialAmount !== undefined
        ? Number(initialAmount)
        : kind === "maintenance"
        ? Number(client.monthlyFee || 199)
        : Math.max(
            0,
            Number(
              client.projectPending ??
                Number(client.projectAmount || 0) - Number(client.projectPaid || 0)
            )
          );

    setAmount(defaultAmt > 0 ? defaultAmt : Number(client.projectAmount || 0));
    setPhone(normalizeWaPhone(client.whatsapp || client.phone || ""));
    setActiveUpi(upiId || "adityaba.4403-1@oksbi");
    setNote(
      kind === "maintenance"
        ? `Monthly Maintenance - ${client.clientName || client.businessName}`
        : `Website Payment - ${client.projectTitle || client.clientName}`
    );
    setStatusMsg("");
    setCopied("");
  }, [open, client, kind, initialAmount, upiId]);

  const numericAmount = Math.max(0, Number(amount || 0));
  const cleanNote = String(note || "Payment").slice(0, 80);

  const upiLink = `upi://pay?pa=${encodeURIComponent(
    activeUpi.trim()
  )}&pn=${encodeURIComponent(payeeName)}${
    numericAmount > 0 ? `&am=${numericAmount.toFixed(2)}` : ""
  }&cu=INR&tn=${encodeURIComponent(cleanNote)}`;

  // Ultra-HD 1120x1400 PNG with pixel-sharp 760px QR code (survives WhatsApp compression crisply)
  const renderUltraHdQr = useCallback(async () => {
    if (!open || !client || !activeUpi.trim()) return;
    try {
      const qrCanvas = document.createElement("canvas");
      await QRCode.toCanvas(qrCanvas, upiLink, {
        width: 760,
        margin: 2,
        errorCorrectionLevel: "H",
        color: { dark: "#000000", light: "#ffffff" },
      });

      const out = canvasRef.current || document.createElement("canvas");
      out.width = 1120;
      out.height = 1400;
      const ctx = out.getContext("2d");

      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 1120, 1400);

      // Header band
      ctx.fillStyle = "#09090d";
      ctx.fillRect(0, 0, 1120, 244);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(0, 232, 1120, 12);

      ctx.fillStyle = "#f59e0b";
      ctx.font = "bold 54px system-ui, -apple-system, 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(payeeName.toUpperCase(), 560, 116);

      ctx.fillStyle = "#e4e4e7";
      ctx.font = "500 28px system-ui, -apple-system, 'Segoe UI', sans-serif";
      ctx.fillText("Scan & Pay via GPay · PhonePe · Paytm · Any UPI App", 560, 182);

      // Amount Pill
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath();
      ctx.roundRect(260, 290, 600, 112, 56);
      ctx.fill();
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = "#09090d";
      ctx.font = "bold 62px system-ui, -apple-system, 'Segoe UI', sans-serif";
      ctx.fillText(
        numericAmount > 0 ? `₹${numericAmount.toLocaleString("en-IN")}` : "Enter Amount",
        560,
        368
      );

      // Razor-sharp QR frame
      ctx.strokeStyle = "#d4d4d8";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(156, 444, 808, 808, 36);
      ctx.stroke();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(qrCanvas, 180, 468, 760, 760);

      // UPI ID + Note footer
      ctx.fillStyle = "#09090d";
      ctx.font = "bold 36px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(activeUpi.trim(), 560, 1308);

      ctx.fillStyle = "#52525b";
      ctx.font = "500 26px system-ui, -apple-system, 'Segoe UI', sans-serif";
      ctx.fillText(cleanNote, 560, 1358);

      setQrDataUrl(out.toDataURL("image/png", 1.0));
    } catch {
      setQrDataUrl("");
    }
  }, [open, client, activeUpi, upiLink, payeeName, numericAmount, cleanNote]);

  useEffect(() => {
    renderUltraHdQr();
  }, [renderUltraHdQr]);

  const getPngBlob = async () => {
    const out = canvasRef.current;
    if (!out) return null;
    return new Promise((resolve) => out.toBlob((blob) => resolve(blob), "image/png", 1.0));
  };

  const waText = `Hello ${client?.clientName || ""},\n\nPlease pay *${formatINR(
    numericAmount
  )}* towards *${cleanNote}*.\n\nUPI ID: *${activeUpi.trim()}*\nPayee: ${payeeName}\n\nPlease scan the QR code and send the payment screenshot once done. Thank you!`;

  const copyQrImage = async () => {
    try {
      const blob = await getPngBlob();
      if (!blob || !navigator.clipboard || typeof ClipboardItem === "undefined") {
        return false;
      }
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      setCopied("img");
      setTimeout(() => setCopied(""), 2200);
      return true;
    } catch {
      return false;
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    const safeName = String(client?.clientName || "payment").replace(/[^a-z0-9]+/gi, "-");
    a.download = `UPI-QR-${safeName}-${numericAmount}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setStatusMsg("HD QR PNG downloaded!");
  };

  // ALWAYS opens the specific client's WhatsApp chat directly with pre-filled amount & message
  // AND copies the ultra-HD QR PNG to clipboard (no OS share dialog!).
  const handleDirectWhatsApp = async () => {
    const waNum = normalizeWaPhone(phone);
    if (!waNum) {
      setStatusMsg("Please enter the client's 10-digit WhatsApp number first.");
      return;
    }

    const copiedOk = await copyQrImage();
    const directUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(waText)}`;
    window.open(directUrl, "_blank", "noopener,noreferrer");

    setStatusMsg(
      copiedOk
        ? "Opened client's WhatsApp chat with pre-filled message & HD QR copied! Press Ctrl+V in that chat to paste the QR image."
        : "Opened client's WhatsApp chat with pre-filled message! Tap Download HD QR to attach the image."
    );
  };

  const handleMarkCollected = async () => {
    if (!client || numericAmount <= 0) {
      setStatusMsg("Enter a valid amount greater than ₹0.");
      return;
    }
    setRecording(true);
    try {
      const endpoint =
        kind === "maintenance"
          ? `/clients/${client._id}/collect-maintenance`
          : `/clients/${client._id}/complete-collect`;

      const today = new Date().toISOString().slice(0, 10);
      const body =
        kind === "maintenance"
          ? {
              amount: numericAmount,
              method,
              date: today,
              billingMonth: client.nextDueDate
                ? client.nextDueDate.slice(0, 7)
                : today.slice(0, 7),
              notes: cleanNote,
            }
          : {
              amount: numericAmount,
              method,
              date: today,
              notes: cleanNote,
              markDelivered: true,
            };

      const res = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(body),
      });
      if (onCollected) onCollected(res.message || "Payment recorded!");
      onClose();
    } catch (err) {
      setStatusMsg(err.message || "Failed to record payment.");
    } finally {
      setRecording(false);
    }
  };

  if (!open || !client) return null;

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/85 flex items-start justify-center p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Collect Payment via UPI QR"
    >
      <canvas ref={canvasRef} className="hidden" />

      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl my-6 rounded-3xl bg-[#101016] border border-white/15 p-5 sm:p-7 shadow-2xl space-y-5"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-emerald-400">
              HD UPI QR · Direct WhatsApp Chat
            </div>
            <h2 className="text-xl font-bold text-white mt-0.5">
              Collect Payment — {client.clientName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid md:grid-cols-12 gap-6 items-start">
          {/* LEFT: Crisp HD Preview */}
          <div className="md:col-span-5 flex flex-col items-center gap-3">
            <div className="w-full max-w-[280px] rounded-2xl overflow-hidden border border-white/15 bg-white shadow-xl">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`UPI QR ${formatINR(numericAmount)}`}
                  className="w-full h-auto block"
                />
              ) : (
                <div className="aspect-[4/5] flex items-center justify-center text-zinc-500 text-xs">
                  Generating HD QR...
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 w-full max-w-[280px]">
              <button
                type="button"
                onClick={handleDownload}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/15 text-white text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" /> Download HD
              </button>
              <button
                type="button"
                onClick={async () => {
                  const ok = await copyQrImage();
                  setStatusMsg(
                    ok
                      ? "HD QR copied! Press Ctrl+V in WhatsApp."
                      : "Use Download HD instead."
                  );
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/15 text-white text-xs font-semibold"
              >
                {copied === "img" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                Copy QR
              </button>
            </div>
          </div>

          {/* RIGHT: Controls */}
          <div className="md:col-span-7 space-y-4">
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Amount (₹)</label>
                <div className="relative">
                  <IndianRupee className="w-3.5 h-3.5 text-amber-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min="0"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-zinc-950 border border-amber-400/40 focus:border-amber-400 outline-none text-white font-mono text-sm font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Client WhatsApp Number
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="919876543210"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 focus:border-emerald-400 outline-none text-white font-mono text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Reason / Note</label>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 focus:border-amber-400 outline-none text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">UPI ID</label>
              <input
                value={activeUpi}
                onChange={(e) => setActiveUpi(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 focus:border-amber-400 outline-none text-amber-300 font-mono text-xs"
              />
            </div>

            {/* Direct-to-client-chat WhatsApp button */}
            <button
              type="button"
              onClick={handleDirectWhatsApp}
              className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              Open Client’s WhatsApp Chat (Copy QR + Text)
            </button>

            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Opens <strong className="text-zinc-200">{normalizeWaPhone(phone) || "client"}'s direct WhatsApp chat</strong> immediately (no share menu!) with the payment text pre-filled and the 1120×1400 HD QR copied to your clipboard — just press <strong className="text-zinc-200">Ctrl + V</strong> to attach the QR image.
            </p>

            {statusMsg && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-200 text-xs">
                {statusMsg}
              </div>
            )}

            <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center gap-2.5">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="px-3 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
              >
                {["UPI", "PhonePe", "Bank Transfer", "Cash", "Razorpay"].map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={recording}
                onClick={handleMarkCollected}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-black font-bold text-xs transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                {recording
                  ? "Recording..."
                  : `Mark ${formatINR(numericAmount)} Collected`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
