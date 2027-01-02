import mongoose from "mongoose";
import { createHybridModel } from "../config/db.js";

const trackingEventSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      enum: ["package_link_visit", "wa_click", "inquiry_submit", "meeting_booked"],
      default: "package_link_visit",
    },
    page: { type: String, default: "/contact", trim: true },
    packageName: { type: String, default: "", trim: true },
    itemCode: { type: String, default: "", trim: true },
    sourceChannel: { type: String, default: "Direct", trim: true },
    fullUrl: { type: String, default: "", trim: true },
    referrer: { type: String, default: "", trim: true },
    deviceType: { type: String, default: "Desktop", trim: true },
    sessionKey: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

export default createHybridModel("TrackingEvent", trackingEventSchema, () => ({
  eventType: "package_link_visit",
  page: "/contact",
  packageName: "",
  itemCode: "",
  sourceChannel: "Direct",
  fullUrl: "",
  referrer: "",
  deviceType: "Desktop",
  sessionKey: "",
}));
