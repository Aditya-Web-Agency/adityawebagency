import {
  Server,
  CreditCard,
  Search,
  MapPin,
  Instagram,
  Sparkles,
  ShieldCheck,
  Globe,
  Code2,
  Zap,
  Layers,
  Database,
  Smartphone,
  TrendingUp,
  Users,
  ShoppingCart,
} from "lucide-react";

export const ADDON_ICON_MAP = {
  Server,
  CreditCard,
  Search,
  MapPin,
  Instagram,
  Sparkles,
  ShieldCheck,
  Globe,
  Code2,
  Zap,
  Layers,
  Database,
  Smartphone,
  TrendingUp,
  Users,
  ShoppingCart,
};

export const ADDON_ICON_OPTIONS = Object.keys(ADDON_ICON_MAP);

export function getAddonIcon(name) {
  return ADDON_ICON_MAP[name] || Sparkles;
}

/**
 * Computes one-time & monthly totals for a quick calculator preset
 * using live Settings (base frontend + fixed maintenance) and active Add-ons.
 */
export function computePresetTotals(preset, settings = {}, addons = []) {
  const baseFrontend = Number(settings.startingPrice ?? 6500);
  const fixedMaint = Number(settings.defaultMonthlyMaintenance ?? 199);
  const slugs = Array.isArray(preset?.addonSlugs) ? preset.addonSlugs : [];

  let extraOnce = 0;
  let extraMonthly = 0;
  const matchedAddons = [];

  for (const addon of addons) {
    if (!addon || addon.active === false) continue;
    const key = addon.slug || addon._id;
    if (slugs.includes(key)) {
      matchedAddons.push(addon);
      if (addon.kind === "monthly") {
        extraMonthly += Number(addon.price || 0);
      } else {
        extraOnce += Number(addon.price || 0);
      }
    }
  }

  return {
    oneTimeTotal: baseFrontend + extraOnce,
    monthlyTotal: fixedMaint + extraMonthly,
    matchedAddons,
  };
}
