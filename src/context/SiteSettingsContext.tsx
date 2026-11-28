/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * MOS MOS SAFARIS — Global Live Site Settings Context
 * Reactively synchronizes site configuration, branding, hero copy, and contact details
 * from Cloud Firestore across all pages in real-time.
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { SiteSettings } from '../types';
import { 
  initialSiteSettings, 
  subscribeToSiteSettings, 
  saveSiteSettings,
  getSiteSettings 
} from '../services/adminService';

interface SiteSettingsContextType {
  settings: SiteSettings;
  updateSettings: (newSettings: Partial<SiteSettings>) => Promise<void>;
  loading: boolean;
}

const SiteSettingsContext = createContext<SiteSettingsContextType>({
  settings: initialSiteSettings,
  updateSettings: async () => {},
  loading: false,
});

export const SiteSettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(() => {
    try {
      const cached = localStorage.getItem('mos_site_settings');
      if (cached) return { ...initialSiteSettings, ...JSON.parse(cached) };
    } catch {}
    return initialSiteSettings;
  });
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // 1. Initial immediate read
    getSiteSettings().then((s) => {
      setSettings(s);
      setLoading(false);
    });

    // 2. Real-time Cloud Firestore snapshot listener
    const unsubscribe = subscribeToSiteSettings((updated) => {
      setSettings(updated);
      setLoading(false);
    });

    // 3. Listen to local custom event for cross-component immediate update
    const handleLocalUpdate = (e: any) => {
      if (e.detail) {
        setSettings((prev) => ({ ...prev, ...e.detail }));
      }
    };
    window.addEventListener('mos_site_settings_updated', handleLocalUpdate);

    return () => {
      unsubscribe();
      window.removeEventListener('mos_site_settings_updated', handleLocalUpdate);
    };
  }, []);

  const updateSettings = async (newSettings: Partial<SiteSettings>) => {
    const merged = { ...settings, ...newSettings };
    setSettings(merged);
    await saveSiteSettings(newSettings);
  };

  return (
    <SiteSettingsContext.Provider value={{ settings, updateSettings, loading }}>
      {children}
    </SiteSettingsContext.Provider>
  );
};

export const useSiteSettings = () => useContext(SiteSettingsContext);
