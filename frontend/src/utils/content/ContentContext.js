import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  contact,
  sideLinks,
  socialMedia,
  joinUs,
  missionContent,
  visionContent,
  teamMembers,
  projects,
  partners,
  socialTags,
  galleryPages,
} from '../../config';
import { menuItems } from '../../components/Flower/config';
import { normalizeContact } from './contact';
import './ContentLoader.css';

const API_BASE = process.env.REACT_APP_API_URL || '';
const FETCH_TIMEOUT_MS = 3000; // after this the site falls back to the built-in config
// Якщо API ще піднімається (деплой, pm2 reload), сайт показує вбудований контент, але далі пробує ще кілька разів
// і підміняє його даними з БД без перезавантаження сторінки
const RETRY_DELAYS_MS = [2000, 5000, 10000, 20000];
const LOADER_DELAY_MS = 300; // spinner appears only if loading is slow, so fast loads don't flash

const ContentContext = createContext(null);

// API returns image paths like "/uploads/team/team1.png"; prefix them with the API origin
const withApiBase = (value) => {
  if (typeof value === 'string') {
    return value.startsWith('/uploads/') ? API_BASE + value : value;
  }
  if (Array.isArray(value)) return value.map(withApiBase);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withApiBase(v)]));
  }
  return value;
};

export const ContentProvider = ({ children }) => {
  const [api, setApi] = useState(null);
  const [ready, setReady] = useState(false);
  const [showLoader, setShowLoader] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let retryTimer = null;
    let ctrl = null;
    const loaderTimer = setTimeout(() => setShowLoader(true), LOADER_DELAY_MS);

    const load = (attempt) => {
      ctrl = new AbortController();
      const timeout = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
      fetch(`${API_BASE}/api/content`, { signal: ctrl.signal })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((json) => {
          if (cancelled) return;
          if (!json || typeof json !== 'object' || Array.isArray(json)) throw new Error('unexpected response');
          setApi(withApiBase(json));
          setReady(true);
        })
        .catch((err) => {
          if (cancelled) return;
          console.warn('Content API unavailable, using built-in config:', err.message);
          setReady(true); // перший збій не блокує сайт: показуємо вбудований контент
          if (attempt < RETRY_DELAYS_MS.length) {
            retryTimer = setTimeout(() => load(attempt + 1), RETRY_DELAYS_MS[attempt]);
          }
        })
        .finally(() => clearTimeout(timeout));
    };
    load(0);

    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
      clearTimeout(loaderTimer);
      ctrl?.abort();
    };
  }, []);

  // Each section falls back to config on its own if the API has no such key
  const value = useMemo(() => {
    const pick = (key, fallback) => (api && api[key] != null ? api[key] : fallback);
    return {
      contact: normalizeContact(pick('contact', contact)),
      sideLinks: pick('sideLinks', sideLinks),
      socialMedia: pick('social', socialMedia),
      joinUs: pick('joinUs', joinUs),
      missionContent: pick('mission', missionContent),
      visionContent: pick('vision', visionContent),
      teamMembers: pick('team', teamMembers),
      projects: pick('projects', projects),
      partners: pick('partners', partners),
      socialTags: pick('tags', socialTags),
      galleryPages: pick('gallery', galleryPages),
      petals: pick('petals', menuItems),
    };
  }, [api]);

  if (!ready) {
    return showLoader ? (
      <div className="content-loader" role="status" aria-label="Loading">
        <div className="content-loader-spinner" />
      </div>
    ) : null;
  }

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
};

export const useContent = () => {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useContent must be used within a ContentProvider');
  return ctx;
};
