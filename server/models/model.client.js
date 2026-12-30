import mongoose from "mongoose";
import { createHybridModel } from "../config/db.js";

const extraCredentialSchema = new mongoose.Schema(
  {
    label: { type: String, default: "" },
    identifier: { type: String, default: "" },
    encryptedPassword: { type: String, default: "" },
    note: { type: String, default: "" },
  },
  { _id: false }
);

const clientSchema = new mongoose.Schema(
  {
    clientName: { type: String, required: true, trim: true },
    businessName: { type: String, required: true, trim: true },
    phone: { type: String, default: "", trim: true },
    whatsapp: { type: String, default: "", trim: true },
    clientEmail: { type: String, default: "", trim: true },
    city: { type: String, default: "Midnapore", trim: true },
    projectTitle: { type: String, required: true, trim: true },
    packageName: { type: String, default: "Starter Website" },
    servicesIncluded: { type: [String], default: ["Website Development"] },
    projectStatus: {
      type: String,
      enum: ["Lead", "In Progress", "Review", "Delivered", "Paused", "Cancelled"],
      default: "In Progress",
    },
    startDate: { type: String, default: "" },
    deliveryDate: { type: String, default: "" },
    liveUrl: { type: String, default: "" },
    repoUrl: { type: String, default: "" },
    domainName: { type: String, default: "" },
    domainExpiryDate: { type: String, default: "" },

    // Encrypted access credentials vault
    accessEmail: { type: String, default: "", trim: true },
    accessPasswordEncrypted: { type: String, default: "" },
    credentialNotes: { type: String, default: "" },
    extraCredentials: { type: [extraCredentialSchema], default: [] },

    // Tech stack tags (multi-select + custom added)
    techStack: { type: [String], default: [] },

    // Project fee & one-time build billing
    projectAmount: { type: Number, default: 6500 },
    projectPaid: { type: Number, default: 0 },
    projectPaymentStatus: {
      type: String,
      enum: ["Pending", "Partial", "Paid"],
      default: "Pending",
    },
    completedAt: { type: String, default: "" },

    // Recurring monthly rental / maintenance
    maintenanceActive: { type: Boolean, default: true },
    monthlyFee: { type: Number, default: 199 },
    gbpIncluded: { type: Boolean, default: false },
    billingDay: { type: Number, min: 1, max: 28, default: 1 },
    nextDueDate: { type: String, default: "" },
    lastCollectedMonth: { type: String, default: "" },
    lastCollectedAt: { type: String, default: "" },
    totalMaintenanceCollected: { type: Number, default: 0 },

    // Commission partner tracking & Sales handoff
    salesUserId: { type: String, default: "" },
    salesUserName: { type: String, default: "" },
    salesLeadId: { type: String, default: "" },
    handoffStatus: {
      type: String,
      enum: ["", "Pending Acceptance", "Accepted", "Delivered"],
      default: "",
    },
    requirementsSummary: { type: String, default: "" },
    targetDeadline: { type: String, default: "" },
    assetsStatus: { type: String, default: "" },

    commissionEnabled: { type: Boolean, default: false },
    commissionPartner: { type: String, default: "" },
    commissionType: {
      type: String,
      enum: ["percent", "fixed"],
      default: "percent",
    },
    commissionRate: { type: Number, default: 15 },
    commissionFixedAmount: { type: Number, default: 0 },
    commissionAppliesTo: {
      type: String,
      enum: ["project", "all"],
      default: "project",
    },
    commissionAmount: { type: Number, default: 0 },
    commissionPaid: { type: Number, default: 0 },
    commissionStatus: {
      type: String,
      enum: ["None", "Pending", "Partial", "Paid"],
      default: "None",
    },

    notes: { type: String, default: "" },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default createHybridModel("Client", clientSchema, () => ({
  clientName: "",
  businessName: "",
  phone: "",
  whatsapp: "",
  clientEmail: "",
  city: "Midnapore",
  projectTitle: "",
  packageName: "Starter Website",
  servicesIncluded: ["Website Development"],
  projectStatus: "In Progress",
  startDate: "",
  deliveryDate: "",
  liveUrl: "",
  repoUrl: "",
  domainName: "",
  domainExpiryDate: "",
  accessEmail: "",
  accessPasswordEncrypted: "",
  credentialNotes: "",
  extraCredentials: [],
  techStack: [],
  projectAmount: 6500,
  projectPaid: 0,
  projectPaymentStatus: "Pending",
  completedAt: "",
  maintenanceActive: true,
  monthlyFee: 199,
  gbpIncluded: false,
  billingDay: 1,
  nextDueDate: "",
  lastCollectedMonth: "",
  lastCollectedAt: "",
  totalMaintenanceCollected: 0,
  commissionEnabled: false,
  commissionPartner: "",
  commissionType: "percent",
  commissionRate: 15,
  commissionFixedAmount: 0,
  commissionAppliesTo: "project",
  commissionAmount: 0,
  commissionPaid: 0,
  commissionStatus: "None",
  notes: "",
  isDemo: false,
}));
