export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
  },

  SYSTEM: {
    HEALTH: '/health',
  },
} as const;
