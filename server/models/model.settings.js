import mongoose from "mongoose";
import { createHybridModel } from "../config/db.js";

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: "agency_main" },
    agencyName: { type: String, default: "Aditya Web Agency" },
    tagline: {
      type: String,
      default: "Cinematic Websites, Management & Local SEO",
    },
    announcementText: {
      type: String,
      default: "New Packages Live: Websites starting ₹6,500 + ₹199/mo full maintenance",
    },
    startingPrice: { type: Number, default: 6500 },
    defaultMonthlyMaintenance: { type: Number, default: 199 },
    defaultCommissionRate: { type: Number, default: 15 },
    defaultCommissionPartner: { type: String, default: "Sales Partner" },
    upiId: { type: String, default: "adityaba.4403-1@oksbi" },
    upiPayeeName: { type: String, default: "Aditya Web Agency" },
    phone: { type: String, default: "+91 9476477956" },
    whatsapp: { type: String, default: "919476477956" },
    email: { type: String, default: "contact@adityawebagency.in" },
    address: {
      type: String,
      default: "Bhakat's Lodge, Khaprail Bazar, Habibpur, Phadi, Midnapore, West Bengal 721101",
    },
    hours: { type: String, default: "Open 24 Hours · Mon–Sun" },
    heroHeadline: { type: String, default: "Websites That Feel Like Cinema. Built To Sell." },
    heroSubheadline: {
      type: String,
      default:
        "Clear, fast, hand-coded websites, ongoing management at ₹199/month, SEO, and Google Business Profile growth for ambitious local & growing businesses across West Bengal and India.",
    },
    cities: {
      type: [String],
      default: [
        "Midnapore",
        "Kolkata",
        "Kharagpur",
        "Howrah",
        "Durgapur",
        "Asansol",
        "Haldia",
        "Tamluk",
        "Bankura",
        "Burdwan",
        "Siliguri",
      ],
    },
    socials: {
      type: Object,
      default: {
        linkedin: "https://www.linkedin.com/in/aditya-bhakat-anshu/",
        github: "https://github.com/Bhakat-Aditya",
        instagram: "",
        googleMaps: "",
      },
    },
    stats: {
      type: Array,
      default: [
        { value: "30+", label: "Brands Scaled" },
        { value: "₹6,500", label: "Starting Package" },
        { value: "₹199/mo", label: "Full Maintenance" },
        { value: "5.0★", label: "Google Rating" },
      ],
    },
  },
  { timestamps: true }
);

export default createHybridModel("Settings", settingsSchema, () => ({
  key: "agency_main",
  agencyName: "Aditya Web Agency",
  tagline: "Cinematic Websites, Management & Local SEO",
  announcementText: "New Packages Live: Websites starting ₹6,500 + ₹199/mo full maintenance",
  startingPrice: 6500,
  defaultMonthlyMaintenance: 199,
  defaultCommissionRate: 15,
  defaultCommissionPartner: "Sales Partner",
  upiId: "adityaba.4403-1@oksbi",
  upiPayeeName: "Aditya Web Agency",
  phone: "+91 9476477956",
  whatsapp: "919476477956",
  email: "contact@adityawebagency.in",
  address:
    "Bhakat's Lodge, Khaprail Bazar, Habibpur, Phadi, Midnapore, West Bengal 721101",
  hours: "Open 24 Hours · Mon–Sun",
  heroHeadline: "Websites That Feel Like Cinema. Built To Sell.",
  heroSubheadline:
    "Clear, fast, hand-coded websites, ongoing management at ₹199/month, SEO, and Google Business Profile growth for ambitious local & growing businesses across West Bengal and India.",
  cities: [
    "Midnapore",
    "Kolkata",
    "Kharagpur",
    "Howrah",
    "Durgapur",
    "Asansol",
    "Haldia",
    "Tamluk",
    "Bankura",
    "Burdwan",
    "Siliguri",
  ],
  socials: {
    linkedin: "https://www.linkedin.com/in/aditya-bhakat-anshu/",
    github: "https://github.com/Bhakat-Aditya",
    instagram: "",
    googleMaps: "",
  },
  stats: [
    { value: "30+", label: "Brands Scaled" },
    { value: "₹6,500", label: "Starting Package" },
    { value: "₹199/mo", label: "Full Maintenance" },
    { value: "5.0★", label: "Google Rating" },
  ],
}));
