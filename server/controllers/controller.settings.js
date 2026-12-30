import Settings from "../models/model.settings.js";

export async function getSettings(_req, res, next) {
  try {
    let settings = await Settings.findOne({ key: "agency_main" }).lean();
    if (!settings) {
      settings = await Settings.create({ key: "agency_main" });
    }
    res.json({ settings });
  } catch (err) {
    next(err);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const b = req.body;
    const allowed = [
      "agencyName",
      "tagline",
      "announcementText",
      "startingPrice",
      "baseFrontendLabel",
      "baseFrontendNote",
      "defaultMonthlyMaintenance",
      "baseMaintenanceLabel",
      "baseMaintenanceNote",
      "monthlyRentalPresets",
      "pricingPresets",
      "defaultCommissionRate",
      "defaultCommissionPartner",
      "upiId",
      "upiPayeeName",
      "phone",
      "whatsapp",
      "email",
      "address",
      "hours",
      "heroHeadline",
      "heroSubheadline",
      "cities",
      "socials",
      "stats",
    ];
    const patch = {};
    for (const key of allowed) {
      if (b[key] !== undefined) {
        if (["startingPrice", "defaultMonthlyMaintenance", "defaultCommissionRate"].includes(key)) {
          patch[key] = Number(b[key]);
        } else if (key === "cities" && typeof b[key] === "string") {
          patch[key] = b[key]
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean);
        } else {
          patch[key] = b[key];
        }
      }
    }

    const settings = await Settings.findOneAndUpdate(
      { key: "agency_main" },
      { $set: patch },
      { new: true, upsert: true }
    );
    res.json({ settings });
  } catch (err) {
    next(err);
  }
}
