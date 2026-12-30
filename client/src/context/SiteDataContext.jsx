import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { apiRequest } from "../services/api";
import {
  DEFAULT_SETTINGS,
  DEFAULT_PACKAGES,
  DEFAULT_ADDONS,
  DEFAULT_SERVICES,
  DEFAULT_FAQS,
  DEFAULT_TESTIMONIALS,
} from "../data/defaultSiteData";

const SiteDataContext = createContext(null);

export function SiteDataProvider({ children }) {
  const [data, setData] = useState({
    settings: DEFAULT_SETTINGS,
    projects: [],
    packages: DEFAULT_PACKAGES,
    addons: DEFAULT_ADDONS,
    services: DEFAULT_SERVICES,
    testimonials: DEFAULT_TESTIMONIALS,
    faqs: DEFAULT_FAQS,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const res = await apiRequest("/public/bootstrap");
      setData({
        settings: { ...DEFAULT_SETTINGS, ...(res.settings || {}) },
        projects: Array.isArray(res.projects) ? res.projects : [],
        packages:
          Array.isArray(res.packages) && res.packages.length > 0
            ? res.packages
            : DEFAULT_PACKAGES,
        addons: Array.isArray(res.addons) ? res.addons : DEFAULT_ADDONS,
        services:
          Array.isArray(res.services) && res.services.length > 0
            ? res.services
            : DEFAULT_SERVICES,
        testimonials:
          Array.isArray(res.testimonials) && res.testimonials.length > 0
            ? res.testimonials
            : DEFAULT_TESTIMONIALS,
        faqs:
          Array.isArray(res.faqs) && res.faqs.length > 0
            ? res.faqs
            : DEFAULT_FAQS,
      });
      setError("");
    } catch (err) {
      setError(err.message || "Unable to reach API server.");
      // Keep default fallback data intact so UI never shows empty FAQs/Packages/Services
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <SiteDataContext.Provider value={{ ...data, loading, error, refresh }}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error("useSiteData must be used inside SiteDataProvider");
  return ctx;
}
