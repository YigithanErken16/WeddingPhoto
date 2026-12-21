export const COUPLE_NAMES = import.meta.env.VITE_COUPLE_NAMES || 'Gelin & Damat';
export const WEDDING_DATE = import.meta.env.VITE_WEDDING_DATE || '';

export const API_BASE_URL =
    `${import.meta.env.VITE_API_URL || `http://${window.location.hostname}:8080`}/rest/api/photo`;

export const SUBTITLE = [WEDDING_DATE, 'Düğün Anıları 💍'].filter(Boolean).join(' · ');

export const MAX_FILES = 20;
export const REFRESH_INTERVAL_MS = 15000;
export const TOP_RATED_MIN_LIKES = 3;
export const TOP_RATED_ALBUM = '🏆 En Beğenilenler';
